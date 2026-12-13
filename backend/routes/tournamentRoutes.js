
const express = require("express");
const router = express.Router();

const protectAdmin = require("../middleware/authMiddleware");

const {
  createTournament,
  getTournaments,
  getTournamentById,
  updateTournament,
  deleteTournament,
  addParticipant,
  removeParticipant,
  addMatchResult,
  generateBracket,
  addBracketMatchResult,
  editMatchResult,
  deleteMatchResult,
} = require("../controllers/tournamentController");

// PUBLIC ROUTES
router.get("/", getTournaments);
router.get("/:id", getTournamentById);

// ADMIN-ONLY TOURNAMENT ROUTES
router.post("/", protectAdmin, createTournament);
router.put("/:id", protectAdmin, updateTournament);
router.delete("/:id", protectAdmin, deleteTournament);

// PARTICIPANT MANAGEMENT
router.post("/:id/participants", protectAdmin, addParticipant);
router.delete(
  "/:id/participants/:participantId",
  protectAdmin,
  removeParticipant
);

// MATCH MANAGEMENT
router.post("/:id/matches", protectAdmin, addMatchResult);

router.post(
  "/:id/generate-bracket",
  protectAdmin,
  generateBracket
);

router.post(
  "/:id/matches/:matchId/result",
  protectAdmin,
  addBracketMatchResult
);

// EDIT MATCH RESULT
router.put(
  "/:id/matches/:matchId",
  protectAdmin,
  editMatchResult
);

// DELETE MATCH RESULT
router.delete(
  "/:id/matches/:matchId",
  protectAdmin,
  deleteMatchResult
);

module.exports = router;
