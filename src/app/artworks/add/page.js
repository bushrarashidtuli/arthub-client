
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";

const categories = [
  "Painting",
  "Photography",
  "Digital Art",
  "Sculpture",
  "Illustration",
  "Abstract",
];

export default function AddArtworkPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [form, setForm] = useState({
    title: "",
    description: "",
    imageURL: "",
    price: "",
    category: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.replace("/login");
      } else if (user.role !== "artist") {
        router.replace("/artworks");
      }
    }
  }, [authLoading, user, router]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.title.trim() || !form.description.trim() ||
        !form.imageURL.trim() || !form.price || !form.category) {
      setError("Please complete all fields.");
      return;
    }

    if (!/^https?:\/\/\S+$/i.test(form.imageURL.trim())) {
      setError("Please enter a valid image URL beginning with http:// or https://.");
      return;
    }

    if (!Number.isFinite(Number(form.price)) || Number(form.price) <= 0) {
      setError("Please enter a price greater than zero.");
      return;
    }

    try {
      setSubmitting(true);

      const data = await apiFetch("/api/artworks", {
        method: "POST",
        body: JSON.stringify({
          title: form.title.trim(),
          description: form.description.trim(),
          imageURL: form.imageURL.trim(),
          price: Number(form.price),
          category: form.category,
        }),
      });

      if (!data.artwork?._id) {
        throw new Error("Artwork was published, but its details could not be retrieved.");
      }

      router.push(`/artworks/${data.artwork._id}`);
    } catch (err) {
      setError(err.message || "Unable to publish your artwork.");
      setSubmitting(false);
    }
  };

  if (authLoading || !user || user.role !== "artist") {
    return (
      <>
        <Navbar />
        <main className="flex min-h-[60vh] items-center justify-center bg-[#faf8f4]">
          <p className="text-[#716b61]">Loading...</p>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#faf8f4] px-5 py-14">
        <div className="mx-auto max-w-3xl">
          <Link
            href="/artworks"
            className="text-sm font-medium text-[#8b6857] hover:text-[#b76e52]"
          >
            ← Back to artworks
          </Link>

          <div className="mb-9 mt-6">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#b76e52]">
              Artist Studio
            </p>
            <h1 className="font-serif text-4xl font-bold text-[#292722] sm:text-5xl">
              Share Your Artwork
            </h1>
            <p className="mt-4 text-[#716b61]">
              Introduce your work to collectors and art lovers in the ArtHub community.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-6 rounded-2xl border border-[#e9e3d9] bg-white p-6 shadow-sm sm:p-9"
          >
            <div>
              <label htmlFor="title" className="mb-2 block text-sm font-semibold text-[#292722]">
                Artwork title
              </label>
              <input
                id="title"
                name="title"
                value={form.title}
                onChange={handleChange}
                maxLength={120}
                placeholder="e.g. Whispers of the Ocean"
                required
                className="w-full rounded-lg border border-[#ded8ce] bg-[#fdfcf9] px-4 py-3 text-sm outline-none transition focus:border-[#b76e52]"
              />
            </div>

            <div>
              <label htmlFor="description" className="mb-2 block text-sm font-semibold text-[#292722]">
                Description
              </label>
              <textarea
                id="description"
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={5}
                maxLength={3000}
                placeholder="Tell collectors about your artwork, inspiration, and creative process..."
                required
                className="w-full resize-y rounded-lg border border-[#ded8ce] bg-[#fdfcf9] px-4 py-3 text-sm outline-none transition focus:border-[#b76e52]"
              />
            </div>

            <div>
              <label htmlFor="imageURL" className="mb-2 block text-sm font-semibold text-[#292722]">
                Artwork image URL
              </label>
              <input
                id="imageURL"
                name="imageURL"
                type="url"
                value={form.imageURL}
                onChange={handleChange}
                placeholder="https://example.com/your-artwork.jpg"
                required
                className="w-full rounded-lg border border-[#ded8ce] bg-[#fdfcf9] px-4 py-3 text-sm outline-none transition focus:border-[#b76e52]"
              />
              <p className="mt-2 text-xs text-[#8b8479]">
                Paste a publicly accessible image URL. Image upload integration can be added separately.
              </p>

              {form.imageURL && (
                <div className="mt-4 overflow-hidden rounded-xl border border-[#e9e3d9] bg-[#f5f2ec]">
                  <img
                    src={form.imageURL}
                    alt="Artwork preview"
                    className="max-h-80 w-full object-contain"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />
                </div>
              )}
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label htmlFor="category" className="mb-2 block text-sm font-semibold text-[#292722]">
                  Category
                </label>
                <select
                  id="category"
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-[#ded8ce] bg-[#fdfcf9] px-4 py-3 text-sm outline-none focus:border-[#b76e52]"
                >
                  <option value="">Choose a category</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="price" className="mb-2 block text-sm font-semibold text-[#292722]">
                  Price (BDT)
                </label>
                <input
                  id="price"
                  name="price"
                  type="number"
                  min="1"
                  step="1"
                  value={form.price}
                  onChange={handleChange}
                  placeholder="e.g. 5000"
                  required
                  className="w-full rounded-lg border border-[#ded8ce] bg-[#fdfcf9] px-4 py-3 text-sm outline-none focus:border-[#b76e52]"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-[#b76e52] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#9f5c43] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Publishing..." : "Publish Artwork"}
            </button>

            <p className="text-center text-xs text-[#8b8479]">
              Your artwork will be published and made available in the marketplace.
            </p>
          </form>
        </div>
      </main>

      <Footer />
    </>
  );
}
