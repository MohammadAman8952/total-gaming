
const express = require("express");
const router = express.Router();

const {
  loginAdmin,
  getCurrentAdmin,
  logoutAdmin,
} = require("../controllers/authController");

const protectAdmin = require("../middleware/authMiddleware");

// Admin login
router.post("/login", loginAdmin);

// Get logged-in admin
router.get("/me", protectAdmin, getCurrentAdmin);

// Admin logout
router.post("/logout", logoutAdmin);

module.exports = router;
