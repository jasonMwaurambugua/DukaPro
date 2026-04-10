// ─────────────────────────────────────────────────────────────
// models/index.js  –  All Mongoose schemas for DukaPro
// ─────────────────────────────────────────────────────────────
const mongoose = require("mongoose");
const { Schema } = mongoose;

// ─── ITEM (Inventory) ────────────────────────────────────────
const ItemSchema = new Schema({
  name:      { type: String, required: true, trim: true },
  category:  { type: String, required: true, trim: true },
  buyPrice:  { type: Number, required: true, min: 0 },
  sellPrice: { type: Number, required: true, min: 0 },
  quantity:  { type: Number, required: true, min: 0, default: 0 },
  lowAlert:  { type: Number, default: 5, min: 0 },
  unit:      { type: String, default: "pcs", trim: true },
  emoji:     { type: String, default: "📦" },
  barcode:   { type: String, default: "" },
  active:    { type: Boolean, default: true },
  shop:      { type: Schema.Types.ObjectId, ref: "Shop" },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
});

ItemSchema.virtual("margin").get(function () {
  if (!this.sellPrice) return 0;
  return +((this.sellPrice - this.buyPrice) / this.sellPrice * 100).toFixed(2);
});

ItemSchema.virtual("stockValue").get(function () {
  return this.quantity * this.buyPrice;
});

ItemSchema.index({ name: "text", category: "text" });

// ─── SALE LINE ITEM ──────────────────────────────────────────
const SaleItemSchema = new Schema({
  item:      { type: Schema.Types.ObjectId, ref: "Item" },
  name:      { type: String, required: true },
  quantity:  { type: Number, required: true, min: 1 },
  unitPrice: { type: Number, required: true, min: 0 },
  costPrice: { type: Number, required: true, min: 0 },
  lineTotal: { type: Number, required: true, min: 0 },
  lineProfit:{ type: Number, required: true },
}, { _id: false });

// ─── SALE ────────────────────────────────────────────────────
const SaleSchema = new Schema({
  saleRef:      { type: String, unique: true },   // e.g. "INV-20240322-001"
  items:        [SaleItemSchema],
  subTotal:     { type: Number, required: true, min: 0 },
  discount:     { type: Number, default: 0, min: 0 },
  tax:          { type: Number, default: 0, min: 0 },
  total:        { type: Number, required: true, min: 0 },
  costTotal:    { type: Number, required: true, min: 0 },
  grossProfit:  { type: Number, required: true },
  customerCount:{ type: Number, default: 1, min: 1 },
  paymentMethod:{ type: String, enum: ["cash","mpesa","card","credit"], required: true },
  paymentStatus:{ type: String, enum: ["pending","completed","failed","refunded"], default: "pending" },
  paymentRef:   { type: String, default: "" },   // M-Pesa receipt / Stripe PI id
  mpesaPhone:   { type: String, default: "" },
  notes:        { type: String, default: "" },
  cashier:      { type: Schema.Types.ObjectId, ref: "User" },
  shop:         { type: Schema.Types.ObjectId, ref: "Shop" },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
});

SaleSchema.pre("save", async function (next) {
  if (!this.saleRef) {
    const d = new Date();
    const dateStr = `${d.getFullYear()}${String(d.getMonth()+1).padStart(2,"0")}${String(d.getDate()).padStart(2,"0")}`;
    const count = await mongoose.model("Sale").countDocuments();
    this.saleRef = `INV-${dateStr}-${String(count + 1).padStart(4, "0")}`;
  }
  next();
});

SaleSchema.index({ createdAt: -1 });
SaleSchema.index({ paymentStatus: 1 });

// ─── EXPENSE ─────────────────────────────────────────────────
const ExpenseSchema = new Schema({
  category:    { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  amount:      { type: Number, required: true, min: 0 },
  date:        { type: Date, required: true },
  receipt:     { type: String, default: "" },    // URL / ref
  recurring:   { type: Boolean, default: false },
  notes:       { type: String, default: "" },
  recordedBy:  { type: Schema.Types.ObjectId, ref: "User" },
  shop:        { type: Schema.Types.ObjectId, ref: "Shop" },
}, { timestamps: true });

ExpenseSchema.index({ date: -1 });

// ─── PAYMENT ─────────────────────────────────────────────────
const PaymentSchema = new Schema({
  sale:          { type: Schema.Types.ObjectId, ref: "Sale" },
  method:        { type: String, enum: ["mpesa","card","cash","credit"], required: true },
  amount:        { type: Number, required: true, min: 0 },
  currency:      { type: String, default: "KES" },
  status:        { type: String, enum: ["initiated","pending","completed","failed","cancelled","refunded"], default: "initiated" },

  // ── M-Pesa specific ──
  mpesa: {
    phone:           { type: String, default: "" },
    checkoutRequestId:{ type: String, default: "" },  // Daraja STK push ID
    merchantRequestId:{ type: String, default: "" },
    receiptNumber:   { type: String, default: "" },   // from callback e.g. QJF2AKL9TX
    transactionDate: { type: String, default: "" },
    resultCode:      { type: Number },
    resultDesc:      { type: String, default: "" },
  },

  // ── Stripe / Card specific ──
  stripe: {
    paymentIntentId: { type: String, default: "" },
    clientSecret:    { type: String, default: "" },
    chargeId:        { type: String, default: "" },
    last4:           { type: String, default: "" },
    brand:           { type: String, default: "" },
    receiptUrl:      { type: String, default: "" },
  },

  failureReason: { type: String, default: "" },
  completedAt:   { type: Date },
  shop:          { type: Schema.Types.ObjectId, ref: "Shop" },
}, { timestamps: true });

PaymentSchema.index({ "mpesa.checkoutRequestId": 1 });
PaymentSchema.index({ "stripe.paymentIntentId": 1 });
PaymentSchema.index({ sale: 1 });
PaymentSchema.index({ status: 1, createdAt: -1 });

// ─── STOCK ADJUSTMENT LOG ─────────────────────────────────────
const StockLogSchema = new Schema({
  item:      { type: Schema.Types.ObjectId, ref: "Item", required: true },
  type:      { type: String, enum: ["sale","restock","adjustment","return","stocktake"], required: true },
  delta:     { type: Number, required: true },  // negative for sales
  qtyBefore: { type: Number, required: true },
  qtyAfter:  { type: Number, required: true },
  ref:       { type: Schema.Types.ObjectId },   // Sale or Purchase ref
  note:      { type: String, default: "" },
  by:        { type: Schema.Types.ObjectId, ref: "User" },
  shop:      { type: Schema.Types.ObjectId, ref: "Shop" },
}, { timestamps: true });

// ─── SHOP ─────────────────────────────────────────────────────
const ShopSchema = new Schema({
  name:     { type: String, required: true, trim: true },
  owner:    { type: String, default: "" },
  location: { type: String, default: "" },
  currency: { type: String, default: "KES" },
  vatRate:  { type: Number, default: 0 },
  phone:    { type: String, default: "" },
  mpesaTill:{ type: String, default: "" },
  active:   { type: Boolean, default: true },
}, { timestamps: true });

// ─── USER ─────────────────────────────────────────────────────
const UserSchema = new Schema({
  shopName:  { type: String, required: true, trim: true },
  ownerName: { type: String, required: true, trim: true },
  email:     { type: String, required: true, lowercase: true, trim: true, unique: true },
  password:  { type: String, required: true },
  location:  { type: String, default: "Nairobi, Kenya" },
  currency:  { type: String, default: "KES" },
  vat:       { type: Number, default: 0 },
  role:      { type: String, enum: ["owner","manager","cashier"], default: "owner" },
  active:    { type: Boolean, default: true },
}, { timestamps: true });

UserSchema.index({ email: 1 });

// ─── EXPORTS ──────────────────────────────────────────────────
module.exports = {
  Item:     mongoose.model("Item",     ItemSchema),
  Sale:     mongoose.model("Sale",     SaleSchema),
  Expense:  mongoose.model("Expense",  ExpenseSchema),
  Payment:  mongoose.model("Payment",  PaymentSchema),
  StockLog: mongoose.model("StockLog", StockLogSchema),
  Shop:     mongoose.model("Shop",     ShopSchema),
  User:     mongoose.model("User",     UserSchema),
};
