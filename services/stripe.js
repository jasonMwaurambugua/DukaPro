// ─────────────────────────────────────────────────────────────
// services/stripe.js  –  Stripe payment service
// ─────────────────────────────────────────────────────────────
const Stripe = require("stripe");
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

// ─── Helper: Create Payment Intent ───────────────────────────
const createPaymentIntent = async (amount, currency = "usd", metadata = {}) => {
  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to cents
      currency,
      metadata,
      automatic_payment_methods: {
        enabled: true,
      },
    });
    return { success: true, client_secret: paymentIntent.client_secret, id: paymentIntent.id };
  } catch (error) {
    console.error("Stripe Payment Intent Error:", error);
    return { success: false, error: error.message };
  }
};

// ─── Helper: Confirm Payment Intent ──────────────────────────
const confirmPaymentIntent = async (paymentIntentId) => {
  try {
    const paymentIntent = await stripe.paymentIntents.confirm(paymentIntentId);
    return { success: true, status: paymentIntent.status, paymentIntent };
  } catch (error) {
    console.error("Stripe Confirm Payment Error:", error);
    return { success: false, error: error.message };
  }
};

// ─── Helper: Retrieve Payment Intent ─────────────────────────
const retrievePaymentIntent = async (paymentIntentId) => {
  try {
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
    return { success: true, paymentIntent };
  } catch (error) {
    console.error("Stripe Retrieve Payment Error:", error);
    return { success: false, error: error.message };
  }
};

// ─── Helper: Create Refund ───────────────────────────────────
const createRefund = async (paymentIntentId, amount = null) => {
  try {
    const refund = await stripe.refunds.create({
      payment_intent: paymentIntentId,
      amount: amount ? Math.round(amount * 100) : undefined,
    });
    return { success: true, refund };
  } catch (error) {
    console.error("Stripe Refund Error:", error);
    return { success: false, error: error.message };
  }
};

module.exports = {
  createPaymentIntent,
  confirmPaymentIntent,
  retrievePaymentIntent,
  createRefund,
};