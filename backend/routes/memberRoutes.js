
const express = require("express");
const router = express.Router();

const protectAdmin = require("../middleware/authMiddleware");
const upload = require("../middleware/upload");

const {
  getMembers,
  getMemberById,
  createMember,
  updateMember,
  deleteMember,
} = require("../controllers/memberController");

// Public routes
router.get("/", getMembers);
router.get("/:id", getMemberById);

// Admin-only routes
router.post(
  "/",
  protectAdmin,
  upload.single("image"),
  createMember
);

router.put(
  "/:id",
  protectAdmin,
  upload.single("image"),
  updateMember
);

router.delete("/:id", protectAdmin, deleteMember);

module.exports = router;
