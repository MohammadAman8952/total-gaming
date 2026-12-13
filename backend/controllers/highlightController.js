
const Highlight = require("../models/Highlight");
const fs = require("fs");
const path = require("path");

// Delete uploaded media from backend storage
const deleteMedia = async (mediaPath) => {
  if (!mediaPath) return;

  const filename = path.basename(mediaPath);
  const filePath = path.join(
    __dirname,
    "../uploads/highlights",
    filename
  );

  try {
    await fs.promises.unlink(filePath);
  } catch (error) {
    if (error.code !== "ENOENT") {
      console.error("Media deletion failed:", error.message);
    }
  }
};

// Public: Get active highlights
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

// Admin: Get all highlights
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

// Admin: Create highlight
const createHighlight = async (req, res) => {
  try {
    const { title, description, type, isActive } = req.body;

    if (!title || !type || !req.file) {
      if (req.file) {
        await deleteMedia(req.file.filename);
      }

      return res.status(400).json({
        success: false,
        message: "Title, type and media file are required.",
      });
    }

    if (!["image", "video"].includes(type)) {
      await deleteMedia(req.file.filename);

      return res.status(400).json({
        success: false,
        message: "Invalid highlight type.",
      });
    }

    const isVideo = req.file.mimetype.startsWith("video/");

    if ((type === "video") !== isVideo) {
      await deleteMedia(req.file.filename);

      return res.status(400).json({
        success: false,
        message: "Selected type does not match uploaded file.",
      });
    }

    const highlight = await Highlight.create({
      title,
      description: description || "",
      type,
      media: `/uploads/highlights/${req.file.filename}`,
      isActive: isActive !== "false",
    });

    res.status(201).json({
      success: true,
      message: "Highlight created successfully.",
      highlight,
    });
  } catch (error) {
    if (req.file) {
      await deleteMedia(req.file.filename);
    }

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Admin: Update highlight
const updateHighlight = async (req, res) => {
  let newFile = req.file;

  try {
    const { title, description, type, isActive } = req.body;

    const highlight = await Highlight.findById(req.params.id);

    if (!highlight) {
      if (newFile) await deleteMedia(newFile.filename);

      return res.status(404).json({
        success: false,
        message: "Highlight not found.",
      });
    }

    if (type && !["image", "video"].includes(type)) {
      if (newFile) await deleteMedia(newFile.filename);

      return res.status(400).json({
        success: false,
        message: "Invalid highlight type.",
      });
    }

    if (newFile) {
      const isVideo = newFile.mimetype.startsWith("video/");
      const selectedType = type || highlight.type;

      if ((selectedType === "video") !== isVideo) {
        await deleteMedia(newFile.filename);

        return res.status(400).json({
          success: false,
          message: "Selected type does not match uploaded file.",
        });
      }
    }

    const oldMedia = highlight.media;

    if (title !== undefined) highlight.title = title;
    if (description !== undefined) highlight.description = description;
    if (type !== undefined) highlight.type = type;

    if (isActive !== undefined) {
      highlight.isActive = isActive === true || isActive === "true";
    }

    if (newFile) {
      highlight.media = `/uploads/highlights/${newFile.filename}`;
    }

    await highlight.save();

    if (newFile) {
      await deleteMedia(oldMedia);
    }

    res.status(200).json({
      success: true,
      message: "Highlight updated successfully.",
      highlight,
    });
  } catch (error) {
    if (newFile) {
      await deleteMedia(newFile.filename);
    }

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Admin: Delete highlight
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
    await deleteMedia(highlight.media);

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
