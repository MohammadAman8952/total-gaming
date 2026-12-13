
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";

import API from "../features/auth/auth.api";
import { useAuth } from "../features/auth/auth.context";

const AdminDashboard = () => {
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  const fetchTournaments = async () => {
    try {
      setError("");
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

  useEffect(() => {
    fetchTournaments();
  }, []);

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this tournament?"
    );

    if (!confirmed) return;

    try {
      await API.delete(`/tournaments/${id}`);
      await fetchTournaments();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to delete tournament."
      );
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/admin/login", { replace: true });
    } catch (err) {
      setError("Logout failed. Please try again.");
    }
  };

  const dashboardCards = [
    {
      title: "Manage Highlights",
      description: "Upload, edit and delete homepage photos and videos.",
      link: "/admin/highlights",
      action: "Manage Highlights",
      icon: "🎬",
    },
    {
      title: "Manage Members",
      description: "Add players, upload photos and manage team profiles.",
      link: "/admin/members",
      action: "Manage Team",
      icon: "👥",
    },
    {
      title: "TGL Tournaments",
      description: "Create and manage your tournaments.",
      link: "/admin/tournaments/create",
      action: "Create Tournament",
      icon: "🏆",
    },
    {
      title: "Overall Statistics",
      description: "View overall tournament statistics.",
      link: "/stats",
      action: "View Statistics",
      icon: "📊",
    },
  ];

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case "live":
        return "border-green-900/50 bg-green-500/10 text-green-400";
      case "completed":
        return "border-blue-900/50 bg-blue-500/10 text-blue-400";
      default:
        return "border-yellow-900/50 bg-yellow-500/10 text-yellow-400";
    }
  };

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#080808] px-4 py-6 text-white sm:px-6 sm:py-10 lg:px-10 lg:py-12">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}
        <header className="flex flex-col gap-5 rounded-2xl border border-gray-800 bg-[#111111] p-5 sm:p-7 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-red-500 sm:text-sm">
              Total Gaming
            </p>

            <h1 className="mt-2 text-2xl font-black sm:text-3xl md:text-4xl">
              Admin Dashboard
            </h1>

            <p className="mt-2 break-all text-sm text-gray-400">
              Welcome, {admin?.email || "Admin"}
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="w-full rounded-lg bg-red-600 px-6 py-3.5 text-sm font-bold transition hover:bg-red-700 active:scale-[0.98] md:w-auto"
          >
            Logout
          </button>
        </header>

        {/* ERROR */}
        {error && (
          <div
            role="alert"
            className="mt-6 rounded-lg border border-red-900/40 bg-red-950/30 p-4 text-sm leading-6 text-red-400"
          >
            {error}
          </div>
        )}

        {/* DASHBOARD CARDS */}
        <section className="mt-8">
          <h2 className="mb-5 text-xl font-black sm:text-2xl">
            Dashboard Management
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
            {dashboardCards.map((card) => (
              <Link
                key={card.title}
                to={card.link}
                className="group flex min-h-[190px] flex-col rounded-xl border border-gray-800 bg-[#151515] p-5 transition duration-300 hover:-translate-y-1 hover:border-red-600 hover:bg-[#1a1a1a] sm:p-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-base font-bold sm:text-lg">
                    {card.title}
                  </h3>

                  <span className="shrink-0 text-2xl" aria-hidden="true">
                    {card.icon}
                  </span>
                </div>

                <p className="mt-3 text-sm leading-6 text-gray-400">
                  {card.description}
                </p>

                <span className="mt-auto pt-5 text-sm font-bold text-red-500 transition group-hover:text-red-400">
                  {card.action} →
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* TOURNAMENT MANAGEMENT */}
        <section className="mt-12 sm:mt-14">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-black sm:text-2xl">
                Manage TGL Tournaments
              </h2>

              <p className="mt-2 text-sm text-gray-400">
                Total tournaments: {tournaments.length}
              </p>
            </div>

            <Link
              to="/admin/tournaments/create"
              className="w-full rounded-lg bg-red-600 px-5 py-3.5 text-center text-sm font-bold transition hover:bg-red-700 sm:w-fit"
            >
              + Create Tournament
            </Link>
          </div>

          {/* LOADING */}
          {loading ? (
            <div className="mt-8 rounded-xl border border-gray-800 bg-[#151515] p-8 text-center">
              <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-4 border-gray-700 border-t-red-500" />

              <p className="text-sm text-gray-400">
                Loading tournaments...
              </p>
            </div>
          ) : tournaments.length === 0 ? (
            /* EMPTY STATE */
            <div className="mt-6 rounded-xl border border-gray-800 bg-[#151515] px-5 py-10 text-center sm:p-10">
              <p className="text-4xl">🏆</p>

              <h3 className="mt-4 text-lg font-bold">
                No tournaments yet
              </h3>

              <p className="mt-2 text-sm text-gray-400">
                Create your first TGL tournament to get started.
              </p>

              <Link
                to="/admin/tournaments/create"
                className="mt-5 inline-block rounded-lg bg-red-600 px-5 py-3 text-sm font-bold transition hover:bg-red-700"
              >
                Create Tournament →
              </Link>
            </div>
          ) : (
            /* TOURNAMENT LIST */
            <div className="mt-6 grid grid-cols-1 gap-5">
              {tournaments.map((tournament) => (
                <article
                  key={tournament._id}
                  className="rounded-xl border border-gray-800 bg-[#151515] p-4 transition hover:border-gray-700 sm:p-6"
                >
                  {/* DETAILS */}
                  <div className="flex flex-col gap-4">
                    <div className="min-w-0">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <h3 className="break-words text-lg font-bold sm:text-xl">
                          {tournament.name}
                        </h3>

                        <span
                          className={`w-fit rounded-full border px-3 py-1 text-xs font-bold capitalize ${getStatusStyle(
                            tournament.status
                          )}`}
                        >
                          {tournament.status || "Upcoming"}
                        </span>
                      </div>

                      <p className="mt-3 break-words text-sm leading-6 text-gray-400">
                        {tournament.description ||
                          "No description provided."}
                      </p>

                      {/* COUNTS */}
                      <div className="mt-4 flex flex-wrap gap-2 text-xs sm:gap-3 sm:text-sm">
                        <span className="rounded-lg bg-[#222222] px-3 py-2 text-gray-300">
                          Players: {tournament.participants?.length || 0}
                        </span>

                        <span className="rounded-lg bg-[#222222] px-3 py-2 text-gray-300">
                          Matches: {tournament.matches?.length || 0}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* ACTIONS */}
                  <div className="mt-6 grid grid-cols-1 gap-3 border-t border-gray-800 pt-5 sm:grid-cols-2 lg:grid-cols-4">
                    <Link
                      to={`/admin/tournaments/${tournament._id}/edit`}
                      className="rounded-lg bg-gray-700 px-4 py-3.5 text-center text-sm font-semibold transition hover:bg-gray-600"
                    >
                      Edit Tournament
                    </Link>

                    <Link
                      to={`/admin/tournaments/${tournament._id}/participants`}
                      className="rounded-lg bg-gray-700 px-4 py-3.5 text-center text-sm font-semibold transition hover:bg-gray-600"
                    >
                      Manage Participants
                    </Link>

                    <Link
                      to={`/admin/tournaments/${tournament._id}/matches`}
                      className="rounded-lg bg-blue-600 px-4 py-3.5 text-center text-sm font-semibold transition hover:bg-blue-700"
                    >
                      Manage Matches
                    </Link>

                    <button
                      onClick={() => handleDelete(tournament._id)}
                      className="rounded-lg bg-red-600 px-4 py-3.5 text-sm font-semibold transition hover:bg-red-700"
                    >
                      Delete Tournament
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* BACK TO WEBSITE */}
        <footer className="mt-12 border-t border-gray-800 pt-6">
          <Link
            to="/"
            className="inline-block py-2 text-sm text-gray-400 transition hover:text-white"
          >
            ← Back to Website
          </Link>
        </footer>
      </div>
    </main>
  );
};

export default AdminDashboard;
