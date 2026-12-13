
const express = require("express");
const router = express.Router();

const protectAdmin = require("../middleware/authMiddleware");
const upload = require("../middleware/highlightUpload");

const {
  getHighlights,
  getAdminHighlights,
  createHighlight,
  updateHighlight,
  deleteHighlight,
} = require("../controllers/highlightController");

// Public: Display active highlights
router.get("/", getHighlights);

// Admin: Display all highlights
router.get("/admin", protectAdmin, getAdminHighlights);

// Admin: Create highlight
router.post(
  "/",
  protectAdmin,
  upload.single("media"),
  createHighlight
);

// Admin: Update highlight
router.put(
  "/:id",
  protectAdmin,
  upload.single("media"),
  updateHighlight
);

// Admin: Delete highlight
router.delete("/:id", protectAdmin, deleteHighlight);

module.exports = router;
