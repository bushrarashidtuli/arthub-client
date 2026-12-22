"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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

const emptyForm = {
  title: "",
  description: "",
  imageURL: "",
  price: "",
  category: "",
};

export default function MyArtworksPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [artworks, setArtworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const fetchArtworks = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await apiFetch("/api/artworks/my-artworks");
      setArtworks(data.artworks || []);
    } catch (err) {
      setError(err.message || "Unable to load your artworks.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.replace("/login");
      } else if (user.role !== "artist") {
        router.replace("/artworks");
      } else {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        fetchArtworks();
      }
    }
  }, [authLoading, user, router, fetchArtworks]);

  const formatPrice = (price) =>
    new Intl.NumberFormat("en-BD", {
      style: "currency",
      currency: "BDT",
      maximumFractionDigits: 0,
    }).format(price);

  const startEditing = (artwork) => {
    setEditingId(artwork._id);
    setEditForm({
      title: artwork.title,
      description: artwork.description,
      imageURL: artwork.imageURL,
      price: String(artwork.price),
      category: artwork.category,
    });
    setError("");
    setSuccess("");
  };

  const handleEditChange = (event) => {
    const { name, value } = event.target;

    setEditForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleUpdate = async (event) => {
    event.preventDefault();

    if (
      !editForm.title.trim() ||
      !editForm.description.trim() ||
      !editForm.imageURL.trim() ||
      !editForm.category ||
      !Number.isFinite(Number(editForm.price)) ||
      Number(editForm.price) <= 0
    ) {
      setError("Please enter valid information in every field.");
      return;
    }

    if (!/^https?:\/\/\S+$/i.test(editForm.imageURL.trim())) {
      setError("Please enter a valid artwork image URL.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const data = await apiFetch(`/api/artworks/${editingId}`, {
        method: "PATCH",
        body: JSON.stringify({
          title: editForm.title.trim(),
          description: editForm.description.trim(),
          imageURL: editForm.imageURL.trim(),
          price: Number(editForm.price),
          category: editForm.category,
        }),
      });

      setArtworks((previous) =>
        previous.map((artwork) =>
          artwork._id === editingId ? data.artwork : artwork,
        ),
      );

      setEditingId(null);
      setEditForm(emptyForm);
      setSuccess("Your artwork has been updated successfully.");
    } catch (err) {
      setError(err.message || "Unable to update your artwork.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this artwork? This action cannot be undone.",
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);
      setError("");
      setSuccess("");

      await apiFetch(`/api/artworks/${id}`, {
        method: "DELETE",
      });

      setArtworks((previous) =>
        previous.filter((artwork) => artwork._id !== id),
      );

      if (editingId === id) {
        setEditingId(null);
      }

      setSuccess("Artwork deleted successfully.");
    } catch (err) {
      setError(err.message || "Unable to delete this artwork.");
    } finally {
      setDeletingId(null);
    }
  };

  if (authLoading || !user || user.role !== "artist") {
    return (
      <>
        <Navbar />
        <main className="flex min-h-[60vh] items-center justify-center bg-[#faf8f4]">
          <p className="text-[#716b61]">Loading your studio...</p>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#faf8f4] px-5 py-14">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#b76e52]">
                Artist Studio
              </p>
              <h1 className="font-serif text-4xl font-bold text-[#292722] sm:text-5xl">
                My Artworks
              </h1>
              <p className="mt-3 text-[#716b61]">
                Manage your creative collection and keep your portfolio up to
                date.
              </p>
            </div>

            <Link
              href="/artworks/add"
              className="inline-flex items-center justify-center rounded-full bg-[#b76e52] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#9f5c43]"
            >
              + Add New Artwork
            </Link>
          </div>

          {error && (
            <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-6 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
              {success}
            </div>
          )}

          {loading ? (
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-80 animate-pulse rounded-2xl bg-[#e9e3d9]"
                />
              ))}
            </div>
          ) : artworks.length === 0 ? (
            <div className="rounded-2xl border border-[#e9e3d9] bg-white px-6 py-20 text-center">
              <h2 className="font-serif text-2xl font-bold text-[#292722]">
                Your collection is waiting.
              </h2>
              <p className="mx-auto mt-3 max-w-md text-sm text-[#716b61]">
                You haven&apos;t published any artworks yet. Add your first piece and
                share it with the ArtHub community.
              </p>
              <Link
                href="/artworks/add"
                className="mt-7 inline-flex rounded-full bg-[#b76e52] px-6 py-3 text-sm font-semibold text-white hover:bg-[#9f5c43]"
              >
                Publish Your First Artwork
              </Link>
            </div>
          ) : (
            <>
              <p className="mb-6 text-sm text-[#716b61]">
                {artworks.length}{" "}
                {artworks.length === 1 ? "artwork" : "artworks"} in your
                collection
              </p>

              <div className="grid items-start gap-7 sm:grid-cols-2 lg:grid-cols-3">
                {artworks.map((artwork) => (
                  <article
                    key={artwork._id}
                    className="overflow-hidden rounded-2xl border border-[#e9e3d9] bg-white shadow-sm"
                  >
                    <Link href={`/artworks/${artwork._id}`}>
                      <div className="h-64 overflow-hidden bg-[#f1eee8]">
                        <img
                          src={artwork.imageURL}
                          alt={artwork.title}
                          className="h-full w-full object-cover transition duration-500 hover:scale-105"
                        />
                      </div>
                    </Link>

                    <div className="p-6">
                      <div className="mb-3 flex items-center justify-between gap-3">
                        <span className="rounded-full bg-[#f6eee9] px-3 py-1 text-xs font-medium text-[#a5654b]">
                          {artwork.category}
                        </span>
                        <span className="text-xs text-[#8b8479]">
                          {artwork.isPublished ? "Published" : "Unpublished"}
                        </span>
                      </div>

                      <Link href={`/artworks/${artwork._id}`}>
                        <h2 className="font-serif text-2xl font-bold text-[#292722] hover:text-[#b76e52]">
                          {artwork.title}
                        </h2>
                      </Link>

                      <p className="mt-2 line-clamp-2 text-sm leading-6 text-[#716b61]">
                        {artwork.description}
                      </p>

                      <div className="mt-5 flex items-center justify-between">
                        <p className="text-lg font-semibold text-[#292722]">
                          {formatPrice(artwork.price)}
                        </p>
                        <p className="text-xs text-[#8b8479]">
                          {artwork.salesCount || 0} sales
                        </p>
                      </div>

                      <div className="mt-6 flex gap-3 border-t border-[#eee9e1] pt-5">
                        <button
                          type="button"
                          onClick={() => startEditing(artwork)}
                          className="flex-1 rounded-full border border-[#b76e52] px-4 py-2.5 text-sm font-semibold text-[#b76e52] transition hover:bg-[#b76e52] hover:text-white"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(artwork._id)}
                          disabled={deletingId === artwork._id}
                          className="flex-1 rounded-full border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                        >
                          {deletingId === artwork._id
                            ? "Deleting..."
                            : "Delete"}
                        </button>
                      </div>

                      {editingId === artwork._id && (
                        <form
                          onSubmit={handleUpdate}
                          className="mt-6 space-y-4 border-t border-[#eee9e1] pt-6"
                        >
                          <h3 className="font-serif text-xl font-bold text-[#292722]">
                            Edit artwork
                          </h3>

                          <div>
                            <label className="mb-1 block text-xs font-semibold text-[#514d46]">
                              Title
                            </label>
                            <input
                              name="title"
                              value={editForm.title}
                              onChange={handleEditChange}
                              maxLength={120}
                              required
                              className="w-full rounded-lg border border-[#ded8ce] px-3 py-2.5 text-sm outline-none focus:border-[#b76e52]"
                            />
                          </div>

                          <div>
                            <label className="mb-1 block text-xs font-semibold text-[#514d46]">
                              Description
                            </label>
                            <textarea
                              name="description"
                              value={editForm.description}
                              onChange={handleEditChange}
                              rows={4}
                              maxLength={3000}
                              required
                              className="w-full rounded-lg border border-[#ded8ce] px-3 py-2.5 text-sm outline-none focus:border-[#b76e52]"
                            />
                          </div>

                          <div>
                            <label className="mb-1 block text-xs font-semibold text-[#514d46]">
                              Image URL
                            </label>
                            <input
                              name="imageURL"
                              type="url"
                              value={editForm.imageURL}
                              onChange={handleEditChange}
                              required
                              className="w-full rounded-lg border border-[#ded8ce] px-3 py-2.5 text-sm outline-none focus:border-[#b76e52]"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="mb-1 block text-xs font-semibold text-[#514d46]">
                                Category
                              </label>
                              <select
                                name="category"
                                value={editForm.category}
                                onChange={handleEditChange}
                                required
                                className="w-full rounded-lg border border-[#ded8ce] bg-white px-2 py-2.5 text-sm outline-none focus:border-[#b76e52]"
                              >
                                {categories.map((category) => (
                                  <option key={category} value={category}>
                                    {category}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <label className="mb-1 block text-xs font-semibold text-[#514d46]">
                                Price (BDT)
                              </label>
                              <input
                                name="price"
                                type="number"
                                min="1"
                                step="1"
                                value={editForm.price}
                                onChange={handleEditChange}
                                required
                                className="w-full rounded-lg border border-[#ded8ce] px-2 py-2.5 text-sm outline-none focus:border-[#b76e52]"
                              />
                            </div>
                          </div>

                          <div className="flex gap-3">
                            <button
                              type="submit"
                              disabled={saving}
                              className="flex-1 rounded-full bg-[#b76e52] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#9f5c43] disabled:opacity-50"
                            >
                              {saving ? "Saving..." : "Save Changes"}
                            </button>

                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              disabled={saving}
                              className="rounded-full border border-[#ded8ce] px-4 py-2.5 text-sm font-semibold text-[#514d46]"
                            >
                              Cancel
                            </button>
                          </div>
                        </form>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}
