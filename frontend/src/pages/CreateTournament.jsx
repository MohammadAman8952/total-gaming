
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import API from "../features/auth/auth.api";

const CreateTournament = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    startDate: "",
    endDate: "",
    status: "Upcoming",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      await API.post("/tournaments", {
        ...formData,
        endDate: formData.endDate || null,
      });

      alert("Tournament created successfully!");

      navigate("/admin/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to create tournament. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="min-h-screen bg-[#080808] px-4 py-8 text-white sm:px-6 sm:py-12 md:px-10 lg:px-16 lg:py-16">
      <div className="mx-auto max-w-3xl">

        {/* Back Button */}
        <Link
          to="/admin/dashboard"
          className="inline-flex items-center gap-2 text-sm font-semibold text-red-500 transition hover:text-red-400 sm:text-base"
        >
          <span>←</span>
          Back to Dashboard
        </Link>

        {/* Heading */}
        <div className="mt-7 sm:mt-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-red-500 sm:text-sm sm:tracking-[0.3em]">
            Tournament Management
          </p>

          <h1 className="mt-3 text-3xl font-black sm:text-4xl md:text-5xl">
            Create <span className="text-red-500">Tournament</span>
          </h1>

          <p className="mt-3 text-sm leading-6 text-gray-400 sm:text-base">
            Add a new Total Gaming League tournament.
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-5 rounded-xl border border-red-900/40 bg-[#101010] p-4 sm:mt-10 sm:space-y-6 sm:p-6 md:p-8"
        >

          {/* Tournament Name */}
          <div>
            <label className="mb-2 block text-sm font-semibold sm:text-base">
              Tournament Name
            </label>

            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Example: TGL Season 1"
              required
              className="w-full min-w-0 rounded-lg border border-gray-700 bg-[#080808] p-3 text-sm text-white outline-none transition focus:border-red-500 sm:text-base"
            />
          </div>

          {/* Description */}
          <div>
            <label className="mb-2 block text-sm font-semibold sm:text-base">
              Description
            </label>

            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter tournament description..."
              rows="4"
              className="w-full resize-y rounded-lg border border-gray-700 bg-[#080808] p-3 text-sm text-white outline-none transition focus:border-red-500 sm:text-base"
            />
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6">
            <div>
              <label className="mb-2 block text-sm font-semibold sm:text-base">
                Start Date
              </label>

              <input
                type="date"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
                required
                className="w-full min-w-0 rounded-lg border border-gray-700 bg-[#080808] p-3 text-sm text-white outline-none transition focus:border-red-500 sm:text-base"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold sm:text-base">
                End Date (Optional)
              </label>

              <input
                type="date"
                name="endDate"
                value={formData.endDate}
                onChange={handleChange}
                min={formData.startDate || undefined}
                className="w-full min-w-0 rounded-lg border border-gray-700 bg-[#080808] p-3 text-sm text-white outline-none transition focus:border-red-500 sm:text-base"
              />
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="mb-2 block text-sm font-semibold sm:text-base">
              Tournament Status
            </label>

            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-700 bg-[#080808] p-3 text-sm text-white outline-none transition focus:border-red-500 sm:text-base"
            >
              <option value="Upcoming">Upcoming</option>
              <option value="Live">Live</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          {/* Error */}
          {error && (
            <p className="break-words rounded-lg border border-red-900/50 bg-red-950/50 p-3 text-sm text-red-400">
              {error}
            </p>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-red-600 px-6 py-3 text-sm font-bold transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60 sm:text-base"
          >
            {loading ? "Creating..." : "Create Tournament"}
          </button>

        </form>
      </div>
    </section>
  );
};

export default CreateTournament;
