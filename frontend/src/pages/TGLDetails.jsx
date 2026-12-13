
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router";
import API from "../features/auth/auth.api";

const TGLDetails = () => {
  const { id } = useParams();

  const [tournament, setTournament] = useState(null);
  const [standings, setStandings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTournament = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get(`/tournaments/${id}`);

        setTournament(response.data.tournament);
        setStandings(response.data.standings || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Failed to load tournament."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTournament();
  }, [id]);

  const getPlayerName = (playerId) => {
    const player = tournament?.participants?.find(
      (participant) =>
        participant._id?.toString() === playerId?.toString()
    );

    return player?.playerName || "Unknown Player";
  };

  const formatDate = (date) => {
    if (!date) return "Not announced";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "Live":
        return "bg-green-500/10 text-green-400 border-green-500/30";
      case "Completed":
        return "bg-gray-500/10 text-gray-400 border-gray-500/30";
      case "Upcoming":
        return "bg-yellow-500/10 text-yellow-400 border-yellow-500/30";
      default:
        return "bg-gray-500/10 text-gray-400 border-gray-500/30";
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080808] px-5 text-center text-white">
        Loading tournament...
      </div>
    );
  }

  if (error || !tournament) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080808] px-5 text-white">
        <div className="text-center">
          <h1 className="text-2xl font-bold sm:text-3xl">
            {error ? "Unable to Load Tournament" : "Tournament Not Found"}
          </h1>

          <p className="mt-3 text-sm text-gray-400">{error}</p>

          <Link
            to="/tgl"
            className="mt-6 inline-block rounded-lg bg-red-600 px-6 py-3 font-bold hover:bg-red-700"
          >
            Back to Tournaments
          </Link>
        </div>
      </div>
    );
  }

  const rankingMatches =
    tournament.matches?.filter(
      (match) => match.stage === "ranking"
    ) || [];

  const bracketMatches =
    tournament.matches?.filter(
      (match) => match.stage !== "ranking"
    ) || [];

  const stages = [
    { key: "qualifier1", title: "Qualifier 1" },
    { key: "qualifier2", title: "Qualifier 2" },
    { key: "lower", title: "Lower Match" },
    { key: "final", title: "Grand Final" },
  ];

  return (
    <section className="min-h-screen overflow-hidden bg-[#080808] px-4 py-14 text-white sm:px-6 sm:py-20 md:px-16">
      <div className="mx-auto max-w-7xl">

        {/* BACK BUTTON */}
        <Link
          to="/tgl"
          className="inline-block text-sm font-semibold text-red-500 transition hover:text-red-400 sm:text-base"
        >
          ← Back to Tournaments
        </Link>

        {/* TOURNAMENT BANNER */}
        <div className="relative mt-7 flex min-h-56 flex-col items-center justify-center overflow-hidden rounded-2xl border border-red-900/40 bg-gradient-to-br from-red-950 via-black to-[#300000] px-5 py-10 text-center sm:min-h-64 sm:py-12">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(220,38,38,0.15),transparent_65%)]" />

          <div className="relative">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-red-500 sm:mb-4 sm:text-sm sm:tracking-[0.3em]">
              Total Gaming League
            </p>

            <h1 className="break-words text-3xl font-black leading-tight sm:text-4xl md:text-6xl">
              {tournament.name}
            </h1>

            <span
              className={`mt-5 inline-block rounded-full border px-5 py-2 text-xs font-bold sm:mt-6 sm:text-sm ${getStatusStyle(
                tournament.status
              )}`}
            >
              {tournament.status}
            </span>
          </div>
        </div>

        {/* TOURNAMENT INFORMATION */}
        <section className="mt-12 sm:mt-16">
          <h2 className="text-2xl font-black sm:text-3xl">
            Tournament <span className="text-red-500">Overview</span>
          </h2>

          <p className="mt-4 max-w-3xl text-sm leading-7 text-gray-400 sm:text-base">
            {tournament.description ||
              "Welcome to this Total Gaming League tournament."}
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
            {[
              {
                label: "Start Date",
                value: formatDate(tournament.startDate),
              },
              {
                label: "End Date",
                value: formatDate(tournament.endDate),
              },
              {
                label: "Participants",
                value: tournament.participants?.length || 0,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-gray-800 bg-[#101010] p-5 sm:p-6"
              >
                <p className="text-sm text-gray-500">{item.label}</p>

                <p className="mt-2 break-words text-lg font-bold sm:text-xl">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* PARTICIPANTS */}
        <section className="mt-14 sm:mt-16">
          <h2 className="text-2xl font-black sm:text-3xl">
            Tournament <span className="text-red-500">Participants</span>
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {tournament.participants?.map((player, index) => (
              <div
                key={player._id}
                className="rounded-xl border border-gray-800 bg-[#101010] p-5 transition hover:border-red-700"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Player {index + 1}
                </p>

                <h3 className="mt-2 break-words text-lg font-bold sm:text-xl">
                  {player.playerName}
                </h3>
              </div>
            ))}

            {(!tournament.participants ||
              tournament.participants.length === 0) && (
              <p className="text-sm text-gray-400">
                No participants have been added yet.
              </p>
            )}
          </div>
        </section>

        {/* LEADERBOARD */}
        <section className="mt-14 sm:mt-16">
          <h2 className="text-2xl font-black sm:text-3xl">
            Player <span className="text-red-500">Leaderboard</span>
          </h2>

          <p className="mt-2 text-xs text-gray-500 sm:hidden">
            Swipe horizontally to view all statistics →
          </p>

          <div className="mt-5 overflow-x-auto rounded-xl border border-gray-800 bg-[#101010]">
            <table className="w-full min-w-[700px] text-left text-sm sm:text-base">
              <thead className="bg-[#202020] text-red-400">
                <tr>
                  <th className="whitespace-nowrap p-3 sm:p-4">Rank</th>
                  <th className="whitespace-nowrap p-3 sm:p-4">Player</th>
                  <th className="p-3 sm:p-4">MP</th>
                  <th className="p-3 sm:p-4">Wins</th>
                  <th className="p-3 sm:p-4">Losses</th>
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
                    <td className="whitespace-nowrap p-3 font-bold text-yellow-400 sm:p-4">
                      #{player.rank}
                    </td>

                    <td className="max-w-48 truncate p-3 font-semibold sm:p-4">
                      {player.playerName}
                    </td>

                    <td className="p-3 sm:p-4">{player.matchesPlayed}</td>
                    <td className="p-3 text-green-400 sm:p-4">{player.wins}</td>
                    <td className="p-3 text-red-400 sm:p-4">{player.losses}</td>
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
                      No ranking results available yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <p className="mt-3 text-xs leading-6 text-gray-500 sm:text-sm">
            Rankings are calculated using wins first and Round Difference as the tie-breaker.
          </p>
        </section>

        {/* FINAL BRACKET */}
        <section className="mt-14 sm:mt-16">
          <h2 className="text-2xl font-black sm:text-3xl">
            TGL <span className="text-red-500">Final Bracket</span>
          </h2>

          {bracketMatches.length === 0 ? (
            <div className="mt-6 rounded-xl border border-gray-800 bg-[#101010] p-6 text-center sm:p-8">
              <p className="text-sm text-gray-400 sm:text-base">
                The final bracket has not been generated yet.
              </p>
            </div>
          ) : (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 sm:gap-5">
              {stages.map((stage) => {
                const match = bracketMatches.find(
                  (item) => item.stage === stage.key
                );

                return (
                  <div
                    key={stage.key}
                    className="min-w-0 rounded-xl border border-gray-800 bg-[#101010] p-5 sm:p-6"
                  >
                    <h3 className="mb-5 text-lg font-bold text-red-500 sm:text-xl">
                      {stage.title}
                    </h3>

                    {!match ? (
                      <p className="text-sm leading-6 text-gray-500">
                        Waiting for previous match results...
                      </p>
                    ) : (
                      <>
                        <div className="flex items-center justify-between gap-3">
                          <span className="min-w-0 break-words text-sm font-semibold sm:text-base">
                            {getPlayerName(match.player1)}
                          </span>

                          <span className="shrink-0 text-xl font-bold">
                            {match.completed
                              ? match.player1Rounds
                              : "-"}
                          </span>
                        </div>

                        <div className="my-4 border-t border-gray-800" />

                        <div className="flex items-center justify-between gap-3">
                          <span className="min-w-0 break-words text-sm font-semibold sm:text-base">
                            {getPlayerName(match.player2)}
                          </span>

                          <span className="shrink-0 text-xl font-bold">
                            {match.completed
                              ? match.player2Rounds
                              : "-"}
                          </span>
                        </div>

                        {match.completed ? (
                          <p className="mt-5 break-words text-sm font-bold text-green-400 sm:text-base">
                            Winner: {getPlayerName(match.winner)}
                          </p>
                        ) : (
                          <p className="mt-5 text-xs text-yellow-400 sm:text-sm">
                            Match result pending
                          </p>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* CHAMPION */}
        <section className="mt-14 sm:mt-16">
          <div className="rounded-2xl border border-yellow-500/40 bg-gradient-to-br from-yellow-500/10 to-transparent px-5 py-10 text-center sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-yellow-400 sm:text-sm sm:tracking-[0.3em]">
              TGL Champion
            </p>

            {tournament.champion ? (
              <h2 className="mt-4 break-words text-3xl font-black sm:text-4xl md:text-5xl">
                {getPlayerName(tournament.champion)}
              </h2>
            ) : (
              <p className="mt-4 text-sm leading-6 text-gray-400 sm:text-base">
                Champion will be announced after the Grand Final.
              </p>
            )}
          </div>
        </section>

        {/* RANKING MATCH HISTORY */}
        <section className="mt-14 sm:mt-16">
          <h2 className="text-2xl font-black sm:text-3xl">
            Ranking <span className="text-red-500">Match History</span>
          </h2>

          <div className="mt-6 space-y-3">
            {rankingMatches.map((match) => (
              <div
                key={match._id}
                className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-xl border border-gray-800 bg-[#101010] p-4 text-center sm:gap-4 sm:p-5"
              >
                <span className="min-w-0 break-words text-xs font-semibold sm:text-base">
                  {getPlayerName(match.player1)}
                </span>

                <span className="whitespace-nowrap text-base font-black text-yellow-400 sm:text-xl">
                  {match.player1Rounds} - {match.player2Rounds}
                </span>

                <span className="min-w-0 break-words text-xs font-semibold sm:text-base">
                  {getPlayerName(match.player2)}
                </span>
              </div>
            ))}

            {rankingMatches.length === 0 && (
              <p className="text-sm text-gray-400">
                No ranking matches recorded yet.
              </p>
            )}
          </div>
        </section>

      </div>
    </section>
  );
};

export default TGLDetails;
