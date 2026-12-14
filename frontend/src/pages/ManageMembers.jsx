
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

const initialForm = {
  name: "",
  ign: "",
  role: "Player",
  bio: "",
  instagram: "",
  youtube: "",
  facebook: "",
};

const ManageMembers = () => {
  const [members, setMembers] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchMembers = async () => {
    try {
      setError("");
      const response = await API.get("/members");
      setMembers(response.data.members || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load members.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleImageChange = (e) => {
    const selectedFile = e.target.files?.[0];

    if (!selectedFile) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(selectedFile.type)) {
      setError("Only JPG, PNG and WEBP images are allowed.");
      e.target.value = "";
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("Image size must be below 5 MB.");
      e.target.value = "";
      return;
    }

    setError("");
    setImage(selectedFile);

    setPreview((oldPreview) => {
      if (oldPreview.startsWith("blob:")) {
        URL.revokeObjectURL(oldPreview);
      }

      return URL.createObjectURL(selectedFile);
    });
  };

  const resetForm = () => {
    setForm(initialForm);
    setImage(null);

    setPreview((oldPreview) => {
      if (oldPreview.startsWith("blob:")) {
        URL.revokeObjectURL(oldPreview);
      }

      return "";
    });

    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim() || !form.ign.trim()) {
      setError("Name and IGN are required.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const formData = new FormData();

      formData.append("name", form.name);
      formData.append("ign", form.ign);
      formData.append("role", form.role);
      formData.append("bio", form.bio);

      formData.append(
        "socialLinks",
        JSON.stringify({
          instagram: form.instagram,
          youtube: form.youtube,
          facebook: form.facebook,
        })
      );

      if (image) {
        formData.append("image", image);
      }

      if (editingId) {
        await API.put(`/members/${editingId}`, formData);
        setMessage("Member updated successfully!");
      } else {
        await API.post("/members", formData);
        setMessage("Member added successfully!");
      }

      resetForm();
      await fetchMembers();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save member.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (member) => {
    setEditingId(member._id);

    setForm({
      name: member.name || "",
      ign: member.ign || "",
      role: member.role || "Player",
      bio: member.bio || "",
      instagram: member.socialLinks?.instagram || "",
      youtube: member.socialLinks?.youtube || "",
      facebook: member.socialLinks?.facebook || "",
    });

    setImage(null);
    setPreview(getImageUrl(member.image));

    setError("");
    setMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (member) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${member.name}?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await API.delete(`/members/${member._id}`);

      if (editingId === member._id) {
        resetForm();
      }

      setMessage("Member deleted successfully!");
      await fetchMembers();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete member.");
    }
  };

  const inputClass =
    "w-full min-w-0 rounded-lg border border-gray-700 bg-[#080808] p-3 text-sm text-white outline-none transition focus:border-red-500";

  return (
    <div className="min-h-screen overflow-hidden bg-[#080808] px-4 py-8 text-white sm:px-6 sm:py-10 lg:px-10 lg:py-12">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}
        <div className="mb-8 flex flex-col gap-5 sm:mb-10 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-red-500 sm:text-sm">
              Total Gaming
            </p>

            <h1 className="mt-2 text-2xl font-black sm:text-3xl md:text-4xl">
              Manage Members
            </h1>

            <p className="mt-2 text-sm text-gray-400">
              Add and manage your team players.
            </p>
          </div>

          <Link
            to="/admin/dashboard"
            className="w-full rounded-lg bg-gray-800 px-5 py-3 text-center text-sm font-semibold transition hover:bg-gray-700 sm:w-fit"
          >
            ← Dashboard
          </Link>
        </div>

        {/* ALERTS */}
        {error && (
          <div className="mb-5 rounded-lg border border-red-900/40 bg-red-950/30 p-4 text-sm text-red-400">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-5 rounded-lg border border-green-900/40 bg-green-950/30 p-4 text-sm text-green-400">
            {message}
          </div>
        )}

        {/* MEMBER FORM */}
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-gray-800 bg-[#151515] p-4 sm:rounded-2xl sm:p-6 md:p-8"
        >
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-xl font-bold sm:text-2xl">
              {editingId ? "Edit Member" : "Add New Member"}
            </h2>

            {editingId && (
              <span className="w-fit rounded-full bg-yellow-900/30 px-3 py-1 text-xs font-semibold text-yellow-400">
                Editing Member
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Full Name *
              </label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                placeholder="Enter player name"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-300">
                In-Game Name (IGN) *
              </label>
              <input
                name="ign"
                value={form.ign}
                onChange={handleChange}
                required
                placeholder="Enter gaming name"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Role
              </label>
              <input
                name="role"
                value={form.role}
                onChange={handleChange}
                placeholder="Player / Captain"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Instagram URL
              </label>
              <input
                name="instagram"
                value={form.instagram}
                onChange={handleChange}
                placeholder="Instagram profile URL"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-300">
                YouTube URL
              </label>
              <input
                name="youtube"
                value={form.youtube}
                onChange={handleChange}
                placeholder="YouTube channel URL"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Facebook URL
              </label>
              <input
                name="facebook"
                value={form.facebook}
                onChange={handleChange}
                placeholder="Facebook profile URL"
                className={inputClass}
              />
            </div>
          </div>

          {/* BIO */}
          <div className="mt-5">
            <label className="mb-2 block text-sm text-gray-300">
              Player Bio
            </label>

            <textarea
              name="bio"
              value={form.bio}
              onChange={handleChange}
              rows="4"
              placeholder="Write a short player description..."
              className={`${inputClass} resize-y`}
            />
          </div>

          {/* IMAGE UPLOAD */}
          <div className="mt-6">
            <label className="mb-3 block text-sm text-gray-300">
              Player Photo (JPG, PNG or WEBP, max 5 MB)
            </label>

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="block w-full min-w-0 text-xs text-gray-400 file:mr-3 file:rounded-lg file:border-0 file:bg-red-600 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-red-700 sm:text-sm"
            />

            {preview && (
              <div className="mt-5 w-full max-w-sm">
                <p className="mb-2 text-xs text-gray-500">
                  Image Preview
                </p>

                <div className="flex h-56 w-full items-center justify-center overflow-hidden rounded-xl border border-gray-700 bg-black sm:h-64">
                  <img
                    src={preview}
                    alt="Player preview"
                    className="h-full w-full object-contain"
                  />
                </div>
              </div>
            )}
          </div>

          {/* ACTION BUTTONS */}
          <div className="mt-8 grid grid-cols-1 gap-3 sm:flex sm:flex-wrap">
            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-lg bg-red-600 px-7 py-3 text-sm font-semibold transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Member"
                  : "Add Member"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="w-full rounded-lg bg-gray-700 px-7 py-3 text-sm font-semibold transition hover:bg-gray-600 sm:w-auto"
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>

        {/* EXISTING MEMBERS */}
        <section className="mt-12 sm:mt-14">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-black sm:text-2xl">
              Existing Members
            </h2>

            <span className="rounded-full border border-gray-800 bg-[#151515] px-4 py-2 text-xs text-gray-400 sm:text-sm">
              Total: {members.length}
            </span>
          </div>

          {loading ? (
            <div className="rounded-xl border border-gray-800 bg-[#151515] p-8 text-center">
              <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-4 border-gray-700 border-t-red-500" />
              <p className="text-sm text-gray-400">
                Loading members...
              </p>
            </div>
          ) : members.length === 0 ? (
            <div className="rounded-xl border border-gray-800 bg-[#151515] p-8 text-center">
              <p className="text-3xl">👥</p>
              <p className="mt-3 text-sm text-gray-400">
                No members added yet. Add your first player above.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {members.map((member) => (
                <div
                  key={member._id}
                  className="min-w-0 overflow-hidden rounded-xl border border-gray-800 bg-[#151515] transition duration-300 hover:border-red-900/60"
                >
                  {/* RESPONSIVE MEMBER IMAGE */}
                  <div className="flex h-64 w-full items-center justify-center overflow-hidden bg-black sm:h-72 md:h-80">
                    <img
                      src={getImageUrl(member.image)}
                      alt={member.name}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = "/images/player-placeholder.png";
                      }}
                      className="h-full w-full object-contain"
                      loading="lazy"
                    />
                  </div>

                  <div className="p-4 sm:p-5">
                    <h3 className="break-words text-lg font-bold sm:text-xl">
                      {member.name}
                    </h3>

                    <p className="mt-1 break-words text-sm font-semibold text-red-500">
                      {member.ign}
                    </p>

                    <p className="mt-2 text-sm text-gray-400">
                      {member.role}
                    </p>

                    <div className="mt-5 grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => handleEdit(member)}
                        className="rounded-lg bg-gray-700 px-3 py-3 text-sm font-semibold transition hover:bg-gray-600"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(member)}
                        className="rounded-lg bg-red-600 px-3 py-3 text-sm font-semibold transition hover:bg-red-700"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default ManageMembers;
