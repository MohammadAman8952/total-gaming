
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import API from "../features/auth/auth.api";

const ManageParticipants = () => {
  const { id } = useParams();

  const [tournament, setTournament] = useState(null);
  const [playerName, setPlayerName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchTournament = async () => {
    try {
      const response = await API.get(`/tournaments/${id}`);
      setTournament(response.data.tournament);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load tournament."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTournament();
  }, [id]);

  const handleAddPlayer = async (e) => {
    e.preventDefault();

    if (!playerName.trim()) {
      setError("Please enter a player name.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      await API.post(`/tournaments/${id}/participants`, {
        playerName: playerName.trim(),
      });

      setPlayerName("");
      await fetchTournament();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to add player."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleRemovePlayer = async (participantId) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this player?"
    );

    if (!confirmed) return;

    try {
      setError("");

      await API.delete(
        `/tournaments/${id}/participants/${participantId}`
      );

      await fetchTournament();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to remove player."
      );
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080808] px-4 text-center text-gray-400">
        Loading participants...
      </div>
    );
  }

  if (!tournament) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#080808] px-4 text-center">
        <p className="text-lg font-semibold text-red-500">
          Tournament not found.
        </p>

        <Link
          to="/admin/dashboard"
          className="mt-4 text-sm text-gray-400 hover:text-white"
        >
          ← Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <section className="min-h-screen bg-[#080808] px-4 py-8 text-white sm:px-6 sm:py-12 lg:px-10">
      <div className="mx-auto max-w-4xl">

        {/* Back Navigation */}
        <Link
          to="/admin/dashboard"
          className="inline-flex items-center gap-2 text-sm font-semibold text-gray-400 transition hover:text-white sm:text-base"
        >
          <span>←</span>
          Back to Dashboard
        </Link>

        {/* Page Heading */}
        <div className="mt-7 sm:mt-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-red-500 sm:text-sm sm:tracking-[0.3em]">
            Tournament Management
          </p>

          <h1 className="mt-3 text-3xl font-black sm:text-4xl md:text-5xl">
            Manage <span className="text-red-500">Participants</span>
          </h1>

          <div className="mt-3 rounded-lg border border-gray-800 bg-[#111] p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Tournament
            </p>

            <p className="mt-1 break-words text-lg font-semibold sm:text-xl">
              {tournament.name}
            </p>

            <p className="mt-2 text-sm text-gray-400">
              Total Participants: {tournament.participants.length}
            </p>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mt-5 flex items-start justify-between gap-3 rounded-lg border border-red-900/50 bg-red-950/30 p-3 text-sm text-red-400">
            <p className="break-words">{error}</p>

            <button
              type="button"
              onClick={() => setError("")}
              className="shrink-0 font-bold hover:text-white"
              aria-label="Close error"
            >
              ✕
            </button>
          </div>
        )}

        {/* Add Participant Form */}
        <div className="mt-8 rounded-xl border border-red-900/40 bg-[#111] p-4 sm:p-6">
          <h2 className="text-lg font-bold sm:text-xl">
            Add New Player
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Enter the player's name to add them to this tournament.
          </p>

          <form
            onSubmit={handleAddPlayer}
            className="mt-5 flex flex-col gap-3 sm:flex-row"
          >
            <input
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="Enter player name"
              required
              className="w-full min-w-0 flex-1 rounded-lg border border-gray-700 bg-[#080808] px-4 py-3 text-sm text-white outline-none transition focus:border-red-500 sm:text-base"
            />

            <button
              type="submit"
              disabled={saving}
              className="w-full shrink-0 rounded-lg bg-red-600 px-6 py-3 text-sm font-bold transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:text-base"
            >
              {saving ? "Adding..." : "+ Add Player"}
            </button>
          </form>
        </div>

        {/* Participants List */}
        <div className="mt-9 sm:mt-10">
          <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-xl font-bold sm:text-2xl">
              Participants
            </h2>

            <span className="w-fit rounded-full border border-gray-700 px-3 py-1 text-xs font-semibold text-gray-400">
              {tournament.participants.length} Players
            </span>
          </div>

          {tournament.participants.length === 0 ? (
            <div className="rounded-xl border border-gray-800 bg-[#111] p-8 text-center">
              <p className="text-gray-400">
                No participants added yet.
              </p>

              <p className="mt-2 text-sm text-gray-600">
                Add players using the form above.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {tournament.participants.map((participant, index) => (
                <div
                  key={participant._id}
                  className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-gray-800 bg-[#151515] p-3 transition hover:border-red-900/60 sm:p-4"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-950 text-sm font-bold text-red-400">
                      {index + 1}
                    </span>

                    <span className="break-words text-sm font-semibold sm:text-base">
                      {participant.playerName}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handleRemovePlayer(participant._id)
                    }
                    className="shrink-0 rounded-lg bg-red-600 px-3 py-2 text-xs font-bold transition hover:bg-red-700 sm:px-4 sm:text-sm"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default ManageParticipants;
