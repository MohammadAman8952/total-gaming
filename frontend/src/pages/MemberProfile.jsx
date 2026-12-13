
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router";
import API from "../features/auth/auth.api";

const BACKEND_URL = import.meta.env.VITE_API_URL
  ? import.meta.env.VITE_API_URL.replace(/\/api$/, "")
  : "http://localhost:5000";

const MemberProfile = () => {
  const { id } = useParams();

  const [player, setPlayer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchMember = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get(`/members/${id}`);
        setPlayer(response.data.member);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load player profile."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchMember();
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080808] px-4 text-white">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-gray-700 border-t-red-500" />
          <p className="text-sm text-gray-400 sm:text-base">
            Loading player profile...
          </p>
        </div>
      </div>
    );
  }

  if (error || !player) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080808] px-5 text-white">
        <div className="max-w-md text-center">
          <h1 className="text-2xl font-black sm:text-3xl">
            Player Not Found
          </h1>

          <p className="mt-3 text-sm leading-6 text-gray-400 sm:text-base">
            {error || "This player profile does not exist."}
          </p>

          <Link
            to="/members"
            className="mt-6 inline-flex rounded-lg bg-red-600 px-6 py-3 text-sm font-semibold transition hover:bg-red-700"
          >
            ← Back to Members
          </Link>
        </div>
      </div>
    );
  }

  const imageUrl = player.image
    ? `${BACKEND_URL}${player.image}`
    : "/images/player-placeholder.png";

  return (
    <section className="min-h-screen overflow-hidden bg-[#080808] px-4 py-16 text-white sm:px-6 sm:py-20 lg:px-16 lg:py-24">
      <div className="mx-auto max-w-6xl">

        {/* Back Button */}
        <Link
          to="/members"
          className="inline-flex items-center gap-2 text-sm font-semibold text-red-500 transition hover:text-red-400 sm:text-base"
        >
          ← Back to Members
        </Link>

        {/* Profile */}
        <div className="mt-8 grid items-center gap-8 sm:mt-10 sm:gap-10 md:grid-cols-2 lg:gap-14">

          {/* Player Image */}
          <div className="relative mx-auto w-full max-w-md md:max-w-none">
            <div className="absolute -inset-3 rounded-2xl bg-red-600/20 blur-2xl" />

            <img
              src={imageUrl}
              alt={player.name}
              loading="lazy"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = "/images/player-placeholder.png";
              }}
              className="relative h-[320px] w-full rounded-2xl border border-red-900/50 bg-[#151515] object-cover shadow-2xl sm:h-[420px] md:h-[450px] lg:h-[500px]"
            />
          </div>

          {/* Player Details */}
          <div className="min-w-0 text-center md:text-left">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-red-500 sm:text-sm sm:tracking-[0.3em]">
              Total Gaming Member
            </p>

            <h1 className="mt-3 break-words text-3xl font-black sm:text-4xl lg:text-5xl">
              {player.name}
            </h1>

            <h2 className="mt-3 break-words text-lg font-semibold text-red-500 sm:text-xl">
              {player.ign}
            </h2>

            {/* Role */}
            <div className="mt-7 rounded-xl border border-gray-800 bg-[#101010] p-4 sm:mt-8 sm:p-5">
              <p className="text-sm text-gray-300">
                <span className="font-bold text-white">Role:</span>{" "}
                {player.role || "Player"}
              </p>
            </div>

            {/* Bio */}
            <div className="mt-6">
              <h3 className="text-lg font-bold">
                About <span className="text-red-500">Player</span>
              </h3>

              <p className="mt-3 break-words text-sm leading-7 text-gray-400 sm:text-base sm:leading-8">
                {player.bio || "A proud member of Total Gaming."}
              </p>
            </div>

            {/* Social Links */}
            {(player.socialLinks?.instagram ||
              player.socialLinks?.youtube ||
              player.socialLinks?.facebook) && (
              <div className="mt-7">
                <h3 className="mb-4 text-lg font-bold">
                  Connect <span className="text-red-500">With Player</span>
                </h3>

                <div className="flex flex-wrap justify-center gap-3 md:justify-start">
                  {player.socialLinks?.instagram && (
                    <a
                      href={player.socialLinks.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg bg-pink-600 px-4 py-3 text-sm font-semibold transition hover:bg-pink-700 sm:px-5"
                    >
                      Instagram
                    </a>
                  )}

                  {player.socialLinks?.youtube && (
                    <a
                      href={player.socialLinks.youtube}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg bg-red-600 px-4 py-3 text-sm font-semibold transition hover:bg-red-700 sm:px-5"
                    >
                      YouTube
                    </a>
                  )}

                  {player.socialLinks?.facebook && (
                    <a
                      href={player.socialLinks.facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold transition hover:bg-blue-700 sm:px-5"
                    >
                      Facebook
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default MemberProfile;
