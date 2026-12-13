
const Member = require("../models/Member");
const fs = require("fs");
const path = require("path");

// ======================================
// DELETE IMAGE FROM BACKEND STORAGE
// ======================================

const deleteImage = (imagePath) => {
  if (!imagePath) return;

  const filename = path.basename(imagePath);
  const filePath = path.join(
    __dirname,
    "../uploads/members",
    filename
  );

  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
};

// ======================================
// PARSE SOCIAL LINKS
// ======================================

const parseSocialLinks = (value) => {
  if (!value) return {};

  if (typeof value === "string") {
    try {
      return JSON.parse(value);
    } catch {
      return {};
    }
  }

  return value;
};

// ======================================
// GET ALL MEMBERS (PUBLIC)
// ======================================

const getMembers = async (req, res) => {
  try {
    const members = await Member.find().sort({ createdAt: 1 });

    res.status(200).json({
      success: true,
      members,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ======================================
// GET SINGLE MEMBER (PUBLIC)
// ======================================

const getMemberById = async (req, res) => {
  try {
    const member = await Member.findById(req.params.id);

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found",
      });
    }

    res.status(200).json({
      success: true,
      member,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ======================================
// ADD MEMBER (ADMIN ONLY)
// ======================================

const createMember = async (req, res) => {
  try {
    const { name, ign, role, bio } = req.body;

    if (!name || !ign) {
      if (req.file) deleteImage(req.file.filename);

      return res.status(400).json({
        success: false,
        message: "Name and IGN are required",
      });
    }

    const member = await Member.create({
      name,
      ign,
      role,
      bio,
      socialLinks: parseSocialLinks(req.body.socialLinks),
      image: req.file
        ? `/uploads/members/${req.file.filename}`
        : "",
    });

    res.status(201).json({
      success: true,
      message: "Member added successfully",
      member,
    });
  } catch (error) {
    if (req.file) deleteImage(req.file.filename);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ======================================
// UPDATE MEMBER (ADMIN ONLY)
// ======================================

const updateMember = async (req, res) => {
  try {
    const member = await Member.findById(req.params.id);

    if (!member) {
      if (req.file) deleteImage(req.file.filename);

      return res.status(404).json({
        success: false,
        message: "Member not found",
      });
    }

    const oldImage = member.image;

    // Update only supplied text fields
    if (req.body.name !== undefined) {
      member.name = req.body.name;
    }

    if (req.body.ign !== undefined) {
      member.ign = req.body.ign;
    }

    if (req.body.role !== undefined) {
      member.role = req.body.role;
    }

    if (req.body.bio !== undefined) {
      member.bio = req.body.bio;
    }

    if (req.body.socialLinks !== undefined) {
      member.socialLinks = parseSocialLinks(
        req.body.socialLinks
      );
    }

    // Replace photo only if a new one was uploaded
    if (req.file) {
      member.image = `/uploads/members/${req.file.filename}`;
    }

    await member.save();

    // Delete old photo after successful update
    if (req.file && oldImage) {
      deleteImage(oldImage);
    }

    res.status(200).json({
      success: true,
      message: "Member updated successfully",
      member,
    });
  } catch (error) {
    if (req.file) deleteImage(req.file.filename);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ======================================
// DELETE MEMBER (ADMIN ONLY)
// ======================================

const deleteMember = async (req, res) => {
  try {
    const member = await Member.findById(req.params.id);

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found",
      });
    }

    const oldImage = member.image;

    await Member.findByIdAndDelete(req.params.id);

    if (oldImage) {
      deleteImage(oldImage);
    }

    res.status(200).json({
      success: true,
      message: "Member deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getMembers,
  getMemberById,
  createMember,
  updateMember,
  deleteMember,
};
