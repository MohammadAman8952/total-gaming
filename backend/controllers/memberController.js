
const Member = require("../models/Member");
const cloudinary = require("../config/cloudinary");

// ======================================
// UPLOAD IMAGE TO CLOUDINARY
// ======================================

const uploadToCloudinary = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    cloudinary.uploader.upload_stream(
      {
        folder: "total-gaming/members",
        resource_type: "image",
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    ).end(fileBuffer);
  });
};

// ======================================
// DELETE IMAGE FROM CLOUDINARY
// ======================================

const deleteImage = async (imageUrl) => {
  if (!imageUrl || !imageUrl.includes("res.cloudinary.com")) {
    return;
  }

  try {
    const urlParts = imageUrl.split("/");
    const uploadIndex = urlParts.indexOf("upload");

    if (uploadIndex === -1) return;

    const publicIdWithExtension = urlParts
      .slice(uploadIndex + 2)
      .join("/");

    const publicId = publicIdWithExtension.replace(/\.[^/.]+$/, "");

    await cloudinary.uploader.destroy(publicId, {
      resource_type: "image",
    });
  } catch (error) {
    console.error("Cloudinary image deletion failed:", error.message);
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
    console.log("CREATE MEMBER FILE:", req.file);

    if (!name || !ign) {
      return res.status(400).json({
        success: false,
        message: "Name and IGN are required",
      });
    }

    let image = "";

    if (req.file) {
      const uploadedImage = await uploadToCloudinary(req.file.buffer);
      image = uploadedImage.secure_url;
    }

    const member = await Member.create({
      name,
      ign,
      role,
      bio,
      socialLinks: parseSocialLinks(req.body.socialLinks),
      image,
    });

    res.status(201).json({
      success: true,
      message: "Member added successfully",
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
// UPDATE MEMBER (ADMIN ONLY)
// ======================================

const updateMember = async (req, res) => {
  try {
    const member = await Member.findById(req.params.id);
    console.log("UPDATE MEMBER FILE:", req.file);

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found",
      });
    }

    const oldImage = member.image;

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
      member.socialLinks = parseSocialLinks(req.body.socialLinks);
    }

    if (req.file) {
      const uploadedImage = await uploadToCloudinary(req.file.buffer);
      member.image = uploadedImage.secure_url;
    }

    await member.save();

    if (req.file && oldImage) {
      await deleteImage(oldImage);
    }

    res.status(200).json({
      success: true,
      message: "Member updated successfully",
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
      await deleteImage(oldImage);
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
