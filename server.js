// ═════════════════════════════════════════════════════════════
// server.js  –  DukaPro Backend  |  Node + Express + MongoDB
// ═════════════════════════════════════════════════════════════
require("dotenv").config();
const express    = require("express");
const cors       = require("cors");
const helmet     = require("helmet");
const morgan     = require("morgan");
const mongoose   = require("mongoose");
const rateLimit  = require("express-rate-limit");

const authRouter     = require("./routes/auth");
const payRouter      = require("./routes/payments");
const { itemsRouter, salesRouter, expensesRouter } = require("./routes/index");
const { errorHandler } = require("./middleware");

const app  = express();
const PORT = process.env.PORT || 5000;

// ─── Security & Logging ──────────────────────────────────────
app.use(helmet());
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

// ─── CORS ────────────────────────────────────────────────────
app.use(cors({
  origin: process.env.CLIENT_URL || ["http://localhost:3000", "http://localhost:5173"],
  credentials: true,
  methods: ["GET","POST","PATCH","PUT","DELETE","OPTIONS"],
}));

// ─── Rate Limiting ───────────────────────────────────────────
app.use("/api/auth", rateLimit({ windowMs: 15*60*1000, max: 20,  message: "Too many auth attempts" }));
app.use("/api",      rateLimit({ windowMs: 60*1000,    max: 300, message: "Too many requests" }));

// ─── Stripe webhook needs raw body — register BEFORE json() ──
app.use("/api/payments/stripe/webhook", express.raw({ type: "application/json" }));

// ─── Body parsers ─────────────────────────────────────────────
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true }));

// ─── Routes ──────────────────────────────────────────────────
app.use("/api/auth",     authRouter);
app.use("/api/payments", payRouter);
app.use("/api/items",    itemsRouter);
app.use("/api/sales",    salesRouter);
app.use("/api/expenses", expensesRouter);

// Health check
app.get("/health", (req, res) => {
  res.json({
    status:   "ok",
    uptime:   process.uptime().toFixed(0) + "s",
    mongoDB:  mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    env:      process.env.NODE_ENV,
    ts:       new Date().toISOString(),
  });
});

// 404
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.path}` });
});

// Global error handler
app.use(errorHandler);

// ─── MongoDB Connection ───────────────────────────────────────
async function startServer() {
  try {
    const mongoUri = process.env.MONGODB_URI || "mongodb://localhost:27017/dukapro";
    console.log(`📡 Attempting MongoDB connection to: ${mongoUri}`);
    
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 8000,
    });
    console.log(`✅ MongoDB connected — ${mongoose.connection.host}`);

    app.listen(PORT, () => {
      console.log(`
╔═══════════════════════════════════════════════╗
║  🏪 DukaPro Backend running on port ${PORT}       ║
║  ENV: ${(process.env.NODE_ENV || "development").padEnd(10)}                        ║
║  DB:  ${(mongoose.connection.host || "").slice(0,32).padEnd(32)} ║
╚═══════════════════════════════════════════════╝
      `);
    });
  } catch (err) {
    console.error("❌ Failed to connect to MongoDB:", err.message);
    console.log("\n⚠️  Starting server anyway (MongoDB connection failed)");
    console.log("💡 Make sure MongoDB is running: mongod");
    console.log("   Or set MONGODB_URI to your MongoDB Atlas connection string\n");
    
    // Start server even without MongoDB for API testing
    app.listen(PORT, () => {
      console.log(`
╔═══════════════════════════════════════════════╗
║  🏪 DukaPro Backend running on port ${PORT}       ║
║  ENV: ${(process.env.NODE_ENV || "development").padEnd(10)}                        ║
║  DB:  Connection Failed (API structure ready)║
║  API: http://localhost:${PORT}/health          ║
╚═══════════════════════════════════════════════╝
      `);
    });
  }
}

mongoose.connection.on("disconnected", () => console.warn("⚠️  MongoDB disconnected"));
mongoose.connection.on("reconnected",  () => console.log("✅ MongoDB reconnected"));
process.on("unhandledRejection", (err) => console.error("Unhandled rejection:", err));
process.on("SIGTERM", async () => { await mongoose.connection.close(); process.exit(0); });

startServer();

module.exports = app; // for testing
