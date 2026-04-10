// ─────────────────────────────────────────────────────────────
// middleware/auth.js  –  Authentication middleware
// ─────────────────────────────────────────────────────────────
const jwt = require("jsonwebtoken");

/**
 * Protect routes - require authentication
 */
const protect = (req, res, next) => {
  try {
    let token;

    // Check for token in header
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authorized to access this route"
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "dukapro_secret_key");

    req.user = decoded;
    next();

  } catch (error) {
    console.error("Auth middleware error:", error);
    return res.status(401).json({
      success: false,
      message: "Not authorized to access this route"
    });
  }
};

/**
 * Optional auth - add user to req if token is valid
 */
const optionalAuth = (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || "dukapro_secret_key");
      req.user = decoded;
    }

    next();

  } catch (error) {
    // Token invalid, but continue without user
    next();
  }
};

module.exports = {
  protect,
  optionalAuth
};