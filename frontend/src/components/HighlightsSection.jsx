
import { useEffect, useState } from "react";
import API from "../features/auth/auth.api";

const BACKEND_URL = import.meta.env.VITE_API_URL
  ? import.meta.env.VITE_API_URL.replace(/\/api$/, "")
  : "http://localhost:5000";

const getMediaUrl = (media) => {
  if (!media) return "";

  if (media.startsWith("http://") || media.startsWith("https://")) {
    return media;
  }

  return `${BACKEND_URL}${media}`;
};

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
    <section className="bg-[#080808] px-4 py-14 text-white sm:px-6 sm:py-16 md:py-20 lg:px-16">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 text-center sm:mb-12">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.3em] text-red-500 sm:text-sm">
            Our Moments
          </p>

          <h2 className="text-3xl font-bold sm:text-4xl md:text-5xl">
            Gaming <span className="text-red-500">Highlights</span>
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-sm text-gray-400 sm:text-base">
            Explore memorable moments, gameplay and achievements from Total Gaming.
          </p>
        </div>

        {loading ? (
          <p className="text-center text-gray-400">
            Loading highlights...
          </p>
        ) : error ? (
          <p className="text-center text-red-400">{error}</p>
        ) : highlights.length === 0 ? (
          <p className="text-center text-gray-400">
            No highlights available yet. Check back soon!
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-8 lg:grid-cols-3">
            {highlights.map((item) => (
              <div
                key={item._id}
                className="min-w-0 overflow-hidden rounded-xl border border-gray-800 bg-[#151515]"
              >
                <div className="flex h-60 w-full items-center justify-center overflow-hidden bg-black sm:h-64 md:h-72 lg:h-64 xl:h-72">
                  {item.type === "video" ? (
                    <video
                      src={getMediaUrl(item.media)}
                      controls
                      playsInline
                      preload="metadata"
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <img
                      src={getMediaUrl(item.media)}
                      alt={item.title}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = "/images/player-placeholder.png";
                      }}
                      className="h-full w-full object-contain"
                    />
                  )}
                </div>

                <div className="p-4 sm:p-5">
                  <h3 className="break-words text-lg font-bold sm:text-xl">
                    {item.title}
                  </h3>

                  {item.description && (
                    <p className="mt-2 break-words text-sm text-gray-400">
                      {item.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default HighlightsSection;
