
import { useEffect, useState } from "react";
import { Link } from "react-router";
import API from "../features/auth/auth.api";

const TGL = () => {
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTournaments = async () => {
      try {
        const response = await API.get("/tournaments");
        setTournaments(response.data.tournaments || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load tournaments."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTournaments();
  }, []);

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

  const formatDate = (date) => {
    if (!date) return "Date not announced";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <section className="min-h-screen overflow-hidden bg-[#080808] px-4 py-16 text-white sm:px-6 sm:py-20 md:px-16 md:py-24">
      <div className="mx-auto max-w-7xl">

        {/* PAGE HEADING */}
        <div className="mb-12 text-center sm:mb-14">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-red-500 sm:text-sm sm:tracking-[0.3em]">
            Total Gaming League
          </p>

          <h1 className="text-3xl font-black sm:text-4xl md:text-6xl">
            TGL <span className="text-red-500">Tournaments</span>
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-gray-400 sm:mt-5 sm:text-base">
            Explore our tournaments, follow player rankings,
            watch competitive matches and discover our champions.
          </p>
        </div>

        {/* LOADING */}
        {loading && (
          <p className="py-16 text-center text-gray-400">
            Loading tournaments...
          </p>
        )}

        {/* ERROR */}
        {error && (
          <p className="rounded-lg border border-red-500/30 bg-red-500/10 p-5 text-center text-red-400">
            {error}
          </p>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && tournaments.length === 0 && (
          <div className="rounded-xl border border-gray-800 bg-[#101010] px-5 py-12 text-center sm:p-12">
            <h2 className="text-xl font-bold sm:text-2xl">
              No Tournaments Yet
            </h2>

            <p className="mt-3 text-sm text-gray-400 sm:text-base">
              New TGL tournaments will appear here.
            </p>
          </div>
        )}

        {/* TOURNAMENT CARDS */}
        {!loading && !error && tournaments.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-8 lg:grid-cols-3">
            {tournaments.map((tournament) => (
              <article
                key={tournament._id}
                className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-red-900/30 bg-[#101010] transition duration-300 hover:-translate-y-1 hover:border-red-500 sm:hover:-translate-y-2"
              >
                {/* TOTAL GAMING BRANDING */}
                <div className="relative flex h-44 items-center justify-center overflow-hidden bg-gradient-to-br from-red-950 via-black to-[#300000] px-4 sm:h-52">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(220,38,38,0.18),transparent_65%)]" />

                  <div className="relative flex flex-col items-center justify-center text-center">
                    <span className="text-[10px] font-bold uppercase tracking-[0.5em] text-gray-400 sm:text-xs">
                      Welcome to
                    </span>

                    <h2 className="mt-3 text-3xl font-black leading-tight tracking-wide sm:text-4xl md:text-3xl lg:text-4xl">
                      TOTAL
                      <span className="block text-red-500">
                        GAMING
                      </span>
                    </h2>

                    <div className="mt-3 h-1 w-16 rounded-full bg-red-600 sm:w-20" />

                    <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.3em] text-gray-400">
                      Total Gaming League
                    </p>
                  </div>
                </div>

                {/* TOURNAMENT INFORMATION */}
                <div className="flex flex-1 flex-col p-5 sm:p-6">

                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`rounded-full border px-3 py-1 text-[10px] font-bold uppercase sm:text-xs ${getStatusStyle(
                        tournament.status
                      )}`}
                    >
                      {tournament.status}
                    </span>

                    <span className="text-xs text-gray-500">
                      {formatDate(tournament.startDate)}
                    </span>
                  </div>

                  <h3 className="break-words text-xl font-bold sm:text-2xl">
                    {tournament.name}
                  </h3>

                  <p className="mt-3 flex-1 break-words text-sm leading-7 text-gray-400">
                    {tournament.description ||
                      "Explore this Total Gaming League tournament."}
                  </p>

                  <div className="mt-4 border-t border-gray-800 pt-4">
                    <p className="text-sm text-gray-500">
                      Participants:{" "}
                      <span className="font-bold text-white">
                        {tournament.participants?.length || 0}
                      </span>
                    </p>
                  </div>

                  <Link
                    to={`/tgl/${tournament._id}`}
                    className="mt-5 block w-full rounded-lg bg-red-600 px-5 py-3 text-center text-sm font-bold transition hover:bg-red-700 sm:text-base"
                  >
                    View Tournament →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default TGL;
