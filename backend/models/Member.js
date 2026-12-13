
const mongoose = require("mongoose");

const memberSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    ign: {
      type: String,
      required: true,
      trim: true,
    },

    role: {
      type: String,
      default: "Player",
      trim: true,
    },

    image: {
      type: String,
      default: "",
    },

    bio: {
      type: String,
      default: "",
      trim: true,
    },

    socialLinks: {
      instagram: {
        type: String,
        default: "",
      },

      youtube: {
        type: String,
        default: "",
      },

      facebook: {
        type: String,
        default: "",
      },
    },
  },
  {
    timestamps: true,
  }
);

const Member = mongoose.model("Member", memberSchema);

module.exports = Member;
