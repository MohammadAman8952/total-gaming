
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import API from "../features/auth/auth.api";

const EditTournament = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    startDate: "",
    endDate: "",
    status: "Upcoming",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Load tournament details
  useEffect(() => {
    const fetchTournament = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get(`/tournaments/${id}`);
        const tournament = response.data.tournament;

        setFormData({
          name: tournament.name || "",
          description: tournament.description || "",
          startDate: tournament.startDate
            ? new Date(tournament.startDate).toISOString().slice(0, 10)
            : "",
          endDate: tournament.endDate
            ? new Date(tournament.endDate).toISOString().slice(0, 10)
            : "",
          status: tournament.status || "Upcoming",
        });
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load tournament."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTournament();
  }, [id]);

  // Handle form changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Update tournament
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      await API.put(`/tournaments/${id}`, {
        ...formData,
        endDate: formData.endDate || null,
      });

      alert("Tournament updated successfully!");
      navigate("/admin/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update tournament."
      );
    } finally {
      setSaving(false);
    }
  };

  const inputStyle =
    "w-full min-w-0 rounded-lg border border-gray-700 bg-[#080808] px-4 py-3 text-sm text-white outline-none transition focus:border-red-500";

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080808] px-4 text-white">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-gray-700 border-t-red-500" />
          <p className="text-gray-400">Loading tournament...</p>
        </div>
      </div>
    );
  }

  return (
    <section className="min-h-screen bg-[#080808] px-4 py-10 text-white sm:px-6 sm:py-14 lg:px-12">
      <div className="mx-auto max-w-3xl">

        {/* Back Button */}
        <Link
          to="/admin/dashboard"
          className="inline-flex items-center gap-2 text-sm font-semibold text-red-500 transition hover:text-red-400 sm:text-base"
        >
          <span>←</span> Back to Dashboard
        </Link>

        {/* Heading */}
        <div className="mt-8">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-red-500 sm:text-sm">
            Tournament Management
          </p>

          <h1 className="mt-3 text-3xl font-black sm:text-4xl md:text-5xl">
            Edit <span className="text-red-500">Tournament</span>
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-gray-400 sm:text-base">
            Update your tournament information and manage its status.
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mt-6 rounded-lg border border-red-800 bg-red-950/50 p-4 text-sm text-red-400">
            {error}
          </div>
        )}

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-6 rounded-xl border border-red-900/40 bg-[#101010] p-4 shadow-xl shadow-black/20 sm:mt-10 sm:p-6 md:p-8"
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
              required
              placeholder="Enter tournament name"
              className={inputStyle}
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
              rows={4}
              placeholder="Enter tournament description"
              className={`${inputStyle} resize-y`}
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
                className={inputStyle}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold sm:text-base">
                End Date
              </label>

              <input
                type="date"
                name="endDate"
                value={formData.endDate}
                onChange={handleChange}
                min={formData.startDate || undefined}
                className={inputStyle}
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
              className={inputStyle}
            >
              <option value="Upcoming">Upcoming</option>
              <option value="Live">Live</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          {/* Buttons */}
          <div className="flex flex-col gap-3 border-t border-gray-800 pt-6 sm:flex-row">
            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-lg bg-red-600 px-6 py-3 font-bold transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-1"
            >
              {saving ? "Saving Changes..." : "Update Tournament"}
            </button>

            <Link
              to="/admin/dashboard"
              className="w-full rounded-lg border border-gray-700 px-6 py-3 text-center font-semibold transition hover:border-red-500 hover:text-red-500 sm:w-auto"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </section>
  );
};

export default EditTournament;
