
const mongoose = require("mongoose");

// Each tournament participant
const participantSchema = new mongoose.Schema({
  playerName: {
    type: String,
    required: true,
    trim: true,
  },
});

// Each match in the tournament
const matchSchema = new mongoose.Schema({
  stage: {
    type: String,
    enum: ["ranking", "qualifier1", "qualifier2", "lower", "final"],
    required: true,
  },

  player1: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
  },

  player2: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
  },

  player1Rounds: {
    type: Number,
    min: 0,
    max: 8,
    required: true,
  },

  player2Rounds: {
    type: Number,
    min: 0,
    max: 8,
    required: true,
  },

  winner: {
    type: mongoose.Schema.Types.ObjectId,
    default: null,
  },

  completed: {
    type: Boolean,
    default: false,
  },
});

const tournamentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    startDate: {
      type: Date,
      required: true,
    },

    endDate: {
      type: Date,
      default: null,
    },

    status: {
      type: String,
      enum: ["Upcoming", "Live", "Completed"],
      default: "Upcoming",
    },

    participants: [participantSchema],

    matches: [matchSchema],

    champion: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const Tournament = mongoose.model("Tournament", tournamentSchema);

module.exports = Tournament;
