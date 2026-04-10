// ─────────────────────────────────────────────────────────────
// routes/auth.js  –  Authentication routes for DukaPro
// ─────────────────────────────────────────────────────────────
const express = require("express");
const router  = express.Router();
const bcrypt  = require("bcryptjs");
const jwt     = require("jsonwebtoken");
const { body, validationResult } = require("express-validator");

// ─── Models ──────────────────────────────────────────────────
const User = require("../models").User || require("../models/index").User;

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

// ─── Middleware ───────────────────────────────────────────────
const { protect } = require("../middleware/auth");

// ══════════════════════════════════════════════════════════════
//  AUTH ROUTES
// ══════════════════════════════════════════════════════════════

/**
 * POST /api/auth/register
 * Register a new user/shop
 */
router.post(
  "/register",
  [
    body("shopName").notEmpty().withMessage("Shop name is required"),
    body("ownerName").notEmpty().withMessage("Owner name is required"),
    body("email").isEmail().withMessage("Valid email is required"),
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
  ],
  validate,
  async (req, res) => {
    try {
      const { shopName, ownerName, email, password, location } = req.body;

      // Check if user already exists
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: "User with this email already exists"
        });
      }

      // Hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      // Create user
      const user = new User({
        shopName,
        ownerName,
        email,
        password: hashedPassword,
        location: location || "Nairobi, Kenya"
      });

      await user.save();

      // Generate JWT token
      const token = jwt.sign(
        { userId: user._id, shopName: user.shopName },
        process.env.JWT_SECRET || "dukapro_secret_key",
        { expiresIn: "7d" }
      );

      res.status(201).json({
        success: true,
        message: "Account created successfully",
        data: {
          user: {
            id: user._id,
            shopName: user.shopName,
            ownerName: user.ownerName,
            email: user.email,
            location: user.location
          },
          token
        }
      });

    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({
        success: false,
        message: "Server error during registration"
      });
    }
  }
);

/**
 * POST /api/auth/login
 * Login user
 */
router.post(
  "/login",
  [
    body("email").isEmail().withMessage("Valid email is required"),
    body("password").notEmpty().withMessage("Password is required"),
  ],
  validate,
  async (req, res) => {
    try {
      const { email, password } = req.body;

      // Find user
      const user = await User.findOne({ email });
      if (!user) {
        return res.status(401).json({
          success: false,
          message: "Invalid credentials"
        });
      }

      // Check password
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: "Invalid credentials"
        });
      }

      // Generate JWT token
      const token = jwt.sign(
        { userId: user._id, shopName: user.shopName },
        process.env.JWT_SECRET || "dukapro_secret_key",
        { expiresIn: "7d" }
      );

      res.json({
        success: true,
        message: "Login successful",
        data: {
          user: {
            id: user._id,
            shopName: user.shopName,
            ownerName: user.ownerName,
            email: user.email,
            location: user.location
          },
          token
        }
      });

    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({
        success: false,
        message: "Server error during login"
      });
    }
  }
);

/**
 * GET /api/auth/me
 * Get current user profile
 */
router.get("/me", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select("-password");
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    res.json({
      success: true,
      data: { user }
    });

  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
});

/**
 * PUT /api/auth/profile
 * Update user profile
 */
router.put(
  "/profile",
  protect,
  [
    body("shopName").optional().notEmpty().withMessage("Shop name cannot be empty"),
    body("ownerName").optional().notEmpty().withMessage("Owner name cannot be empty"),
    body("location").optional().notEmpty().withMessage("Location cannot be empty"),
  ],
  validate,
  async (req, res) => {
    try {
      const { shopName, ownerName, location } = req.body;

      const user = await User.findById(req.user.userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found"
        });
      }

      // Update fields
      if (shopName) user.shopName = shopName;
      if (ownerName) user.ownerName = ownerName;
      if (location) user.location = location;

      await user.save();

      res.json({
        success: true,
        message: "Profile updated successfully",
        data: { user: user.toObject({ getters: true }) }
      });

    } catch (error) {
      console.error("Update profile error:", error);
      res.status(500).json({
        success: false,
        message: "Server error"
      });
    }
  }
);

module.exports = router;