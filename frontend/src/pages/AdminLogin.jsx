
import { useState } from "react";
import { useNavigate, Link } from "react-router";

import { loginAdmin } from "../features/auth/auth.api";
import { useAuth } from "../features/auth/auth.context";

const AdminLogin = () => {
  const navigate = useNavigate();
  const { checkAuth } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      await loginAdmin(email, password);
      await checkAuth();

      navigate("/admin/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputStyle =
    "w-full rounded-lg border border-gray-700 bg-[#080808] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-red-500 focus:ring-1 focus:ring-red-500";

  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#080808] px-4 py-10 text-white sm:px-6">

      {/* Background Glow */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-600/10 blur-[100px]" />

      {/* Login Card */}
      <div className="relative w-full max-w-md rounded-2xl border border-red-900/40 bg-[#111111] p-5 shadow-2xl shadow-black/40 sm:p-8">

        {/* Heading */}
        <div className="mb-8 text-center">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.3em] text-red-500">
            Total Gaming
          </p>

          <h1 className="text-3xl font-black sm:text-4xl">
            Admin <span className="text-red-500">Login</span>
          </h1>

          <p className="mt-3 text-sm leading-6 text-gray-400 sm:text-base">
            Sign in to manage Total Gaming.
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Email */}
          <div>
            <label
              htmlFor="admin-email"
              className="mb-2 block text-sm font-semibold text-gray-300"
            >
              Email
            </label>

            <input
              id="admin-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter admin email"
              autoComplete="username"
              required
              className={inputStyle}
            />
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="admin-password"
              className="mb-2 block text-sm font-semibold text-gray-300"
            >
              Password
            </label>

            <input
              id="admin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              autoComplete="current-password"
              required
              className={inputStyle}
            />
          </div>

          {/* Error */}
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-900/40 bg-red-950/40 p-3 text-sm leading-6 text-red-400"
            >
              {error}
            </div>
          )}

          {/* Login Button */}
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center rounded-lg bg-red-600 px-5 py-3.5 text-sm font-bold transition duration-300 hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60 sm:text-base"
          >
            {loading ? (
              <>
                <span className="mr-3 h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                Signing in...
              </>
            ) : (
              "Login to Dashboard →"
            )}
          </button>
        </form>

        {/* Back to Website */}
        <div className="mt-7 border-t border-gray-800 pt-5">
          <Link
            to="/"
            className="block text-center text-sm font-semibold text-gray-400 transition hover:text-red-500"
          >
            ← Back to Website
          </Link>
        </div>
      </div>
    </section>
  );
};

export default AdminLogin;
