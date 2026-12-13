
const Highlight = require("../models/Highlight");
const cloudinary = require("../config/cloudinary");

// ======================================
// UPLOAD MEDIA TO CLOUDINARY
// ======================================

const uploadToCloudinary = (fileBuffer, type) => {
  return new Promise((resolve, reject) => {
    cloudinary.uploader.upload_stream(
      {
        folder: "total-gaming/highlights",
        resource_type: type === "video" ? "video" : "image",
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    ).end(fileBuffer);
  });
};

// ======================================
// DELETE MEDIA FROM CLOUDINARY
// ======================================

const deleteMedia = async (mediaUrl, type) => {
  if (!mediaUrl || !mediaUrl.includes("res.cloudinary.com")) {
    return;
  }

  try {
    const urlParts = mediaUrl.split("/");
    const uploadIndex = urlParts.indexOf("upload");

    if (uploadIndex === -1) return;

    const publicIdWithExtension = urlParts
      .slice(uploadIndex + 2)
      .join("/");

    const publicId = publicIdWithExtension.replace(/\.[^/.]+$/, "");

    await cloudinary.uploader.destroy(publicId, {
      resource_type: type === "video" ? "video" : "image",
    });
  } catch (error) {
    console.error("Cloudinary media deletion failed:", error.message);
  }
};

// ======================================
// PUBLIC: GET ACTIVE HIGHLIGHTS
// ======================================

const getHighlights = async (req, res) => {
  try {
    const highlights = await Highlight.find({
      isActive: true,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      highlights,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ======================================
// ADMIN: GET ALL HIGHLIGHTS
// ======================================

const getAdminHighlights = async (req, res) => {
  try {
    const highlights = await Highlight.find().sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      highlights,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ======================================
// ADMIN: CREATE HIGHLIGHT
// ======================================

const createHighlight = async (req, res) => {
  try {
    const { title, description, type, isActive } = req.body;

    if (!title || !type || !req.file) {
      return res.status(400).json({
        success: false,
        message: "Title, type and media file are required.",
      });
    }

    if (!["image", "video"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid highlight type.",
      });
    }

    const isVideo = req.file.mimetype.startsWith("video/");

    if ((type === "video") !== isVideo) {
      return res.status(400).json({
        success: false,
        message: "Selected type does not match uploaded file.",
      });
    }

    const uploadedMedia = await uploadToCloudinary(
      req.file.buffer,
      type
    );

    const highlight = await Highlight.create({
      title,
      description: description || "",
      type,
      media: uploadedMedia.secure_url,
      isActive: isActive !== "false",
    });

    res.status(201).json({
      success: true,
      message: "Highlight created successfully.",
      highlight,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ======================================
// ADMIN: UPDATE HIGHLIGHT
// ======================================

const updateHighlight = async (req, res) => {
  try {
    const { title, description, type, isActive } = req.body;

    const highlight = await Highlight.findById(req.params.id);

    if (!highlight) {
      return res.status(404).json({
        success: false,
        message: "Highlight not found.",
      });
    }

    if (type && !["image", "video"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid highlight type.",
      });
    }

    if (req.file) {
      const isVideo = req.file.mimetype.startsWith("video/");
      const selectedType = type || highlight.type;

      if ((selectedType === "video") !== isVideo) {
        return res.status(400).json({
          success: false,
          message: "Selected type does not match uploaded file.",
        });
      }
    }

    const oldMedia = highlight.media;
    const oldType = highlight.type;

    if (title !== undefined) highlight.title = title;
    if (description !== undefined) highlight.description = description;
    if (type !== undefined) highlight.type = type;

    if (isActive !== undefined) {
      highlight.isActive = isActive === true || isActive === "true";
    }

    if (req.file) {
      const selectedType = type || highlight.type;

      const uploadedMedia = await uploadToCloudinary(
        req.file.buffer,
        selectedType
      );

      highlight.media = uploadedMedia.secure_url;
      highlight.type = selectedType;
    }

    await highlight.save();

    if (req.file && oldMedia) {
      await deleteMedia(oldMedia, oldType);
    }

    res.status(200).json({
      success: true,
      message: "Highlight updated successfully.",
      highlight,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ======================================
// ADMIN: DELETE HIGHLIGHT
// ======================================

const deleteHighlight = async (req, res) => {
  try {
    const highlight = await Highlight.findById(req.params.id);

    if (!highlight) {
      return res.status(404).json({
        success: false,
        message: "Highlight not found.",
      });
    }

    await Highlight.findByIdAndDelete(req.params.id);
    await deleteMedia(highlight.media, highlight.type);

    res.status(200).json({
      success: true,
      message: "Highlight deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getHighlights,
  getAdminHighlights,
  createHighlight,
  updateHighlight,
  deleteHighlight,
};
