
import { useEffect, useState } from "react";
import API from "../features/auth/auth.api";

const Stats = () => {
  const [tournaments, setTournaments] = useState([]);
  const [headToHead, setHeadToHead] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get("/tournaments");
        const tournamentList = response.data.tournaments || [];

        setTournaments(tournamentList);

        const pairRecords = {};

        tournamentList.forEach((tournament) => {
          (tournament.matches || []).forEach((match) => {
            if (!match.completed || !match.winner) return;

            const player1 = tournament.participants?.find(
              (player) =>
                player._id?.toString() === match.player1?.toString()
            );

            const player2 = tournament.participants?.find(
              (player) =>
                player._id?.toString() === match.player2?.toString()
            );

            if (!player1 || !player2) return;

            const name1 = player1.playerName.trim();
            const name2 = player2.playerName.trim();

            if (!name1 || !name2) return;

            const key1 = name1.toLowerCase();
            const key2 = name2.toLowerCase();

            if (key1 === key2) return;

            const winnerId = match.winner.toString();
            const player1Won = winnerId === match.player1.toString();

            const firstKey = [key1, key2].sort().join("__");

            if (!pairRecords[firstKey]) {
              pairRecords[firstKey] = {
                player1: name1,
                player2: name2,
                player1Key: key1,
                player2Key: key2,
                matches: 0,
                player1Wins: 0,
                player2Wins: 0,
              };
            }

            const record = pairRecords[firstKey];
            record.matches += 1;

            if (player1Won) {
              if (key1 === record.player1Key) {
                record.player1Wins += 1;
              } else {
                record.player2Wins += 1;
              }
            } else {
              if (key2 === record.player1Key) {
                record.player1Wins += 1;
              } else {
                record.player2Wins += 1;
              }
            }
          });
        });

        const rows = [];

        Object.values(pairRecords).forEach((record) => {
          const firstWins = record.player1Wins;
          const secondWins = record.player2Wins;

          rows.push({
            player: record.player1,
            opponent: record.player2,
            matches: record.matches,
            wins: firstWins,
            losses: secondWins,
            winPercentage: (
              (firstWins / record.matches) * 100
            ).toFixed(1),
          });

          rows.push({
            player: record.player2,
            opponent: record.player1,
            matches: record.matches,
            wins: secondWins,
            losses: firstWins,
            winPercentage: (
              (secondWins / record.matches) * 100
            ).toFixed(1),
          });
        });

        rows.sort(
          (a, b) =>
            a.player.localeCompare(b.player) ||
            a.opponent.localeCompare(b.opponent)
        );

        setHeadToHead(rows);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load overall statistics."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const totalMatches = tournaments.reduce(
    (total, tournament) =>
      total +
      (tournament.matches || []).filter(
        (match) => match.completed && match.winner
      ).length,
    0
  );

  const totalPlayers = new Set(
    tournaments.flatMap((tournament) =>
      (tournament.participants || []).map(
        (player) => player.playerName.trim().toLowerCase()
      )
    )
  ).size;

  const summaryCards = [
    {
      label: "Total Tournaments",
      value: tournaments.length,
      icon: "🏆",
    },
    {
      label: "Completed Matches",
      value: totalMatches,
      icon: "⚔️",
    },
    {
      label: "Unique Players",
      value: totalPlayers,
      icon: "👥",
    },
  ];

  return (
    <section className="min-h-screen overflow-hidden bg-[#080808] px-4 py-20 text-white sm:px-6 md:px-10 md:py-24 lg:px-16">
      <div className="mx-auto max-w-7xl">

        {/* Page Heading */}
        <div className="mb-10 text-center sm:mb-14">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-red-500 sm:text-sm sm:tracking-[0.3em]">
            Player Performance
          </p>

          <h1 className="text-4xl font-black sm:text-5xl md:text-6xl">
            Overall <span className="text-red-500">Stats</span>
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-gray-400 sm:mt-5 sm:text-base">
            Explore player head-to-head records and performance
            across all Total Gaming League tournaments.
          </p>
        </div>

        {loading ? (
          <div className="py-20 text-center">
            <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-gray-700 border-t-red-500" />
            <p className="text-sm text-gray-400">
              Loading overall statistics...
            </p>
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-900/40 bg-[#101010] p-6 text-center sm:p-8">
            <p className="text-sm text-red-400">{error}</p>
          </div>
        ) : (
          <>
            {/* Overall Summary */}
            <div className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:mb-12 lg:grid-cols-3">
              {summaryCards.map((card) => (
                <div
                  key={card.label}
                  className="rounded-xl border border-gray-800 bg-[#101010] p-5 transition duration-300 hover:border-red-900/60 sm:p-6"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-400 sm:text-base">
                      {card.label}
                    </p>
                    <span className="text-2xl">{card.icon}</span>
                  </div>

                  <h2 className="mt-3 text-3xl font-black text-red-500 sm:text-4xl">
                    {card.value}
                  </h2>
                </div>
              ))}
            </div>

            {/* Head-to-Head Section */}
            <div className="rounded-xl border border-red-900/30 bg-[#101010] p-4 sm:p-6 md:p-8">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-xl font-bold sm:text-2xl">
                    Head-to-Head Records
                  </h2>

                  <p className="mt-2 text-xs leading-6 text-gray-400 sm:text-sm">
                    Compare player performances across all TGL editions.
                  </p>
                </div>

                <span className="w-fit rounded-full border border-red-900/40 bg-red-950/30 px-3 py-1 text-xs font-semibold text-red-400">
                  {headToHead.length} Records
                </span>
              </div>

              {headToHead.length === 0 ? (
                <div className="mt-8 rounded-lg border border-gray-800 py-12 text-center">
                  <p className="text-3xl">📊</p>
                  <p className="mt-3 text-sm text-gray-400">
                    No completed matches available yet.
                  </p>
                </div>
              ) : (
                <>
                  <p className="mt-6 text-xs text-gray-500 sm:hidden">
                    Swipe horizontally to view all statistics →
                  </p>

                  <div className="mt-4 overflow-x-auto rounded-lg border border-gray-800">
                    <table className="w-full min-w-[680px] text-left">
                      <thead className="border-b border-gray-700 bg-[#181818] text-xs uppercase tracking-wider text-red-500 sm:text-sm">
                        <tr>
                          <th className="whitespace-nowrap px-4 py-4">Player</th>
                          <th className="whitespace-nowrap px-4 py-4">Opponent</th>
                          <th className="whitespace-nowrap px-4 py-4">Matches</th>
                          <th className="whitespace-nowrap px-4 py-4">Wins</th>
                          <th className="whitespace-nowrap px-4 py-4">Losses</th>
                          <th className="whitespace-nowrap px-4 py-4">Win %</th>
                        </tr>
                      </thead>

                      <tbody>
                        {headToHead.map((record, index) => (
                          <tr
                            key={`${record.player}-${record.opponent}-${index}`}
                            className="border-b border-gray-800 transition hover:bg-white/5"
                          >
                            <td className="whitespace-nowrap px-4 py-4 text-sm font-semibold">
                              {record.player}
                            </td>

                            <td className="whitespace-nowrap px-4 py-4 text-sm text-gray-400">
                              {record.opponent}
                            </td>

                            <td className="px-4 py-4 text-sm">
                              {record.matches}
                            </td>

                            <td className="px-4 py-4 text-sm font-bold text-green-400">
                              {record.wins}
                            </td>

                            <td className="px-4 py-4 text-sm font-bold text-red-400">
                              {record.losses}
                            </td>

                            <td className="px-4 py-4 text-sm font-bold text-yellow-400">
                              {record.winPercentage}%
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              <p className="mt-5 text-xs leading-6 text-gray-500">
                Win percentage = wins divided by matches played.
                Each player's record is displayed separately.
                These percentages represent historical performance,
                not predicted match outcomes.
              </p>
            </div>
          </>
        )}
      </div>
    </section>
  );
};

export default Stats;
