
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";

export default function ProfilePage() {
  const { user, loading, updateUser } = useAuth();
  const router = useRouter();

  const [form, setForm] = useState({ name: "", photoURL: "" });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }

    if (user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setForm({
        name: user.name || "",
        photoURL: user.photoURL || "",
      });
    }
  }, [user, loading, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const data = await apiFetch("/api/auth/profile", {
        method: "PATCH",
        body: JSON.stringify(form),
      });

      updateUser(data.user);
      setMessage("Your profile has been updated successfully.");
    } catch (err) {
      setError(err.message || "Unable to update your profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#faf8f4] text-[#777168]">
        Loading your profile...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#faf8f4]">
      <Navbar />

      <main className="flex flex-1 justify-center px-5 py-16">
        <section className="h-fit w-full max-w-2xl rounded-2xl border border-[#e9e3d9] bg-white p-8 shadow-sm sm:p-10">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#b76e52]">
            Your account
          </p>

          <h1 className="mt-3 font-serif text-4xl text-[#292722]">
            My Profile
          </h1>

          <div className="mt-7 rounded-xl bg-[#faf8f4] p-5">
            <p className="text-sm text-[#777168]">Account type</p>
            <p className="mt-1 font-semibold capitalize text-[#292722]">
              {user.role}
            </p>

            <p className="mt-4 text-sm text-[#777168]">Subscription</p>
            <p className="mt-1 font-semibold text-[#292722]">
              {user.subscription || "Free"}
            </p>

            <p className="mt-4 text-sm text-[#777168]">Email address</p>
            <p className="mt-1 break-all font-semibold text-[#292722]">
              {user.email}
            </p>
          </div>

          <h2 className="mb-5 mt-9 font-serif text-2xl text-[#292722]">
            Edit your details
          </h2>

          {message && (
            <p role="status" className="mb-5 rounded-lg bg-green-50 p-3 text-sm text-green-700">
              {message}
            </p>
          )}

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
                required
                maxLength={80}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-lg border border-[#ded8ce] px-4 py-3 text-sm outline-none focus:border-[#b76e52] focus:ring-2 focus:ring-[#b76e52]/15"
              />
            </div>

            <div>
              <label htmlFor="photoURL" className="mb-2 block text-sm font-semibold text-[#514d46]">
                Profile photo URL
              </label>
              <input
                id="photoURL"
                type="url"
                value={form.photoURL}
                onChange={(e) => setForm({ ...form, photoURL: e.target.value })}
                placeholder="https://example.com/photo.jpg"
                className="w-full rounded-lg border border-[#ded8ce] px-4 py-3 text-sm outline-none focus:border-[#b76e52] focus:ring-2 focus:ring-[#b76e52]/15"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-[#b76e52] px-7 py-3 font-semibold text-white transition hover:bg-[#9f5c43] disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save changes"}
            </button>
          </form>
        </section>
      </main>

      <Footer />
    </div>
  );
}
