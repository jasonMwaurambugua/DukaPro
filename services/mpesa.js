// ─────────────────────────────────────────────────────────────
// services/mpesa.js  –  Safaricom Daraja M-Pesa STK Push
// Docs: https://developer.safaricom.co.ke/Documentation
// ─────────────────────────────────────────────────────────────
const axios = require("axios");

const ENV       = process.env.MPESA_ENV || "sandbox";
const BASE_URL  = ENV === "production"
  ? "https://api.safaricom.co.ke"
  : "https://sandbox.safaricom.co.ke";

const CONSUMER_KEY    = process.env.MPESA_CONSUMER_KEY;
const CONSUMER_SECRET = process.env.MPESA_CONSUMER_SECRET;
const SHORTCODE       = process.env.MPESA_SHORTCODE    || "174379";
const PASSKEY         = process.env.MPESA_PASSKEY;
const CALLBACK_URL    = process.env.MPESA_CALLBACK_URL || "https://example.com/api/payments/mpesa/callback";

// ── Helpers ───────────────────────────────────────────────────

/** Generate Base64 timestamp + password for STK push */
function getTimestampAndPassword() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  const timestamp =
    now.getFullYear() +
    pad(now.getMonth() + 1) +
    pad(now.getDate()) +
    pad(now.getHours()) +
    pad(now.getMinutes()) +
    pad(now.getSeconds());

  const raw      = SHORTCODE + PASSKEY + timestamp;
  const password = Buffer.from(raw).toString("base64");
  return { timestamp, password };
}

/** Normalise phone: 07xxxxxxxx → 2547xxxxxxxx */
function normalisePhone(phone) {
  let p = String(phone).replace(/\D/g, ""); // strip non-digits
  if (p.startsWith("0"))   p = "254" + p.slice(1);
  if (p.startsWith("+"))   p = p.slice(1);
  if (!p.startsWith("254")) p = "254" + p;
  return p;
}

// ── OAuth Token ───────────────────────────────────────────────

let _token      = null;
let _tokenExpiry = 0;

async function getAccessToken() {
  // Cache the token for its validity window (typically 3600s)
  if (_token && Date.now() < _tokenExpiry) return _token;

  const creds = Buffer.from(`${CONSUMER_KEY}:${CONSUMER_SECRET}`).toString("base64");

  const res = await axios.get(`${BASE_URL}/oauth/v1/generate?grant_type=client_credentials`, {
    headers: { Authorization: `Basic ${creds}` },
    timeout: 10000,
  });

  _token       = res.data.access_token;
  _tokenExpiry = Date.now() + (parseInt(res.data.expires_in) - 60) * 1000;
  return _token;
}

// ── STK Push ──────────────────────────────────────────────────

/**
 * Initiate an STK Push (Lipa Na M-Pesa prompt on customer phone).
 *
 * @param {object} opts
 * @param {string} opts.phone      - Customer phone e.g. "0712345678"
 * @param {number} opts.amount     - Amount in KES (integer)
 * @param {string} opts.reference  - Account reference e.g. "INV-20240322-0001"
 * @param {string} [opts.description] - Transaction description shown on phone
 * @returns {Promise<object>}  Daraja response with CheckoutRequestID
 */
async function initiateSTKPush({ phone, amount, reference, description }) {
  const token = await getAccessToken();
  const { timestamp, password } = getTimestampAndPassword();
  const msisdn = normalisePhone(phone);
  const amountInt = Math.ceil(amount); // M-Pesa only accepts integers

  const payload = {
    BusinessShortCode: SHORTCODE,
    Password:          password,
    Timestamp:         timestamp,
    TransactionType:   "CustomerPayBillOnline",
    Amount:            amountInt,
    PartyA:            msisdn,        // customer phone
    PartyB:            SHORTCODE,     // merchant shortcode
    PhoneNumber:       msisdn,        // phone to receive STK prompt
    CallBackURL:       CALLBACK_URL,
    AccountReference:  reference || "DukaPro",
    TransactionDesc:   description   || "Payment",
  };

  const res = await axios.post(
    `${BASE_URL}/mpesa/stkpush/v1/processrequest`,
    payload,
    { headers: { Authorization: `Bearer ${token}` }, timeout: 15000 }
  );

  return res.data;
  /*
    Successful response shape:
    {
      MerchantRequestID: "29115-34620561-1",
      CheckoutRequestID: "ws_CO_191220191020363925",
      ResponseCode: "0",
      ResponseDescription: "Success. Request accepted for processing",
      CustomerMessage: "Success. Request accepted for processing"
    }
  */
}

// ── STK Query (poll payment status) ──────────────────────────

/**
 * Check the status of an STK Push.
 * Call after the STK push if you haven't received the callback yet.
 *
 * @param {string} checkoutRequestId
 */
async function querySTKStatus(checkoutRequestId) {
  const token = await getAccessToken();
  const { timestamp, password } = getTimestampAndPassword();

  const res = await axios.post(
    `${BASE_URL}/mpesa/stkpushquery/v1/query`,
    {
      BusinessShortCode: SHORTCODE,
      Password:          password,
      Timestamp:         timestamp,
      CheckoutRequestID: checkoutRequestId,
    },
    { headers: { Authorization: `Bearer ${token}` }, timeout: 10000 }
  );

  return res.data;
  /*
    Completed shape:
    { ResultCode: "0", ResultDesc: "The service request is processed successfully." }
    Pending:
    { ResultCode: "1032", ResultDesc: "Request cancelled by user" }
  */
}

// ── Parse Callback ────────────────────────────────────────────

/**
 * Parse the Daraja STK callback body into a flat object.
 * Called in POST /api/payments/mpesa/callback
 *
 * @param {object} body  Raw Daraja callback JSON
 * @returns {{ success:boolean, checkoutRequestId:string, receiptNumber:string, phone:string, amount:number, transactionDate:string, resultCode:number, resultDesc:string }}
 */
function parseCallback(body) {
  const stk = body && body.Body && body.Body.stkCallback;
  if (!stk) throw new Error("Invalid M-Pesa callback body");

  const resultCode = stk.ResultCode;
  const resultDesc = stk.ResultDesc || "";
  const checkoutRequestId = stk.CheckoutRequestID || "";
  const merchantRequestId = stk.MerchantRequestID || "";

  if (resultCode !== 0) {
    return { success: false, checkoutRequestId, merchantRequestId, resultCode, resultDesc,
      receiptNumber: "", phone: "", amount: 0, transactionDate: "" };
  }

  // Extract CallbackMetadata items
  const items   = (stk.CallbackMetadata && stk.CallbackMetadata.Item) || [];
  const get     = (name) => { const i = items.find((x) => x.Name === name); return i ? i.Value : null; };

  const amount          = get("Amount")         || 0;
  const receiptNumber   = get("MpesaReceiptNumber") || "";
  const transactionDate = String(get("TransactionDate") || "");
  const phone           = String(get("PhoneNumber")     || "");

  return { success: true, checkoutRequestId, merchantRequestId, resultCode, resultDesc,
    amount, receiptNumber, transactionDate, phone };
}

module.exports = { initiateSTKPush, querySTKStatus, parseCallback, normalisePhone };
