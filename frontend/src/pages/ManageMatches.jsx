
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import API from "../features/auth/auth.api";

const ManageMatches = () => {
  const { id } = useParams();

  const [tournament, setTournament] = useState(null);
  const [standings, setStandings] = useState([]);

  const [player1, setPlayer1] = useState("");
  const [player2, setPlayer2] = useState("");
  const [player1Rounds, setPlayer1Rounds] = useState("");
  const [player2Rounds, setPlayer2Rounds] = useState("");

  const [bracketScores, setBracketScores] = useState({});

  const [editingMatchId, setEditingMatchId] = useState(null);
  const [editScores, setEditScores] = useState({
    player1Rounds: "",
    player2Rounds: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [savingMatchId, setSavingMatchId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchTournament = async () => {
    try {
      const response = await API.get(`/tournaments/${id}`);
      setTournament(response.data.tournament);
      setStandings(response.data.standings || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load tournament"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTournament();
  }, [id]);

  const handleRankingSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (player1 === player2) {
      setError("A player cannot play against themselves");
      return;
    }

    try {
      setSaving(true);

      await API.post(`/tournaments/${id}/matches`, {
        player1,
        player2,
        player1Rounds: Number(player1Rounds),
        player2Rounds: Number(player2Rounds),
      });

      setPlayer1("");
      setPlayer2("");
      setPlayer1Rounds("");
      setPlayer2Rounds("");

      setSuccess("Ranking result saved successfully.");
      await fetchTournament();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to save ranking result"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleGenerateBracket = async () => {
    const confirmed = window.confirm(
      "Generate the Top 4 bracket? This action can only be performed once."
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      setGenerating(true);

      const response = await API.post(
        `/tournaments/${id}/generate-bracket`
      );

      setSuccess(response.data.message);
      await fetchTournament();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to generate bracket"
      );
    } finally {
      setGenerating(false);
    }
  };

  const handleBracketScoreChange = (matchId, field, value) => {
    setBracketScores((previous) => ({
      ...previous,
      [matchId]: {
        ...previous[matchId],
        [field]: value,
      },
    }));
  };

  const handleBracketResult = async (e, match) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const scores = bracketScores[match._id] || {};

    const score1 = Number(scores.player1Rounds);
    const score2 = Number(scores.player2Rounds);

    if (
      scores.player1Rounds === undefined ||
      scores.player1Rounds === "" ||
      scores.player2Rounds === undefined ||
      scores.player2Rounds === ""
    ) {
      setError("Enter both players' scores.");
      return;
    }

    if (
      !Number.isInteger(score1) ||
      !Number.isInteger(score2) ||
      score1 < 0 ||
      score1 > 8 ||
      score2 < 0 ||
      score2 > 8 ||
      (score1 === 8) === (score2 === 8)
    ) {
      setError("Exactly one player must reach 8 rounds.");
      return;
    }

    try {
      setSavingMatchId(match._id);

      const response = await API.post(
        `/tournaments/${id}/matches/${match._id}/result`,
        {
          player1Rounds: score1,
          player2Rounds: score2,
        }
      );

      setSuccess(response.data.message);

      setBracketScores((previous) => {
        const updated = { ...previous };
        delete updated[match._id];
        return updated;
      });

      await fetchTournament();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to save bracket result"
      );
    } finally {
      setSavingMatchId(null);
    }
  };

  const handleStartEdit = (match) => {
    setError("");
    setSuccess("");

    setEditingMatchId(match._id);

    setEditScores({
      player1Rounds: String(match.player1Rounds),
      player2Rounds: String(match.player2Rounds),
    });
  };

  const handleCancelEdit = () => {
    setEditingMatchId(null);
    setEditScores({
      player1Rounds: "",
      player2Rounds: "",
    });
  };

  const handleEditMatch = async (e, match) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const score1 = Number(editScores.player1Rounds);
    const score2 = Number(editScores.player2Rounds);

    if (
      editScores.player1Rounds === "" ||
      editScores.player2Rounds === "" ||
      !Number.isInteger(score1) ||
      !Number.isInteger(score2) ||
      score1 < 0 ||
      score1 > 8 ||
      score2 < 0 ||
      score2 > 8 ||
      (score1 === 8) === (score2 === 8)
    ) {
      setError("Exactly one player must reach 8 rounds.");
      return;
    }

    if (
      match.stage === "ranking" &&
      tournament.matches.some((item) => item.stage !== "ranking")
    ) {
      const confirmed = window.confirm(
        "Editing this ranking result will remove the existing bracket. You will need to generate the Top 4 bracket again. Continue?"
      );

      if (!confirmed) return;
    }

    if (
      match.stage !== "final" &&
      match.stage !== "ranking"
    ) {
      const confirmed = window.confirm(
        "Editing this bracket result may reset later bracket matches. Continue?"
      );

      if (!confirmed) return;
    }

    try {
      setSavingMatchId(match._id);

      const response = await API.put(
        `/tournaments/${id}/matches/${match._id}`,
        {
          player1Rounds: score1,
          player2Rounds: score2,
        }
      );

      setSuccess(
        response.data.message || "Match result updated successfully."
      );

      handleCancelEdit();
      await fetchTournament();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update match result"
      );
    } finally {
      setSavingMatchId(null);
    }
  };

  const handleDeleteMatch = async (match) => {
    setError("");
    setSuccess("");

    let warning = "Are you sure you want to delete this match result?";

    if (match.stage === "ranking") {
      warning =
        "Delete this ranking result? This will also remove the existing bracket, if one has been generated.";
    } else if (match.stage !== "final") {
      warning =
        "Delete this bracket result? Later matches depending on this result may also be removed.";
    }

    const confirmed = window.confirm(warning);
    if (!confirmed) return;

    try {
      setSavingMatchId(match._id);

      const response = await API.delete(
        `/tournaments/${id}/matches/${match._id}`
      );

      setSuccess(
        response.data.message || "Match result deleted successfully."
      );

      if (editingMatchId === match._id) {
        handleCancelEdit();
      }

      await fetchTournament();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to delete match result"
      );
    } finally {
      setSavingMatchId(null);
    }
  };

  const getPlayerName = (playerId) => {
    const player = tournament?.participants?.find(
      (participant) =>
        participant._id?.toString() === playerId?.toString()
    );

    return player?.playerName || "Unknown Player";
  };

  const renderMatchEditor = (match) => {
    if (editingMatchId !== match._id) return null;

    return (
      <form
        onSubmit={(e) => handleEditMatch(e, match)}
        className="mt-4 space-y-4 border-t border-gray-700 pt-4"
      >
        <p className="font-semibold text-gray-300">
          Edit Match Score
        </p>

        <div className="grid grid-cols-2 gap-3">
          <input
            type="number"
            min="0"
            max="8"
            value={editScores.player1Rounds}
            onChange={(e) =>
              setEditScores((previous) => ({
                ...previous,
                player1Rounds: e.target.value,
              }))
            }
            className="w-full min-w-0 rounded-lg border border-gray-700 bg-[#080808] p-3 text-sm outline-none focus:border-yellow-500"
            required
          />

          <input
            type="number"
            min="0"
            max="8"
            value={editScores.player2Rounds}
            onChange={(e) =>
              setEditScores((previous) => ({
                ...previous,
                player2Rounds: e.target.value,
              }))
            }
            className="w-full min-w-0 rounded-lg border border-gray-700 bg-[#080808] p-3 text-sm outline-none focus:border-yellow-500"
            required
          />
        </div>

        <p className="text-xs text-gray-400">
          Exactly one player must reach 8 rounds.
        </p>

        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="submit"
            disabled={savingMatchId === match._id}
            className="w-full rounded-lg bg-yellow-500 px-5 py-2.5 font-bold text-black transition hover:bg-yellow-400 disabled:opacity-50 sm:w-auto"
          >
            {savingMatchId === match._id
              ? "Saving..."
              : "Save Changes"}
          </button>

          <button
            type="button"
            onClick={handleCancelEdit}
            className="w-full rounded-lg bg-gray-700 px-5 py-2.5 transition hover:bg-gray-600 sm:w-auto"
          >
            Cancel
          </button>
        </div>
      </form>
    );
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080808] px-4 text-center text-gray-400">
        Loading tournament...
      </div>
    );
  }

  if (!tournament) {
    return (
      <div className="min-h-screen bg-[#080808] px-4 py-10 text-white">
        <p className="text-red-400">Tournament not found.</p>
        <Link
          to="/admin/dashboard"
          className="mt-4 inline-block text-yellow-400 hover:underline"
        >
          ← Back to Dashboard
        </Link>
      </div>
    );
  }

  const rankingMatches = tournament.matches.filter(
    (match) => match.stage === "ranking"
  );

  const bracketMatches = tournament.matches.filter(
    (match) => match.stage !== "ranking"
  );

  const stages = [
    { key: "qualifier1", title: "Qualifier 1" },
    { key: "qualifier2", title: "Qualifier 2" },
    { key: "lower", title: "Lower Match" },
    { key: "final", title: "Grand Final" },
  ];

  return (
    <section className="min-h-screen bg-[#080808] px-4 py-8 text-white sm:px-6 sm:py-12 lg:px-10">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <Link
          to="/admin/dashboard"
          className="inline-flex text-sm font-semibold text-yellow-400 transition hover:text-yellow-300 sm:text-base"
        >
          ← Back to Dashboard
        </Link>

        <div className="mt-7">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-yellow-500 sm:text-sm sm:tracking-[0.3em]">
            Tournament Management
          </p>

          <h1 className="mt-3 text-3xl font-black sm:text-4xl md:text-5xl">
            Manage <span className="text-yellow-400">Matches</span>
          </h1>

          <h2 className="mt-3 break-words text-lg font-semibold text-gray-300 sm:text-xl">
            {tournament.name}
          </h2>
        </div>

        {/* Notifications */}
        {error && (
          <div className="mt-6 break-words rounded-lg border border-red-500/50 bg-red-900/30 p-3 text-sm text-red-300 sm:text-base">
            {error}
          </div>
        )}

        {success && (
          <div className="mt-6 break-words rounded-lg border border-green-500/50 bg-green-900/30 p-3 text-sm text-green-300 sm:text-base">
            {success}
          </div>
        )}

        {/* Ranking Match Form */}
        {bracketMatches.length === 0 && (
          <section className="mt-8 rounded-xl border border-gray-800 bg-[#151515] p-4 sm:p-6 md:p-8">
            <h2 className="mb-6 text-xl font-bold sm:text-2xl">
              Add Ranking Match Result
            </h2>

            <form onSubmit={handleRankingSubmit} className="space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm text-gray-300">
                    Player 1
                  </label>

                  <select
                    value={player1}
                    onChange={(e) => setPlayer1(e.target.value)}
                    className="w-full min-w-0 rounded-lg border border-gray-700 bg-[#080808] p-3 text-sm outline-none focus:border-yellow-500 sm:text-base"
                    required
                  >
                    <option value="">Select Player 1</option>

                    {tournament.participants.map((player) => (
                      <option key={player._id} value={player._id}>
                        {player.playerName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm text-gray-300">
                    Player 2
                  </label>

                  <select
                    value={player2}
                    onChange={(e) => setPlayer2(e.target.value)}
                    className="w-full min-w-0 rounded-lg border border-gray-700 bg-[#080808] p-3 text-sm outline-none focus:border-yellow-500 sm:text-base"
                    required
                  >
                    <option value="">Select Player 2</option>

                    {tournament.participants.map((player) => (
                      <option key={player._id} value={player._id}>
                        {player.playerName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm text-gray-300">
                    Player 1 Rounds
                  </label>

                  <input
                    type="number"
                    min="0"
                    max="8"
                    value={player1Rounds}
                    onChange={(e) => setPlayer1Rounds(e.target.value)}
                    className="w-full min-w-0 rounded-lg border border-gray-700 bg-[#080808] p-3 outline-none focus:border-yellow-500"
                    required
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-gray-300">
                    Player 2 Rounds
                  </label>

                  <input
                    type="number"
                    min="0"
                    max="8"
                    value={player2Rounds}
                    onChange={(e) => setPlayer2Rounds(e.target.value)}
                    className="w-full min-w-0 rounded-lg border border-gray-700 bg-[#080808] p-3 outline-none focus:border-yellow-500"
                    required
                  />
                </div>
              </div>

              <p className="text-xs leading-5 text-gray-400 sm:text-sm">
                Exactly one player must reach 8 rounds.
              </p>

              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-lg bg-yellow-500 px-6 py-3 text-sm font-bold text-black transition hover:bg-yellow-400 disabled:opacity-50 sm:w-auto sm:text-base"
              >
                {saving ? "Saving..." : "Save Ranking Result"}
              </button>
            </form>
          </section>
        )}

        {/* Ranking Leaderboard */}
        <section className="mt-10">
          <h2 className="mb-3 text-xl font-bold sm:text-2xl">
            Ranking Leaderboard
          </h2>

          <p className="mb-3 text-xs text-gray-500 sm:hidden">
            Swipe horizontally to view all columns →
          </p>

          <div className="overflow-x-auto rounded-xl border border-gray-800 bg-[#151515]">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-[#222] text-yellow-400">
                <tr>
                  <th className="p-3 sm:p-4">Rank</th>
                  <th className="p-3 sm:p-4">Player</th>
                  <th className="p-3 sm:p-4">MP</th>
                  <th className="p-3 sm:p-4">W</th>
                  <th className="p-3 sm:p-4">L</th>
                  <th className="p-3 sm:p-4">RF</th>
                  <th className="p-3 sm:p-4">RA</th>
                  <th className="p-3 sm:p-4">RD</th>
                </tr>
              </thead>

              <tbody>
                {standings.map((player) => (
                  <tr
                    key={player.participantId}
                    className="border-t border-gray-800"
                  >
                    <td className="p-3 sm:p-4">{player.rank}</td>
                    <td className="p-3 font-semibold sm:p-4">
                      {player.playerName}
                    </td>
                    <td className="p-3 sm:p-4">{player.matchesPlayed}</td>
                    <td className="p-3 text-green-400 sm:p-4">
                      {player.wins}
                    </td>
                    <td className="p-3 text-red-400 sm:p-4">
                      {player.losses}
                    </td>
                    <td className="p-3 sm:p-4">{player.roundsFor}</td>
                    <td className="p-3 sm:p-4">{player.roundsAgainst}</td>
                    <td className="p-3 font-bold sm:p-4">
                      {player.roundDifference > 0 ? "+" : ""}
                      {player.roundDifference}
                    </td>
                  </tr>
                ))}

                {standings.length === 0 && (
                  <tr>
                    <td
                      colSpan="8"
                      className="p-6 text-center text-gray-400"
                    >
                      No ranking data available.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Final Bracket */}
        <section className="mt-10 rounded-xl border border-gray-800 bg-[#151515] p-4 sm:p-6 md:p-8">
          <h2 className="mb-3 text-xl font-bold sm:text-2xl">
            TGL Final Bracket
          </h2>

          {bracketMatches.length === 0 ? (
            <>
              <p className="mb-5 text-sm leading-6 text-gray-400 sm:text-base">
                Complete all ranking matches to generate the Top 4 bracket.
              </p>

              <button
                type="button"
                onClick={handleGenerateBracket}
                disabled={generating || standings.length < 4}
                className="w-full rounded-lg bg-yellow-500 px-6 py-3 text-sm font-bold text-black transition hover:bg-yellow-400 disabled:opacity-50 sm:w-auto sm:text-base"
              >
                {generating
                  ? "Generating..."
                  : "Generate Top 4 Bracket"}
              </button>
            </>
          ) : (
            <div className="space-y-5">
              {stages.map((stage) => {
                const match = bracketMatches.find(
                  (item) => item.stage === stage.key
                );

                return (
                  <div
                    key={stage.key}
                    className="min-w-0 rounded-xl border border-gray-700 bg-[#080808] p-4 sm:p-5"
                  >
                    <h3 className="mb-4 text-lg font-bold text-yellow-400 sm:text-xl">
                      {stage.title}
                    </h3>

                    {!match ? (
                      <p className="text-sm leading-6 text-gray-500">
                        Waiting for previous match results...
                      </p>
                    ) : (
                      <>
                        {/* Players and Scores */}
                        <div className="space-y-3">
                          <div className="flex min-w-0 items-center justify-between gap-3 rounded-lg bg-[#151515] p-3">
                            <span className="min-w-0 break-words text-sm font-medium sm:text-base">
                              {getPlayerName(match.player1)}
                            </span>

                            <span className="shrink-0 text-xl font-bold">
                              {match.completed
                                ? match.player1Rounds
                                : "-"}
                            </span>
                          </div>

                          <div className="flex min-w-0 items-center justify-between gap-3 rounded-lg bg-[#151515] p-3">
                            <span className="min-w-0 break-words text-sm font-medium sm:text-base">
                              {getPlayerName(match.player2)}
                            </span>

                            <span className="shrink-0 text-xl font-bold">
                              {match.completed
                                ? match.player2Rounds
                                : "-"}
                            </span>
                          </div>
                        </div>

                        {match.completed ? (
                          <>
                            <p className="mt-4 break-words text-sm font-semibold text-green-400 sm:text-base">
                              Winner: {getPlayerName(match.winner)}
                            </p>

                            <div className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                              <button
                                type="button"
                                onClick={() => handleStartEdit(match)}
                                className="rounded-lg bg-blue-600 px-3 py-2.5 text-xs font-bold transition hover:bg-blue-500 sm:px-4 sm:text-sm"
                              >
                                Edit Result
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDeleteMatch(match)}
                                disabled={savingMatchId === match._id}
                                className="rounded-lg bg-red-700 px-3 py-2.5 text-xs font-bold transition hover:bg-red-600 disabled:opacity-50 sm:px-4 sm:text-sm"
                              >
                                {savingMatchId === match._id
                                  ? "Deleting..."
                                  : "Delete Result"}
                              </button>
                            </div>

                            {renderMatchEditor(match)}
                          </>
                        ) : (
                          <form
                            onSubmit={(e) =>
                              handleBracketResult(e, match)
                            }
                            className="mt-5 space-y-4 border-t border-gray-700 pt-5"
                          >
                            <p className="text-sm text-gray-400">
                              Enter the match result:
                            </p>

                            <div className="grid grid-cols-2 gap-3">
                              <input
                                type="number"
                                min="0"
                                max="8"
                                placeholder="Player 1"
                                value={
                                  bracketScores[match._id]?.player1Rounds ?? ""
                                }
                                onChange={(e) =>
                                  handleBracketScoreChange(
                                    match._id,
                                    "player1Rounds",
                                    e.target.value
                                  )
                                }
                                className="w-full min-w-0 rounded-lg border border-gray-700 bg-[#151515] p-3 text-sm outline-none focus:border-yellow-500"
                                required
                              />

                              <input
                                type="number"
                                min="0"
                                max="8"
                                placeholder="Player 2"
                                value={
                                  bracketScores[match._id]?.player2Rounds ?? ""
                                }
                                onChange={(e) =>
                                  handleBracketScoreChange(
                                    match._id,
                                    "player2Rounds",
                                    e.target.value
                                  )
                                }
                                className="w-full min-w-0 rounded-lg border border-gray-700 bg-[#151515] p-3 text-sm outline-none focus:border-yellow-500"
                                required
                              />
                            </div>

                            <button
                              type="submit"
                              disabled={savingMatchId === match._id}
                              className="w-full rounded-lg bg-yellow-500 px-5 py-3 text-sm font-bold text-black transition hover:bg-yellow-400 disabled:opacity-50 sm:w-auto"
                            >
                              {savingMatchId === match._id
                                ? "Saving..."
                                : "Save Match Result"}
                            </button>
                          </form>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Champion */}
          {tournament.champion && (
            <div className="mt-6 rounded-xl border border-yellow-500 bg-yellow-500/10 p-5 text-center sm:p-6">
              <p className="text-sm font-bold tracking-widest text-yellow-400 sm:text-lg">
                TGL CHAMPION
              </p>

              <h3 className="mt-2 break-words text-2xl font-black sm:text-3xl">
                {getPlayerName(tournament.champion)}
              </h3>
            </div>
          )}
        </section>

        {/* Ranking Match History */}
        <section className="mt-10">
          <h2 className="mb-5 text-xl font-bold sm:text-2xl">
            Ranking Match History
          </h2>

          <div className="space-y-3">
            {rankingMatches.map((match) => (
              <div
                key={match._id}
                className="min-w-0 rounded-xl border border-gray-800 bg-[#151515] p-4 sm:p-5"
              >
                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                  <span className="min-w-0 break-words text-left text-xs font-semibold sm:text-base">
                    {getPlayerName(match.player1)}
                  </span>

                  <span className="shrink-0 text-base font-black text-yellow-400 sm:text-lg">
                    {match.player1Rounds} - {match.player2Rounds}
                  </span>

                  <span className="min-w-0 break-words text-right text-xs font-semibold sm:text-base">
                    {getPlayerName(match.player2)}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                  <button
                    type="button"
                    onClick={() => handleStartEdit(match)}
                    className="rounded-lg bg-blue-600 px-3 py-2.5 text-xs font-bold transition hover:bg-blue-500 sm:px-4 sm:text-sm"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteMatch(match)}
                    disabled={savingMatchId === match._id}
                    className="rounded-lg bg-red-700 px-3 py-2.5 text-xs font-bold transition hover:bg-red-600 disabled:opacity-50 sm:px-4 sm:text-sm"
                  >
                    {savingMatchId === match._id
                      ? "Deleting..."
                      : "Delete"}
                  </button>
                </div>

                {renderMatchEditor(match)}
              </div>
            ))}

            {rankingMatches.length === 0 && (
              <p className="rounded-xl border border-gray-800 bg-[#151515] p-6 text-center text-sm text-gray-400">
                No ranking matches recorded yet.
              </p>
            )}
          </div>
        </section>

      </div>
    </section>
  );
};

export default ManageMatches;
