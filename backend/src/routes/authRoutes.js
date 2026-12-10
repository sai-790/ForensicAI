const express = require("express");
const rateLimit = require("express-rate-limit");

const {
  login,
  getProfile
} = require("../controllers/authController");

const {
  protect
} = require("../middleware/authMiddleware");

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: {
    success: false,
    message: "Too many login attempts. Try again later."
  }
});

router.post("/login", loginLimiter, login);
router.get("/profile", protect, getProfile);

module.exports = router;