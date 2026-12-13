
import { useEffect, useState } from "react";
import API from "../features/auth/auth.api";

const BACKEND_URL = import.meta.env.VITE_API_URL
  ? import.meta.env.VITE_API_URL.replace(/\/api$/, "")
  : "http://localhost:5000";

const HighlightsSection = () => {
  const [highlights, setHighlights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchHighlights = async () => {
      try {
        const response = await API.get("/highlights");
        setHighlights(response.data.highlights || []);
      } catch (err) {
        setError("Unable to load highlights right now.");
      } finally {
        setLoading(false);
      }
    };

    fetchHighlights();
  }, []);

  return (
    <section className="overflow-hidden bg-[#080808] px-4 py-16 text-white sm:px-6 sm:py-20 lg:px-16">
      <div className="mx-auto max-w-7xl">

        {/* Section Heading */}
        <div className="mb-10 text-center sm:mb-12">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.3em] text-red-500 sm:text-sm">
            Our Moments
          </p>

          <h2 className="text-3xl font-black sm:text-4xl md:text-5xl">
            Gaming <span className="text-red-500">Highlights</span>
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-gray-400 sm:text-base">
            Explore memorable moments, gameplay and achievements from Total Gaming.
          </p>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="mb-4 h-10 w-10 animate-spin rounded-full border-4 border-gray-700 border-t-red-500" />
            <p className="text-sm text-gray-400">
              Loading highlights...
            </p>
          </div>

        ) : error ? (
          <p className="rounded-lg border border-red-900/40 bg-red-950/20 px-4 py-8 text-center text-sm text-red-400">
            {error}
          </p>

        ) : highlights.length === 0 ? (
          <div className="rounded-xl border border-gray-800 bg-[#101010] px-4 py-12 text-center">
            <p className="text-base font-semibold text-gray-300">
              No highlights available yet.
            </p>
            <p className="mt-2 text-sm text-gray-500">
              Check back soon for more Total Gaming moments!
            </p>
          </div>

        ) : (

          /* Highlights Grid */
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-7 lg:grid-cols-3 lg:gap-8">
            {highlights.map((item) => (
              <article
                key={item._id}
                className="group min-w-0 overflow-hidden rounded-xl border border-gray-800 bg-[#151515] transition duration-300 hover:-translate-y-1 hover:border-red-900/70 hover:shadow-xl hover:shadow-red-950/10"
              >
                {/* Media */}
                <div className="overflow-hidden bg-black">
                  {item.type === "video" ? (
                    <video
                      src={`${BACKEND_URL}${item.media}`}
                      controls
                      preload="metadata"
                      playsInline
                      className="aspect-video w-full bg-black object-contain"
                    />
                  ) : (
                    <img
                      src={`${BACKEND_URL}${item.media}`}
                      alt={item.title}
                      loading="lazy"
                      className="aspect-video w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  )}
                </div>

                {/* Content */}
                <div className="p-4 sm:p-5">
                  <h3 className="break-words text-lg font-bold leading-snug sm:text-xl">
                    {item.title}
                  </h3>

                  {item.description && (
                    <p className="mt-2 break-words text-sm leading-6 text-gray-400">
                      {item.description}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

      </div>
    </section>
  );
};

export default HighlightsSection;
