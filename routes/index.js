// ─────────────────────────────────────────────────────────────
// routes/index.js  –  Items, Sales & Expenses routes
// ─────────────────────────────────────────────────────────────
const express = require("express");
const { body, validationResult } = require("express-validator");

// ─── Models ──────────────────────────────────────────────────
const { Item, Sale, Expense, User } = require("../models");

// ─── Middleware ───────────────────────────────────────────────
const { protect } = require("../middleware/auth");

// ─── Validation helpers ───────────────────────────────────────
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array()
    });
  }
  next();
};

// ══════════════════════════════════════════════════════════════
//  ITEMS ROUTES
// ══════════════════════════════════════════════════════════════

const itemsRouter = express.Router();

// GET /api/items - Get all items
itemsRouter.get("/", protect, async (req, res) => {
  try {
    const { category, search, lowStock } = req.query;

    let query = { active: true };

    if (category && category !== "all") {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { category: { $regex: search, $options: "i" } }
      ];
    }

    if (lowStock === "true") {
      query.$expr = { $lte: ["$quantity", "$lowAlert"] };
    }

    const items = await Item.find(query).sort({ name: 1 });

    res.json({
      success: true,
      data: { items }
    });

  } catch (error) {
    console.error("Get items error:", error);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
});

// POST /api/items - Create new item
itemsRouter.post(
  "/",
  protect,
  [
    body("name").notEmpty().withMessage("Item name is required"),
    body("category").notEmpty().withMessage("Category is required"),
    body("buyPrice").isFloat({ min: 0 }).withMessage("Buy price must be >= 0"),
    body("sellPrice").isFloat({ min: 0 }).withMessage("Sell price must be >= 0"),
    body("quantity").isInt({ min: 0 }).withMessage("Quantity must be >= 0"),
  ],
  validate,
  async (req, res) => {
    try {
      const itemData = { ...req.body };
      itemData.shop = req.user.userId; // Associate with user's shop

      const item = new Item(itemData);
      await item.save();

      res.status(201).json({
        success: true,
        message: "Item created successfully",
        data: { item }
      });

    } catch (error) {
      console.error("Create item error:", error);
      if (error.code === 11000) {
        return res.status(400).json({
          success: false,
          message: "Item with this name already exists"
        });
      }
      res.status(500).json({
        success: false,
        message: "Server error"
      });
    }
  }
);

// PUT /api/items/:id - Update item
itemsRouter.put(
  "/:id",
  protect,
  [
    body("name").optional().notEmpty().withMessage("Item name cannot be empty"),
    body("category").optional().notEmpty().withMessage("Category cannot be empty"),
    body("buyPrice").optional().isFloat({ min: 0 }).withMessage("Buy price must be >= 0"),
    body("sellPrice").optional().isFloat({ min: 0 }).withMessage("Sell price must be >= 0"),
    body("quantity").optional().isInt({ min: 0 }).withMessage("Quantity must be >= 0"),
  ],
  validate,
  async (req, res) => {
    try {
      const item = await Item.findById(req.params.id);

      if (!item) {
        return res.status(404).json({
          success: false,
          message: "Item not found"
        });
      }

      // Update fields
      Object.keys(req.body).forEach(key => {
        if (req.body[key] !== undefined) {
          item[key] = req.body[key];
        }
      });

      await item.save();

      res.json({
        success: true,
        message: "Item updated successfully",
        data: { item }
      });

    } catch (error) {
      console.error("Update item error:", error);
      res.status(500).json({
        success: false,
        message: "Server error"
      });
    }
  }
);

// DELETE /api/items/:id - Delete item (soft delete)
itemsRouter.delete("/:id", protect, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Item not found"
      });
    }

    item.active = false;
    await item.save();

    res.json({
      success: true,
      message: "Item deleted successfully"
    });

  } catch (error) {
    console.error("Delete item error:", error);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
});

// ══════════════════════════════════════════════════════════════
//  SALES ROUTES
// ══════════════════════════════════════════════════════════════

const salesRouter = express.Router();

// GET /api/sales - Get all sales
salesRouter.get("/", protect, async (req, res) => {
  try {
    const { startDate, endDate, limit = 50 } = req.query;

    let query = {};

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const sales = await Sale.find(query)
      .populate("items.item")
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: { sales }
    });

  } catch (error) {
    console.error("Get sales error:", error);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
});

// POST /api/sales - Create new sale
salesRouter.post(
  "/",
  protect,
  [
    body("items").isArray({ min: 1 }).withMessage("At least one item is required"),
    body("items.*.item").notEmpty().withMessage("Item ID is required"),
    body("items.*.quantity").isInt({ min: 1 }).withMessage("Quantity must be >= 1"),
    body("total").isFloat({ min: 0 }).withMessage("Total must be >= 0"),
  ],
  validate,
  async (req, res) => {
    try {
      const { items, total, paymentMethod, customerPhone } = req.body;

      // Generate sale reference
      const date = new Date();
      const dateStr = date.toISOString().slice(0, 10).replace(/-/g, "");
      const count = await Sale.countDocuments({
        createdAt: { $gte: new Date(date.toDateString()) }
      });
      const saleRef = `INV-${dateStr}-${String(count + 1).padStart(3, "0")}`;

      // Create sale
      const sale = new Sale({
        saleRef,
        items,
        total,
        paymentMethod: paymentMethod || "cash",
        customerPhone,
        shop: req.user.userId
      });

      await sale.save();

      // Update inventory quantities
      for (const saleItem of items) {
        await Item.findByIdAndUpdate(saleItem.item, {
          $inc: { quantity: -saleItem.quantity }
        });
      }

      res.status(201).json({
        success: true,
        message: "Sale created successfully",
        data: { sale }
      });

    } catch (error) {
      console.error("Create sale error:", error);
      res.status(500).json({
        success: false,
        message: "Server error"
      });
    }
  }
);

// ══════════════════════════════════════════════════════════════
//  EXPENSES ROUTES
// ══════════════════════════════════════════════════════════════

const expensesRouter = express.Router();

// GET /api/expenses - Get all expenses
expensesRouter.get("/", protect, async (req, res) => {
  try {
    const { startDate, endDate, category, limit = 50 } = req.query;

    let query = {};

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    if (category && category !== "all") {
      query.category = category;
    }

    const expenses = await Expense.find(query)
      .sort({ date: -1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: { expenses }
    });

  } catch (error) {
    console.error("Get expenses error:", error);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
});

// POST /api/expenses - Create new expense
expensesRouter.post(
  "/",
  protect,
  [
    body("description").notEmpty().withMessage("Description is required"),
    body("amount").isFloat({ min: 0 }).withMessage("Amount must be >= 0"),
    body("category").notEmpty().withMessage("Category is required"),
  ],
  validate,
  async (req, res) => {
    try {
      const expenseData = { ...req.body };
      expenseData.shop = req.user.userId;

      const expense = new Expense(expenseData);
      await expense.save();

      res.status(201).json({
        success: true,
        message: "Expense recorded successfully",
        data: { expense }
      });

    } catch (error) {
      console.error("Create expense error:", error);
      res.status(500).json({
        success: false,
        message: "Server error"
      });
    }
  }
);

module.exports = {
  itemsRouter,
  salesRouter,
  expensesRouter
};