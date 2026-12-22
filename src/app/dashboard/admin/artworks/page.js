"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";

export default function ManageArtworksPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [artworks, setArtworks] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchArtworks = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await apiFetch("/api/artworks?limit=100");
      setArtworks(data.artworks || []);
    } catch (err) {
      setError(err.message || "Unable to load artworks.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (user.role !== "admin") {
      router.replace("/dashboard");
      return;
    }

    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchArtworks();
  }, [user, authLoading, router, fetchArtworks]);

  const filteredArtworks = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return artworks;

    return artworks.filter((artwork) => {
      const title = artwork.title?.toLowerCase() || "";
      const artist =
        artwork.artist?.name?.toLowerCase() ||
        artwork.artistName?.toLowerCase() ||
        "";

      return title.includes(term) || artist.includes(term);
    });
  }, [artworks, search]);

  const handleDelete = async (artwork) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${artwork.title}"? This action cannot be undone.`,
    );

    if (!confirmed) return;

    try {
      setDeletingId(artwork._id);
      setError("");
      setMessage("");

      await apiFetch(`/api/admin/artworks/${artwork._id}`, {
        method: "DELETE",
      });

      setArtworks((current) =>
        current.filter((item) => item._id !== artwork._id),
      );

      setMessage(`"${artwork.title}" was deleted successfully.`);
    } catch (err) {
      setError(err.message || "Unable to delete this artwork.");
    } finally {
      setDeletingId(null);
    }
  };

  if (authLoading || (loading && !artworks.length)) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#faf8f4]">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#e9e3d9] border-t-[#b76e52]" />
          <p className="mt-4 text-sm text-[#777168]">Loading artworks...</p>
        </div>
      </main>
    );
  }

  if (!user || user.role !== "admin") return null;

  return (
    <main className="min-h-screen bg-[#faf8f4] px-5 py-12 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/dashboard/admin"
          className="text-sm font-medium text-[#b76e52] hover:underline"
        >
          ← Back to Admin Dashboard
        </Link>

        <div className="mb-8 mt-6">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#b76e52]">
            Administration
          </p>
          <h1 className="mt-3 font-serif text-4xl text-[#292722] sm:text-5xl">
            Manage Artworks
          </h1>
          <p className="mt-3 text-[#777168]">
            Review marketplace artworks and manage inappropriate listings.
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {message}
          </div>
        )}

        <section className="rounded-2xl border border-[#e9e3d9] bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-serif text-2xl text-[#292722]">
                Marketplace Listings
              </h2>
              <p className="mt-1 text-sm text-[#777168]">
                {filteredArtworks.length} artwork(s) displayed
              </p>
            </div>

            <button
              onClick={fetchArtworks}
              disabled={loading}
              className="rounded-full border border-[#d8cfc2] px-5 py-2.5 text-sm text-[#292722] transition hover:bg-[#faf8f4] disabled:opacity-50"
            >
              {loading ? "Refreshing..." : "Refresh List"}
            </button>
          </div>

          <div className="mb-7">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by artwork title or artist..."
              className="w-full rounded-xl border border-[#e9e3d9] bg-[#faf8f4] px-4 py-3 text-sm text-[#292722] outline-none focus:border-[#b76e52]"
            />
          </div>

          {loading ? (
            <p className="py-12 text-center text-sm text-[#777168]">
              Updating artwork list...
            </p>
          ) : filteredArtworks.length === 0 ? (
            <div className="rounded-xl bg-[#faf8f4] p-10 text-center">
              <h3 className="font-serif text-2xl text-[#292722]">
                No artworks found
              </h3>
              <p className="mt-2 text-sm text-[#777168]">
                Try another search term or refresh the list.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredArtworks.map((artwork) => (
                <article
                  key={artwork._id}
                  className="overflow-hidden rounded-2xl border border-[#e9e3d9] bg-white"
                >
                  <div className="relative">
                    <img
                      src={artwork.imageURL}
                      alt={artwork.title}
                      className="h-56 w-full object-cover"
                    />

                    <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs capitalize text-[#514d46]">
                      {artwork.isPublished ? "Published" : "Unpublished"}
                    </span>
                  </div>

                  <div className="p-5">
                    <h3 className="font-serif text-xl text-[#292722]">
                      {artwork.title}
                    </h3>

                    <p className="mt-2 text-sm text-[#777168]">
                      Artist:{" "}
                      {artwork.artist?.name ||
                        artwork.artistName ||
                        "Unknown artist"}
                    </p>

                    <p className="mt-1 text-sm text-[#777168]">
                      {artwork.category}
                    </p>

                    <div className="mt-4 flex items-center justify-between">
                      <p className="font-medium text-[#b76e52]">
                        ৳{Number(artwork.price || 0).toLocaleString("en-BD")}
                      </p>

                      <span className="text-xs text-[#777168]">
                        Sales: {artwork.salesCount || 0}
                      </span>
                    </div>

                    <div className="mt-5 flex gap-3">
                      <Link
                        href={`/artworks/${artwork._id}`}
                        className="flex-1 rounded-full border border-[#d8cfc2] px-4 py-2.5 text-center text-sm text-[#292722] transition hover:bg-[#faf8f4]"
                      >
                        View
                      </Link>

                      <button
                        onClick={() => handleDelete(artwork)}
                        disabled={deletingId === artwork._id}
                        className="flex-1 rounded-full bg-red-50 px-4 py-2.5 text-sm text-red-700 transition hover:bg-red-100 disabled:opacity-50"
                      >
                        {deletingId === artwork._id ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
