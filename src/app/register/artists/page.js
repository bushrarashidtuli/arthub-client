
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAuth } from "@/context/AuthContext";

export default function ArtistRegisterPage() {
  const { register } = useAuth();
  const router = useRouter();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "artist",
  });

  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (form.password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await register(form);
      router.push("/dashboard/artist");
      router.refresh();
    } catch (err) {
      setError(err.message || "Unable to create your artist account.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#faf8f4]">
      <Navbar />

      <main className="flex flex-1 items-center justify-center px-5 py-14">
        <div className="w-full max-w-lg rounded-2xl border border-[#e9e3d9] bg-white p-8 shadow-sm sm:p-10">
          <div className="mb-8 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#b76e52]">
              Share your creativity
            </p>
            <h1 className="mt-3 font-serif text-4xl text-[#292722]">
              Become an ArtHub artist
            </h1>
            <p className="mt-3 text-sm text-[#777168]">
              Create your profile and share your artwork with the world.
            </p>
          </div>

          {error && (
            <p role="alert" className="mb-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="name" className="mb-2 block text-sm font-semibold text-[#514d46]">
                Full name
              </label>
              <input
                id="name"
                type="text"
                required
                maxLength={80}
                autoComplete="name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Your name"
                className="w-full rounded-lg border border-[#ded8ce] px-4 py-3 text-sm outline-none focus:border-[#b76e52] focus:ring-2 focus:ring-[#b76e52]/15"
              />
            </div>

            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-semibold text-[#514d46]">
                Email address
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-[#ded8ce] px-4 py-3 text-sm outline-none focus:border-[#b76e52] focus:ring-2 focus:ring-[#b76e52]/15"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-semibold text-[#514d46]">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="At least 8 characters"
                className="w-full rounded-lg border border-[#ded8ce] px-4 py-3 text-sm outline-none focus:border-[#b76e52] focus:ring-2 focus:ring-[#b76e52]/15"
              />
            </div>

            <div>
              <label htmlFor="confirmPassword" className="mb-2 block text-sm font-semibold text-[#514d46]">
                Confirm password
              </label>
              <input
                id="confirmPassword"
                type="password"
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Enter your password again"
                className="w-full rounded-lg border border-[#ded8ce] px-4 py-3 text-sm outline-none focus:border-[#b76e52] focus:ring-2 focus:ring-[#b76e52]/15"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-[#b76e52] py-3.5 text-sm font-bold text-white transition hover:bg-[#9f5c43] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating artist account..." : "Create artist account"}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-[#777168]">
            Already have an account?{" "}
            <Link href="/login" className="font-bold text-[#b76e52] hover:underline">
              Sign in
            </Link>
          </p>

          <p className="mt-3 text-center text-sm text-[#777168]">
            Want to join as a buyer?{" "}
            <Link href="/register" className="font-bold text-[#b76e52] hover:underline">
              Register here
            </Link>
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
