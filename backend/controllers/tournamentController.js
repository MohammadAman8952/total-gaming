
const mongoose = require("mongoose");
const Tournament = require("../models/Tournament");

// ======================================
// AUTOMATIC RANKING CALCULATION
// ======================================

const calculateRanking = (tournament) => {
  const standings = tournament.participants.map((participant) => ({
    participantId: participant._id,
    playerName: participant.playerName,
    matchesPlayed: 0,
    wins: 0,
    losses: 0,
    roundsFor: 0,
    roundsAgainst: 0,
    roundDifference: 0,
  }));

  const rankingMap = new Map(
    standings.map((player) => [
      player.participantId.toString(),
      player,
    ])
  );

  const rankingMatches = tournament.matches.filter(
    (match) => match.stage === "ranking" && match.completed
  );

  rankingMatches.forEach((match) => {
    const player1 = rankingMap.get(match.player1.toString());
    const player2 = rankingMap.get(match.player2.toString());

    if (!player1 || !player2) return;

    player1.matchesPlayed++;
    player2.matchesPlayed++;

    player1.roundsFor += match.player1Rounds;
    player1.roundsAgainst += match.player2Rounds;

    player2.roundsFor += match.player2Rounds;
    player2.roundsAgainst += match.player1Rounds;

    if (match.winner.toString() === match.player1.toString()) {
      player1.wins++;
      player2.losses++;
    } else {
      player2.wins++;
      player1.losses++;
    }
  });

  standings.forEach((player) => {
    player.roundDifference =
      player.roundsFor - player.roundsAgainst;
  });

  standings.sort((a, b) => {
    if (b.wins !== a.wins) {
      return b.wins - a.wins;
    }

    return b.roundDifference - a.roundDifference;
  });

  return standings.map((player, index) => ({
    rank: index + 1,
    ...player,
  }));
};


// ======================================
// CREATE TOURNAMENT
// ======================================

const createTournament = async (req, res) => {
  try {
    const { name, description, startDate, endDate, status } = req.body;

    if (!name || !startDate) {
      return res.status(400).json({
        message: "Tournament name and start date are required",
      });
    }

    const parsedStartDate = new Date(startDate);

    if (Number.isNaN(parsedStartDate.getTime())) {
      return res.status(400).json({
        message: "Invalid start date",
      });
    }

    let parsedEndDate = null;

    if (endDate) {
      parsedEndDate = new Date(endDate);

      if (
        Number.isNaN(parsedEndDate.getTime()) ||
        parsedEndDate < parsedStartDate
      ) {
        return res.status(400).json({
          message: "End date must be valid and cannot be before start date",
        });
      }
    }

    const validStatuses = ["Upcoming", "Live", "Completed"];

    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid tournament status",
      });
    }

    const tournament = await Tournament.create({
      name,
      description: description || "",
      startDate: parsedStartDate,
      endDate: parsedEndDate,
      status: status || "Upcoming",
    });

    return res.status(201).json({
      message: "Tournament created successfully",
      tournament,
    });
  } catch (error) {
    console.error("Create tournament error:", error.message);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};


// ======================================
// GET ALL TOURNAMENTS
// ======================================

const getTournaments = async (req, res) => {
  try {
    const tournaments = await Tournament.find().sort({
      createdAt: -1,
    });

    return res.status(200).json({ tournaments });
  } catch (error) {
    console.error("Get tournaments error:", error.message);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};


// ======================================
// GET TOURNAMENT BY ID
// ======================================

const getTournamentById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid tournament ID",
      });
    }

    const tournament = await Tournament.findById(id);

    if (!tournament) {
      return res.status(404).json({
        message: "Tournament not found",
      });
    }

    const standings = calculateRanking(tournament);

    return res.status(200).json({
      tournament,
      standings,
    });
  } catch (error) {
    console.error("Get tournament error:", error.message);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};


// ======================================
// UPDATE TOURNAMENT
// ======================================

const updateTournament = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid tournament ID",
      });
    }

    const tournament = await Tournament.findById(id);

    if (!tournament) {
      return res.status(404).json({
        message: "Tournament not found",
      });
    }

    const { name, description, status, startDate, endDate } = req.body;

    const validStatuses = ["Upcoming", "Live", "Completed"];

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          message: "Tournament name cannot be empty",
        });
      }

      tournament.name = name.trim();
    }

    if (description !== undefined) {
      if (typeof description !== "string") {
        return res.status(400).json({
          message: "Invalid description",
        });
      }

      tournament.description = description;
    }

    if (status !== undefined) {
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          message: "Invalid tournament status",
        });
      }

      tournament.status = status;
    }

    if (startDate !== undefined) {
      const parsedStartDate = new Date(startDate);

      if (Number.isNaN(parsedStartDate.getTime())) {
        return res.status(400).json({
          message: "Invalid start date",
        });
      }

      tournament.startDate = parsedStartDate;
    }

    if (endDate !== undefined) {
      if (endDate === null || endDate === "") {
        tournament.endDate = null;
      } else {
        const parsedEndDate = new Date(endDate);

        if (Number.isNaN(parsedEndDate.getTime())) {
          return res.status(400).json({
            message: "Invalid end date",
          });
        }

        tournament.endDate = parsedEndDate;
      }
    }

    if (
      tournament.endDate &&
      tournament.endDate < tournament.startDate
    ) {
      return res.status(400).json({
        message: "End date cannot be before start date",
      });
    }

    await tournament.save();

    return res.status(200).json({
      message: "Tournament updated successfully",
      tournament,
    });
  } catch (error) {
    console.error("Update tournament error:", error.message);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};


// ======================================
// DELETE TOURNAMENT
// ======================================

const deleteTournament = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid tournament ID",
      });
    }

    const tournament = await Tournament.findById(id);

    if (!tournament) {
      return res.status(404).json({
        message: "Tournament not found",
      });
    }

    await tournament.deleteOne();

    return res.status(200).json({
      message: "Tournament deleted successfully",
    });
  } catch (error) {
    console.error("Delete tournament error:", error.message);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};


// ======================================
// ADD PARTICIPANT
// ======================================

const addParticipant = async (req, res) => {
  try {
    const { id } = req.params;
    const { playerName } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid tournament ID",
      });
    }

    if (!playerName || !playerName.trim()) {
      return res.status(400).json({
        message: "Player name is required",
      });
    }

    const tournament = await Tournament.findById(id);

    if (!tournament) {
      return res.status(404).json({
        message: "Tournament not found",
      });
    }

    const existingPlayer = tournament.participants.find(
      (player) =>
        player.playerName.toLowerCase() ===
        playerName.trim().toLowerCase()
    );

    if (existingPlayer) {
      return res.status(400).json({
        message: "Player already exists in this tournament",
      });
    }

    tournament.participants.push({
      playerName: playerName.trim(),
    });

    await tournament.save();

    return res.status(201).json({
      message: "Participant added successfully",
      participants: tournament.participants,
    });
  } catch (error) {
    console.error("Add participant error:", error.message);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};


// ======================================
// REMOVE PARTICIPANT
// ======================================

const removeParticipant = async (req, res) => {
  try {
    const { id, participantId } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(id) ||
      !mongoose.Types.ObjectId.isValid(participantId)
    ) {
      return res.status(400).json({
        message: "Invalid tournament or participant ID",
      });
    }

    const tournament = await Tournament.findById(id);

    if (!tournament) {
      return res.status(404).json({
        message: "Tournament not found",
      });
    }

    const participant = tournament.participants.id(participantId);

    if (!participant) {
      return res.status(404).json({
        message: "Participant not found",
      });
    }

    const hasMatches = tournament.matches.some(
      (match) =>
        match.player1.toString() === participantId ||
        match.player2.toString() === participantId
    );

    if (hasMatches) {
      return res.status(400).json({
        message: "Cannot remove a participant who has recorded matches",
      });
    }

    participant.deleteOne();

    await tournament.save();

    return res.status(200).json({
      message: "Participant removed successfully",
      participants: tournament.participants,
    });
  } catch (error) {
    console.error("Remove participant error:", error.message);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};


// ======================================
// ADD RANKING MATCH RESULT
// ======================================

const addMatchResult = async (req, res) => {
  try {
    const { id } = req.params;
    const { player1, player2, player1Rounds, player2Rounds } = req.body;

    if (
      !mongoose.Types.ObjectId.isValid(id) ||
      !mongoose.Types.ObjectId.isValid(player1) ||
      !mongoose.Types.ObjectId.isValid(player2)
    ) {
      return res.status(400).json({
        message: "Invalid tournament or participant ID",
      });
    }

    if (player1 === player2) {
      return res.status(400).json({
        message: "A player cannot play against themselves",
      });
    }

    if (
      !Number.isInteger(player1Rounds) ||
      !Number.isInteger(player2Rounds) ||
      player1Rounds < 0 ||
      player2Rounds < 0 ||
      player1Rounds > 8 ||
      player2Rounds > 8
    ) {
      return res.status(400).json({
        message: "Scores must be whole numbers between 0 and 8",
      });
    }

    const validResult =
      (player1Rounds === 8 && player2Rounds < 8) ||
      (player2Rounds === 8 && player1Rounds < 8);

    if (!validResult) {
      return res.status(400).json({
        message: "Exactly one player must reach 8 rounds",
      });
    }

    const tournament = await Tournament.findById(id);

    if (!tournament) {
      return res.status(404).json({
        message: "Tournament not found",
      });
    }

    const participant1 = tournament.participants.id(player1);
    const participant2 = tournament.participants.id(player2);

    if (!participant1 || !participant2) {
      return res.status(400).json({
        message: "Both players must be registered participants",
      });
    }

    const duplicateMatch = tournament.matches.some(
      (match) =>
        match.stage === "ranking" &&
        (
          (match.player1.toString() === player1 &&
            match.player2.toString() === player2) ||
          (match.player1.toString() === player2 &&
            match.player2.toString() === player1)
        )
    );

    if (duplicateMatch) {
      return res.status(400).json({
        message: "This ranking match has already been recorded",
      });
    }

    const winner =
      player1Rounds === 8 ? player1 : player2;

    tournament.matches.push({
      stage: "ranking",
      player1,
      player2,
      player1Rounds,
      player2Rounds,
      winner,
      completed: true,
    });

    await tournament.save();

    const standings = calculateRanking(tournament);

    return res.status(201).json({
      message: "Match result saved successfully",
      match: tournament.matches[tournament.matches.length - 1],
      standings,
    });
  } catch (error) {
    console.error("Add match result error:", error.message);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};



const generateBracket = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid tournament ID",
      });
    }

    const tournament = await Tournament.findById(id);

    if (!tournament) {
      return res.status(404).json({
        message: "Tournament not found",
      });
    }

    const participants = tournament.participants;
    const participantCount = participants.length;

    if (participantCount < 4) {
      return res.status(400).json({
        message: "At least 4 participants are required",
      });
    }

    // Check whether a bracket already exists
    const bracketExists = tournament.matches.some(
      (match) => match.stage !== "ranking"
    );

    if (bracketExists) {
      return res.status(400).json({
        message: "The final bracket has already been generated",
      });
    }

    // Every participant must play every other participant once
    const expectedMatches =
      (participantCount * (participantCount - 1)) / 2;

    const rankingMatches = tournament.matches.filter(
      (match) =>
        match.stage === "ranking" && match.completed === true
    );

    if (rankingMatches.length !== expectedMatches) {
      return res.status(400).json({
        message: `Ranking stage is incomplete. Expected ${expectedMatches} matches, but found ${rankingMatches.length}.`,
      });
    }

    // Calculate rankings using the existing function
    const standings = calculateRanking(tournament);

    const topFour = standings.slice(0, 4);

    if (topFour.length < 4) {
      return res.status(400).json({
        message: "Could not determine the top 4 players",
      });
    }

    // Qualifier 1: Rank 1 vs Rank 2
    tournament.matches.push({
      stage: "qualifier1",
      player1: topFour[0].participantId,
      player2: topFour[1].participantId,
      player1Rounds: 0,
      player2Rounds: 0,
      winner: null,
      completed: false,
    });

    // Qualifier 2: Rank 3 vs Rank 4
    tournament.matches.push({
      stage: "qualifier2",
      player1: topFour[2].participantId,
      player2: topFour[3].participantId,
      player1Rounds: 0,
      player2Rounds: 0,
      winner: null,
      completed: false,
    });

    await tournament.save();

    return res.status(200).json({
      message: "Top 4 bracket generated successfully",
      topFour,
      bracket: tournament.matches.filter(
        (match) => match.stage !== "ranking"
      ),
    });
  } catch (error) {
    console.error("Generate bracket error:", error);

    return res.status(500).json({
      message: "Failed to generate bracket",
    });
  }
};


const addBracketMatchResult = async (req, res) => {
  try {
    const { id, matchId } = req.params;
    const { player1Rounds, player2Rounds } = req.body;

    if (
      !mongoose.Types.ObjectId.isValid(id) ||
      !mongoose.Types.ObjectId.isValid(matchId)
    ) {
      return res.status(400).json({
        message: "Invalid tournament or match ID",
      });
    }

    const score1 = Number(player1Rounds);
    const score2 = Number(player2Rounds);

    // Validate match scores
    if (
      !Number.isInteger(score1) ||
      !Number.isInteger(score2) ||
      score1 < 0 ||
      score1 > 8 ||
      score2 < 0 ||
      score2 > 8 ||
      (score1 === 8 && score2 === 8) ||
      (score1 !== 8 && score2 !== 8)
    ) {
      return res.status(400).json({
        message: "A valid match must have exactly one player reaching 8 rounds",
      });
    }

    const tournament = await Tournament.findById(id);

    if (!tournament) {
      return res.status(404).json({
        message: "Tournament not found",
      });
    }

    const match = tournament.matches.id(matchId);

    if (!match) {
      return res.status(404).json({
        message: "Match not found",
      });
    }

    if (match.stage === "ranking") {
      return res.status(400).json({
        message: "Use the ranking match result endpoint for this match",
      });
    }

    if (match.completed) {
      return res.status(400).json({
        message: "This match result has already been recorded",
      });
    }

    // Save the result
    match.player1Rounds = score1;
    match.player2Rounds = score2;

    match.winner =
      score1 === 8 ? match.player1 : match.player2;

    match.completed = true;

    const getLoser = (savedMatch) => {
      return savedMatch.player1.toString() ===
        savedMatch.winner.toString()
        ? savedMatch.player2
        : savedMatch.player1;
    };

    // After both qualifiers finish, create the Lower Match
    if (match.stage === "qualifier1" || match.stage === "qualifier2") {
      const qualifier1 = tournament.matches.find(
        (item) => item.stage === "qualifier1"
      );

      const qualifier2 = tournament.matches.find(
        (item) => item.stage === "qualifier2"
      );

      const lowerExists = tournament.matches.some(
        (item) => item.stage === "lower"
      );

      if (
        qualifier1?.completed &&
        qualifier2?.completed &&
        !lowerExists
      ) {
        tournament.matches.push({
          stage: "lower",
          player1: getLoser(qualifier1),
          player2: qualifier2.winner,
          player1Rounds: 0,
          player2Rounds: 0,
          winner: null,
          completed: false,
        });
      }
    }

    // After the Lower Match finishes, create the Final
    if (match.stage === "lower") {
      const qualifier1 = tournament.matches.find(
        (item) => item.stage === "qualifier1"
      );

      const lowerMatch = tournament.matches.find(
        (item) => item.stage === "lower"
      );

      const finalExists = tournament.matches.some(
        (item) => item.stage === "final"
      );

      if (
        qualifier1?.completed &&
        lowerMatch?.completed &&
        !finalExists
      ) {
        tournament.matches.push({
          stage: "final",
          player1: qualifier1.winner,
          player2: lowerMatch.winner,
          player1Rounds: 0,
          player2Rounds: 0,
          winner: null,
          completed: false,
        });
      }
    }

    // After the Final finishes, declare the champion
    if (match.stage === "final") {
      tournament.champion = match.winner;
    }

    await tournament.save();

    return res.status(200).json({
      message:
        match.stage === "final"
          ? "Final result saved. Champion declared!"
          : "Bracket match result saved successfully",
      tournament,
    });
  } catch (error) {
    console.error("Bracket result error:", error);

    return res.status(500).json({
      message: "Failed to save bracket match result",
    });
  }
};


// ======================================
// REBUILD BRACKET AFTER RESULT CHANGES
// ======================================

const rebuildBracketProgression = (tournament) => {
  const qualifier1 = tournament.matches.find(
    (match) => match.stage === "qualifier1"
  );

  const qualifier2 = tournament.matches.find(
    (match) => match.stage === "qualifier2"
  );

  const lowerMatch = tournament.matches.find(
    (match) => match.stage === "lower"
  );

  // Create Lower Match when both qualifiers are completed
  if (
    qualifier1?.completed &&
    qualifier2?.completed &&
    !lowerMatch
  ) {
    const loser =
      qualifier1.player1.toString() === qualifier1.winner.toString()
        ? qualifier1.player2
        : qualifier1.player1;

    tournament.matches.push({
      stage: "lower",
      player1: loser,
      player2: qualifier2.winner,
      player1Rounds: 0,
      player2Rounds: 0,
      winner: null,
      completed: false,
    });
  }

  const updatedLower = tournament.matches.find(
    (match) => match.stage === "lower"
  );

  const finalExists = tournament.matches.some(
    (match) => match.stage === "final"
  );

  // Create Final when the Lower Match is completed
  if (
    qualifier1?.completed &&
    updatedLower?.completed &&
    !finalExists
  ) {
    tournament.matches.push({
      stage: "final",
      player1: qualifier1.winner,
      player2: updatedLower.winner,
      player1Rounds: 0,
      player2Rounds: 0,
      winner: null,
      completed: false,
    });
  }

  const finalMatch = tournament.matches.find(
    (match) => match.stage === "final"
  );

  tournament.champion =
    finalMatch?.completed ? finalMatch.winner : null;
};


// ======================================
// EDIT MATCH RESULT
// ======================================

const editMatchResult = async (req, res) => {
  try {
    const { id, matchId } = req.params;
    const { player1Rounds, player2Rounds } = req.body;

    if (
      !mongoose.Types.ObjectId.isValid(id) ||
      !mongoose.Types.ObjectId.isValid(matchId)
    ) {
      return res.status(400).json({
        message: "Invalid tournament or match ID",
      });
    }

    const score1 = Number(player1Rounds);
    const score2 = Number(player2Rounds);

    if (
      !Number.isInteger(score1) ||
      !Number.isInteger(score2) ||
      score1 < 0 ||
      score1 > 8 ||
      score2 < 0 ||
      score2 > 8 ||
      (score1 === 8 && score2 === 8) ||
      (score1 !== 8 && score2 !== 8)
    ) {
      return res.status(400).json({
        message: "Exactly one player must reach 8 rounds",
      });
    }

    const tournament = await Tournament.findById(id);

    if (!tournament) {
      return res.status(404).json({
        message: "Tournament not found",
      });
    }

    const match = tournament.matches.id(matchId);

    if (!match) {
      return res.status(404).json({
        message: "Match not found",
      });
    }

    if (!match.completed) {
      return res.status(400).json({
        message: "This match does not have a saved result yet",
      });
    }

    const stage = match.stage;

    // Update the saved score and winner
    match.player1Rounds = score1;
    match.player2Rounds = score2;
    match.winner = score1 === 8 ? match.player1 : match.player2;
    match.completed = true;

    if (stage === "ranking") {
      // Ranking changes can change the Top 4.
      // Remove the old bracket so it can be generated again.
      tournament.matches = tournament.matches.filter(
        (item) => item.stage === "ranking"
      );

      tournament.champion = null;
    } else {
      // A changed qualifier invalidates the Lower Match and Final.
      if (stage === "qualifier1" || stage === "qualifier2") {
        tournament.matches = tournament.matches.filter(
          (item) =>
            item.stage !== "lower" &&
            item.stage !== "final"
        );
      }

      // A changed Lower Match invalidates the Final.
      if (stage === "lower") {
        tournament.matches = tournament.matches.filter(
          (item) => item.stage !== "final"
        );
      }

      rebuildBracketProgression(tournament);
    }

    await tournament.save();

    return res.status(200).json({
      message: "Match result updated successfully",
      tournament,
      standings: calculateRanking(tournament),
    });
  } catch (error) {
    console.error("Edit match result error:", error);

    return res.status(500).json({
      message: "Failed to update match result",
    });
  }
};


// ======================================
// DELETE MATCH RESULT
// ======================================

const deleteMatchResult = async (req, res) => {
  try {
    const { id, matchId } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(id) ||
      !mongoose.Types.ObjectId.isValid(matchId)
    ) {
      return res.status(400).json({
        message: "Invalid tournament or match ID",
      });
    }

    const tournament = await Tournament.findById(id);

    if (!tournament) {
      return res.status(404).json({
        message: "Tournament not found",
      });
    }

    const match = tournament.matches.id(matchId);

    if (!match) {
      return res.status(404).json({
        message: "Match not found",
      });
    }

    const stage = match.stage;

    // Remove the selected match
    match.deleteOne();

    if (stage === "ranking") {
      // Ranking stage changed, so the old Top 4 bracket is invalid.
      tournament.matches = tournament.matches.filter(
        (item) => item.stage === "ranking"
      );

      tournament.champion = null;
    } else {
      // Deleting a qualifier invalidates the Lower Match and Final.
      if (stage === "qualifier1" || stage === "qualifier2") {
        tournament.matches = tournament.matches.filter(
          (item) =>
            item.stage !== "lower" &&
            item.stage !== "final"
        );
      }

      // Deleting the Lower Match invalidates the Final.
      if (stage === "lower") {
        tournament.matches = tournament.matches.filter(
          (item) => item.stage !== "final"
        );
      }

      rebuildBracketProgression(tournament);
    }

    await tournament.save();

    return res.status(200).json({
      message: "Match result deleted successfully",
      tournament,
      standings: calculateRanking(tournament),
    });
  } catch (error) {
    console.error("Delete match result error:", error);

    return res.status(500).json({
      message: "Failed to delete match result",
    });
  }
};



// ======================================
// EXPORT CONTROLLERS
// ======================================

module.exports = {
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
};
