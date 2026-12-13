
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
    <section className="bg-[#080808] px-6 py-20 text-white md:px-16">
      <div className="mx-auto max-w-7xl">

        <div className="mb-12 text-center">
          <p className="mb-3 font-bold uppercase tracking-[0.3em] text-red-500">
            Our Moments
          </p>

          <h2 className="text-3xl font-bold md:text-5xl">
            Gaming <span className="text-red-500">Highlights</span>
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-gray-400">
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
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {highlights.map((item) => (
              <div
                key={item._id}
                className="overflow-hidden rounded-xl border border-gray-800 bg-[#151515]"
              >
                {item.type === "video" ? (
                  <video
                    src={getMediaUrl(item.media)}
                    controls
                    preload="metadata"
                    className="h-64 w-full bg-black object-cover"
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
                    className="h-64 w-full object-cover"
                  />
                )}

                <div className="p-5">
                  <h3 className="text-xl font-bold">
                    {item.title}
                  </h3>

                  <p className="mt-2 text-sm text-gray-400">
                    {item.description}
                  </p>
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
