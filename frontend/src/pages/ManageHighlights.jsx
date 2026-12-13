
import { useEffect, useState } from "react";
import API from "../features/auth/auth.api";

const BACKEND_URL = import.meta.env.VITE_API_URL
  ? import.meta.env.VITE_API_URL.replace(/\/api$/, "")
  : "http://localhost:5000";

const ManageHighlights = () => {
  const [highlights, setHighlights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [preview, setPreview] = useState("");

  const [form, setForm] = useState({
    title: "",
    description: "",
    type: "image",
    media: null,
    isActive: true,
  });

  const fetchHighlights = async () => {
    try {
      const response = await API.get("/highlights/admin");
      setHighlights(response.data.highlights || []);
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Failed to load highlights."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHighlights();
  }, []);

  const resetForm = () => {
    setForm({
      title: "",
      description: "",
      type: "image",
      media: null,
      isActive: true,
    });

    setEditingId(null);
    setPreview("");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    const isImage = file.type.startsWith("image/");
    const isVideo = file.type.startsWith("video/");

    if (
      (form.type === "image" && !isImage) ||
      (form.type === "video" && !isVideo)
    ) {
      alert(`Please select a valid ${form.type} file.`);
      e.target.value = "";
      return;
    }

    const maxSize = 50 * 1024 * 1024;

    if (file.size > maxSize) {
      alert("File size must be below 50 MB.");
      e.target.value = "";
      return;
    }

    setForm((previous) => ({
      ...previous,
      media: file,
    }));

    setPreview(URL.createObjectURL(file));
  };

  const handleEdit = (item) => {
    setEditingId(item._id);

    setForm({
      title: item.title,
      description: item.description || "",
      type: item.type,
      media: null,
      isActive: item.isActive,
    });

    setPreview(`${BACKEND_URL}${item.media}`);

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.title.trim()) {
      alert("Please enter a title.");
      return;
    }

    if (!editingId && !form.media) {
      alert("Please select an image or video.");
      return;
    }

    const formData = new FormData();

    formData.append("title", form.title);
    formData.append("description", form.description);
    formData.append("type", form.type);
    formData.append("isActive", String(form.isActive));

    if (form.media) {
      formData.append("media", form.media);
    }

    setSaving(true);

    try {
      const config = {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      };

      if (editingId) {
        await API.put(
          `/highlights/${editingId}`,
          formData,
          config
        );

        alert("Highlight updated successfully!");
      } else {
        await API.post("/highlights", formData, config);

        alert("Highlight added successfully!");
      }

      resetForm();
      await fetchHighlights();
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Failed to save highlight."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this highlight?"
    );

    if (!confirmed) return;

    try {
      await API.delete(`/highlights/${id}`);

      setHighlights((previous) =>
        previous.filter((item) => item._id !== id)
      );

      if (editingId === id) resetForm();

      alert("Highlight deleted successfully!");
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Failed to delete highlight."
      );
    }
  };

  const handleToggle = async (item) => {
    try {
      await API.put(`/highlights/${item._id}`, {
        isActive: !item.isActive,
      });

      await fetchHighlights();
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Failed to update highlight status."
      );
    }
  };

  return (
    <section className="min-h-screen bg-[#080808] px-4 py-8 text-white sm:px-6 sm:py-12 lg:px-12">
      <div className="mx-auto max-w-7xl">

        {/* Page Heading */}
        <div className="mb-8 sm:mb-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-red-500 sm:text-sm sm:tracking-[0.3em]">
            Content Management
          </p>

          <h1 className="mt-3 text-3xl font-black sm:text-4xl md:text-5xl">
            Manage <span className="text-red-500">Highlights</span>
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-400 sm:text-base">
            Upload and manage photos and videos displayed on the homepage.
          </p>
        </div>

        {/* Add / Edit Form */}
        <form
          onSubmit={handleSubmit}
          className="mb-10 rounded-2xl border border-red-900/40 bg-[#111] p-4 sm:mb-12 sm:p-6 md:p-8"
        >
          <div className="mb-6">
            <h2 className="text-xl font-bold sm:text-2xl">
              {editingId ? "Edit Highlight" : "Add New Highlight"}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Fill in the details below to manage homepage content.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 sm:gap-6">

            {/* Title */}
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Highlight Title
              </label>

              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Enter highlight title"
                required
                className="w-full min-w-0 rounded-lg border border-gray-700 bg-black p-3 text-sm outline-none transition focus:border-red-500 sm:text-base"
              />
            </div>

            {/* Media Type */}
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Media Type
              </label>

              <select
                name="type"
                value={form.type}
                onChange={(e) => {
                  setForm((previous) => ({
                    ...previous,
                    type: e.target.value,
                    media: null,
                  }));

                  setPreview("");
                }}
                className="w-full rounded-lg border border-gray-700 bg-black p-3 text-sm outline-none transition focus:border-red-500 sm:text-base"
              >
                <option value="image">Image</option>
                <option value="video">Video</option>
              </select>
            </div>

            {/* Description */}
            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-semibold">
                Description
              </label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows="3"
                placeholder="Write a short description"
                className="w-full resize-y rounded-lg border border-gray-700 bg-black p-3 text-sm outline-none transition focus:border-red-500 sm:text-base"
              />
            </div>

            {/* File Upload */}
            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-semibold">
                Upload {form.type === "image" ? "Image" : "Video"}
              </label>

              <input
                type="file"
                accept={
                  form.type === "image"
                    ? "image/jpeg,image/png,image/webp"
                    : "video/mp4,video/webm"
                }
                onChange={handleFileChange}
                className="w-full min-w-0 rounded-lg border border-gray-700 bg-black p-3 text-xs text-gray-300 file:mr-3 file:rounded-md file:border-0 file:bg-red-600 file:px-3 file:py-2 file:font-semibold file:text-white sm:text-sm"
              />

              <p className="mt-2 text-xs leading-5 text-gray-500">
                JPG, PNG, WEBP, MP4 or WEBM. Maximum 50 MB.
                {editingId &&
                  " Leave empty to keep the existing media."}
              </p>
            </div>

            {/* Media Preview */}
            {preview && (
              <div className="min-w-0 md:col-span-2">
                <p className="mb-3 text-sm font-semibold">
                  Media Preview
                </p>

                <div className="overflow-hidden rounded-xl border border-gray-800 bg-black p-2 sm:p-3">
                  {form.type === "video" ? (
                    <video
                      src={preview}
                      controls
                      className="max-h-72 w-full rounded-lg object-contain"
                    />
                  ) : (
                    <img
                      src={preview}
                      alt="Highlight preview"
                      className="max-h-72 w-full rounded-lg object-contain"
                    />
                  )}
                </div>
              </div>
            )}

            {/* Active Checkbox */}
            <label className="flex items-center gap-3 rounded-lg border border-gray-800 bg-black/40 p-3 md:col-span-2">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) =>
                  setForm((previous) => ({
                    ...previous,
                    isActive: e.target.checked,
                  }))
                }
                className="h-4 w-4 accent-red-600"
              />

              <span className="text-sm text-gray-300">
                Display on homepage
              </span>
            </label>
          </div>

          {/* Form Buttons */}
          <div className="mt-6 flex flex-col gap-3 sm:mt-7 sm:flex-row">
            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-lg bg-red-600 px-7 py-3 text-sm font-bold transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:text-base"
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Highlight"
                  : "Add Highlight"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="w-full rounded-lg border border-gray-600 px-7 py-3 text-sm font-bold transition hover:bg-gray-800 sm:w-auto sm:text-base"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {/* Existing Highlights */}
        <div>
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-xl font-bold sm:text-2xl">
              Existing Highlights
            </h2>

            <span className="w-fit rounded-full border border-gray-700 px-3 py-1 text-xs font-semibold text-gray-400">
              {highlights.length} Total
            </span>
          </div>

          {loading ? (
            <p className="py-10 text-center text-gray-400">
              Loading highlights...
            </p>
          ) : highlights.length === 0 ? (
            <p className="rounded-xl border border-gray-800 bg-[#111] p-6 text-center text-sm text-gray-400 sm:p-8">
              No highlights added yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-7">
              {highlights.map((item) => (
                <article
                  key={item._id}
                  className="min-w-0 overflow-hidden rounded-xl border border-gray-800 bg-[#111] transition hover:border-red-900/60"
                >
                  {/* Media */}
                  {item.type === "video" ? (
                    <video
                      src={`${BACKEND_URL}${item.media}`}
                      controls
                      className="h-48 w-full bg-black object-contain sm:h-52"
                    />
                  ) : (
                    <img
                      src={`${BACKEND_URL}${item.media}`}
                      alt={item.title}
                      loading="lazy"
                      className="h-48 w-full bg-black object-cover sm:h-52"
                    />
                  )}

                  <div className="p-4 sm:p-5">
                    <h3 className="break-words text-lg font-bold sm:text-xl">
                      {item.title}
                    </h3>

                    <p className="mt-2 break-words text-sm leading-6 text-gray-400">
                      {item.description}
                    </p>

                    {/* Status */}
                    <div className="mt-4 flex items-center justify-between gap-3 border-t border-gray-800 pt-4">
                      <span className="text-xs font-bold uppercase tracking-wider text-red-500">
                        {item.type}
                      </span>

                      <span
                        className={
                          item.isActive
                            ? "text-xs font-semibold text-green-400"
                            : "text-xs font-semibold text-gray-500"
                        }
                      >
                        {item.isActive ? "Active" : "Hidden"}
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="mt-5 grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => handleEdit(item)}
                        className="rounded-lg bg-blue-600 px-2 py-2.5 text-xs font-bold transition hover:bg-blue-700 sm:text-sm"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggle(item)}
                        className="rounded-lg border border-gray-600 px-2 py-2.5 text-xs font-bold transition hover:bg-gray-800 sm:text-sm"
                      >
                        {item.isActive ? "Hide" : "Show"}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(item._id)}
                        className="rounded-lg bg-red-700 px-2 py-2.5 text-xs font-bold transition hover:bg-red-800 sm:text-sm"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default ManageHighlights;
