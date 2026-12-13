
import { useEffect, useState } from "react";
import { Link } from "react-router";
import API from "../features/auth/auth.api";

const BACKEND_URL = import.meta.env.VITE_API_URL
  ? import.meta.env.VITE_API_URL.replace(/\/api$/, "")
  : "http://localhost:5000";

const getImageUrl = (image) => {
  if (!image) return "/images/player-placeholder.png";

  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  return `${BACKEND_URL}${image}`;
};

const Members = () => {
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchMembers = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get("/members");
        setPlayers(response.data.members || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load team members."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchMembers();
  }, []);

  return (
    <section className="min-h-screen overflow-hidden bg-[#080808] px-4 py-20 text-white sm:px-6 sm:py-24 lg:px-16">
      <div className="mx-auto max-w-7xl">

        <div className="mb-10 text-center sm:mb-14">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-red-500 sm:text-sm sm:tracking-[0.3em]">
            The People Behind Total Gaming
          </p>

          <h1 className="text-3xl font-black sm:text-4xl md:text-6xl">
            Meet Our <span className="text-red-500">Team</span>
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-gray-400 sm:mt-5 sm:text-base">
            Meet the players of Total Gaming, united by passion,
            teamwork and competitive spirit.
          </p>
        </div>

        {loading && (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="mb-4 h-10 w-10 animate-spin rounded-full border-4 border-gray-700 border-t-red-500" />
            <p className="text-sm text-gray-400">
              Loading team members...
            </p>
          </div>
        )}

        {!loading && error && (
          <div className="rounded-xl border border-red-900/30 bg-[#101010] p-6 text-center sm:p-8">
            <p className="text-sm text-red-400 sm:text-base">
              {error}
            </p>
          </div>
        )}

        {!loading && !error && (
          <>
            {players.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-7 lg:grid-cols-3 xl:grid-cols-4">
                {players.map((player) => (
                  <article
                    key={player._id}
                    className="group min-w-0 overflow-hidden rounded-xl border border-red-900/30 bg-[#101010] transition duration-300 hover:-translate-y-2 hover:border-red-500 hover:shadow-xl hover:shadow-red-950/20"
                  >
                    <div className="overflow-hidden bg-[#151515]">
                      <img
                        src={getImageUrl(player.image)}
                        alt={player.name}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.src =
                            "/images/player-placeholder.png";
                        }}
                        className="h-72 w-full object-cover transition duration-500 group-hover:scale-105 sm:h-80"
                      />
                    </div>

                    <div className="p-5 text-center">
                      <h2 className="break-words text-xl font-bold">
                        {player.name}
                      </h2>

                      <p className="mt-2 break-words text-sm font-semibold text-red-500">
                        {player.ign}
                      </p>

                      {player.role && (
                        <p className="mt-2 text-xs text-gray-500">
                          {player.role}
                        </p>
                      )}

                      <Link
                        to={`/members/${player._id}`}
                        className="mt-5 inline-flex w-full items-center justify-center rounded-lg bg-red-600 px-5 py-3 text-sm font-bold transition hover:bg-red-700 sm:w-auto"
                      >
                        Know More →
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-gray-800 bg-[#101010] px-5 py-12 text-center">
                <h2 className="text-xl font-bold sm:text-2xl">
                  No Members Added Yet
                </h2>

                <p className="mt-3 text-sm text-gray-400 sm:text-base">
                  Team members will appear here once they are added.
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};

export default Members;
