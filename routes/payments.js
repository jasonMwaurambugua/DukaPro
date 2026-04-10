// ─────────────────────────────────────────────────────────────
// routes/payments.js  –  M-Pesa & Stripe payment endpoints
// ─────────────────────────────────────────────────────────────
const express = require("express");
const router  = express.Router();
const { body, validationResult } = require("express-validator");
const { Payment, Sale } = require("../models");
const mpesa  = require("../services/mpesa");
const stripe = require("../services/stripe");
const { protect } = require("../middleware/auth");

// ─── Validation helpers ───────────────────────────────────────
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
  next();
};

// ══════════════════════════════════════════════════════════════
//  M-PESA ROUTES
// ══════════════════════════════════════════════════════════════

/**
 * POST /api/payments/mpesa/stkpush
 * Initiate an M-Pesa STK Push to the customer's phone.
 *
 * Body: { phone, amount, saleId, reference, description }
 *
 * Flow:
 *  1. Attendant enters customer phone in the frontend modal
 *  2. Frontend POSTs here
 *  3. We send STK Push via Daraja — customer phone buzzes
 *  4. Customer enters M-Pesa PIN
 *  5. Daraja calls our callback URL (see below)
 *  6. Frontend polls GET /mpesa/status/:checkoutRequestId
 */
router.post(
  "/mpesa/stkpush",
  protect,
  [
    body("phone").notEmpty().withMessage("Phone number is required"),
    body("amount").isFloat({ min: 1 }).withMessage("Amount must be > 0"),
    body("saleId").notEmpty().withMessage("saleId is required"),
  ],
  validate,
  async (req, res) => {
    try {
      const { phone, amount, saleId, reference, description } = req.body;

      // Find the pending sale
      const sale = await Sale.findById(saleId);
      if (!sale) return res.status(404).json({ success: false, message: "Sale not found" });

      // Kick off STK push
      const darajaRes = await mpesa.initiateSTKPush({
        phone,
        amount,
        reference: reference || sale.saleRef || saleId,
        description: description || `Payment for ${sale.saleRef}`,
      });

      if (darajaRes.ResponseCode !== "0") {
        return res.status(400).json({
          success: false,
          message: darajaRes.ResponseDescription || "STK Push failed",
        });
      }

      // Record the payment attempt
      const payment = await Payment.create({
        sale:   saleId,
        method: "mpesa",
        amount,
        status: "pending",
        mpesa: {
          phone:             mpesa.normalisePhone(phone),
          checkoutRequestId: darajaRes.CheckoutRequestID,
          merchantRequestId: darajaRes.MerchantRequestID,
        },
        shop: sale.shop,
      });

      // Update sale to reflect mpesa phone
      sale.mpesaPhone = phone;
      await sale.save();

      return res.json({
        success:           true,
        message:           "STK Push sent — ask customer to check phone and enter PIN",
        checkoutRequestId: darajaRes.CheckoutRequestID,
        merchantRequestId: darajaRes.MerchantRequestID,
        customerMessage:   darajaRes.CustomerMessage,
        paymentId:         payment._id,
      });
    } catch (err) {
      console.error("[M-Pesa STK Push Error]", err.message);
      // Surface Daraja-specific error if available
      const msg = err.response && err.response.data
        ? JSON.stringify(err.response.data)
        : err.message;
      return res.status(500).json({ success: false, message: msg });
    }
  }
);

/**
 * POST /api/payments/mpesa/callback
 * Daraja calls this URL after the customer enters their PIN.
 * No auth — Safaricom cannot provide a Bearer token.
 * Validate by checking the request body structure instead.
 */
router.post("/mpesa/callback", async (req, res) => {
  // Always acknowledge immediately so Safaricom doesn't retry
  res.json({ ResultCode: 0, ResultDesc: "Accepted" });

  try {
    const parsed = mpesa.parseCallback(req.body);
    const { checkoutRequestId, success, receiptNumber, phone, amount,
            transactionDate, resultCode, resultDesc } = parsed;

    // Find the matching payment record
    const payment = await Payment.findOne({ "mpesa.checkoutRequestId": checkoutRequestId });
    if (!payment) {
      console.warn("[Mpesa Callback] Unknown checkoutRequestId:", checkoutRequestId);
      return;
    }

    if (success) {
      // Payment confirmed ✅
      payment.status                = "completed";
      payment.completedAt           = new Date();
      payment.mpesa.receiptNumber   = receiptNumber;
      payment.mpesa.transactionDate = transactionDate;
      payment.mpesa.phone           = phone;
      payment.mpesa.resultCode      = resultCode;
      payment.mpesa.resultDesc      = resultDesc;
      await payment.save();

      // Mark the sale as paid
      await Sale.findByIdAndUpdate(payment.sale, {
        paymentStatus: "completed",
        paymentRef:    receiptNumber,
      });

      console.log(`[M-Pesa] ✅ Payment completed: ${receiptNumber} | ${amount} KES | ${phone}`);
    } else {
      // Payment failed / cancelled ❌
      payment.status              = resultCode === 1032 ? "cancelled" : "failed";
      payment.failureReason       = resultDesc;
      payment.mpesa.resultCode    = resultCode;
      payment.mpesa.resultDesc    = resultDesc;
      await payment.save();

      console.log(`[M-Pesa] ❌ Payment failed: ${resultDesc} (code ${resultCode})`);
    }
  } catch (err) {
    console.error("[M-Pesa Callback Error]", err.message);
  }
});

/**
 * GET /api/payments/mpesa/status/:checkoutRequestId
 * Frontend polls this to get real-time payment status.
 * First checks our DB; if still pending, queries Daraja.
 */
router.get("/mpesa/status/:checkoutRequestId", protect, async (req, res) => {
  try {
    const { checkoutRequestId } = req.params;

    const payment = await Payment.findOne({ "mpesa.checkoutRequestId": checkoutRequestId })
      .populate("sale", "saleRef total");

    if (!payment) {
      return res.status(404).json({ success: false, message: "Payment not found" });
    }

    // Already resolved — return DB state
    if (payment.status === "completed" || payment.status === "failed" || payment.status === "cancelled") {
      return res.json({
        success: true,
        status:  payment.status,
        receipt: payment.mpesa.receiptNumber,
        amount:  payment.amount,
        phone:   payment.mpesa.phone,
        saleRef: payment.sale && payment.sale.saleRef,
      });
    }

    // Still pending — query Daraja
    try {
      const darajaRes = await mpesa.querySTKStatus(checkoutRequestId);
      const resultCode = parseInt(darajaRes.ResultCode);

      if (resultCode === 0) {
        // Daraja says success but callback hasn't fired yet — update DB
        payment.status = "completed";
        payment.completedAt = new Date();
        await payment.save();
        await Sale.findByIdAndUpdate(payment.sale, { paymentStatus: "completed" });
        return res.json({ success: true, status: "completed", receipt: "", amount: payment.amount });
      }

      if (resultCode === 1032 || resultCode === 1037) {
        payment.status = resultCode === 1032 ? "cancelled" : "failed";
        payment.failureReason = darajaRes.ResultDesc;
        await payment.save();
        return res.json({ success: true, status: payment.status, reason: darajaRes.ResultDesc });
      }

      // Still pending (resultCode 1 = awaiting PIN)
      return res.json({ success: true, status: "pending", message: "Waiting for customer PIN" });
    } catch (darajaErr) {
      // If Daraja query fails just return DB state
      return res.json({ success: true, status: payment.status });
    }
  } catch (err) {
    console.error("[STK Status Error]", err.message);
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ══════════════════════════════════════════════════════════════
//  STRIPE / CARD ROUTES
// ══════════════════════════════════════════════════════════════

/**
 * POST /api/payments/card/intent
 * Create a Stripe PaymentIntent. Returns clientSecret to frontend.
 * Frontend then uses Stripe.js to collect card details & confirm.
 *
 * Body: { amount, currency, saleId, reference }
 */
router.post(
  "/card/intent",
  protect,
  [
    body("amount").isFloat({ min: 1 }).withMessage("Amount must be > 0"),
    body("saleId").notEmpty().withMessage("saleId is required"),
  ],
  validate,
  async (req, res) => {
    try {
      const { amount, currency = "kes", saleId, reference } = req.body;

      const sale = await Sale.findById(saleId);
      if (!sale) return res.status(404).json({ success: false, message: "Sale not found" });

      const intent = await stripe.createPaymentIntent({
        amount,
        currency,
        saleRef: reference || sale.saleRef,
        description: `DukaPro — ${sale.saleRef}`,
        metadata: { saleId, shopId: String(sale.shop || "") },
      });

      // Record the payment attempt
      const payment = await Payment.create({
        sale:   saleId,
        method: "card",
        amount,
        status: "pending",
        stripe: {
          paymentIntentId: intent.paymentIntentId,
          clientSecret:    intent.clientSecret,
        },
        shop: sale.shop,
      });

      return res.json({
        success:         true,
        clientSecret:    intent.clientSecret,
        paymentIntentId: intent.paymentIntentId,
        paymentId:       payment._id,
      });
    } catch (err) {
      console.error("[Stripe Intent Error]", err.message);
      return res.status(500).json({ success: false, message: err.message });
    }
  }
);

/**
 * POST /api/payments/stripe/webhook
 * Stripe calls this after payment events.
 * Raw body required — must be registered BEFORE express.json() middleware.
 */
router.post("/stripe/webhook", express.raw({ type: "application/json" }), async (req, res) => {
  let event;
  try {
    event = stripe.parseWebhook(req.body, req.headers["stripe-signature"]);
  } catch (err) {
    console.error("[Stripe Webhook] Signature verify failed:", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    switch (event.type) {
      case "payment_intent.succeeded": {
        const pi = event.data.object;
        const payment = await Payment.findOne({ "stripe.paymentIntentId": pi.id });
        if (payment) {
          payment.status        = "completed";
          payment.completedAt   = new Date();
          if (pi.charges && pi.charges.data[0]) {
            const charge = pi.charges.data[0];
            payment.stripe.chargeId   = charge.id;
            payment.stripe.receiptUrl = charge.receipt_url;
            if (charge.payment_method_details && charge.payment_method_details.card) {
              payment.stripe.last4 = charge.payment_method_details.card.last4;
              payment.stripe.brand = charge.payment_method_details.card.brand;
            }
          }
          await payment.save();
          await Sale.findByIdAndUpdate(payment.sale, {
            paymentStatus: "completed",
            paymentRef:    pi.id,
          });
          console.log("[Stripe] ✅ Payment succeeded:", pi.id);
        }
        break;
      }
      case "payment_intent.payment_failed": {
        const pi = event.data.object;
        const payment = await Payment.findOne({ "stripe.paymentIntentId": pi.id });
        if (payment) {
          payment.status        = "failed";
          payment.failureReason = pi.last_payment_error && pi.last_payment_error.message;
          await payment.save();
          console.log("[Stripe] ❌ Payment failed:", pi.id);
        }
        break;
      }
      default:
        break;
    }
  } catch (err) {
    console.error("[Stripe Webhook Processing Error]", err.message);
  }

  res.json({ received: true });
});

/**
 * GET /api/payments/card/status/:paymentIntentId
 * Frontend polls this after Stripe.js confirms payment.
 */
router.get("/card/status/:paymentIntentId", protect, async (req, res) => {
  try {
    const payment = await Payment.findOne({ "stripe.paymentIntentId": req.params.paymentIntentId })
      .populate("sale", "saleRef total");

    if (!payment) return res.status(404).json({ success: false, message: "Payment not found" });

    return res.json({
      success:  true,
      status:   payment.status,
      brand:    payment.stripe.brand,
      last4:    payment.stripe.last4,
      receipt:  payment.stripe.receiptUrl,
      saleRef:  payment.sale && payment.sale.saleRef,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ── Generic payment status by paymentId ───────────────────────
router.get("/status/:paymentId", protect, async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.paymentId).populate("sale","saleRef total");
    if (!payment) return res.status(404).json({ success:false, message:"Not found" });
    res.json({ success:true, payment });
  } catch (err) {
    res.status(500).json({ success:false, message:err.message });
  }
});

module.exports = router;
