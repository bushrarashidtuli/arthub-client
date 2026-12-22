"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { apiFetch } from "@/lib/api";

const categories = [
  "All Categories",
  "Painting",
  "Photography",
  "Digital Art",
  "Sculpture",
  "Illustration",
  "Abstract",
];

export default function ArtworksPage() {
  const [artworks, setArtworks] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchArtworks = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        search,
        category,
        sort,
        page: String(page),
        limit: "9",
      });

      const data = await apiFetch(`/api/artworks?${params.toString()}`);

      setArtworks(data.artworks || []);
      setTotalPages(data.pagination?.totalPages || 1);
    } catch (err) {
      setError(err.message || "Unable to load artworks.");
      setArtworks([]);
    } finally {
      setLoading(false);
    }
  }, [search, category, sort, page]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchArtworks();
  }, [fetchArtworks]);

  const handleSearch = (event) => {
    event.preventDefault();
    setPage(1);
  };

  return (
    <main className="min-h-screen bg-[#faf8f4] text-[#292722]">
      <Navbar />

      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
        <div className="mb-12 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#b76e52]">
            Discover something beautiful
          </p>
          <h1 className="mt-4 font-serif text-5xl">Explore Artworks</h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#777168]">
            Explore original creations from independent artists and find artwork
            that tells your story.
          </p>
        </div>

        <form
          onSubmit={handleSearch}
          className="mb-10 grid gap-4 rounded-xl border border-[#e9e4dc] bg-white p-5 md:grid-cols-[1fr_220px_190px_auto]"
        >
          <input
            type="search"
            placeholder="Search artworks or artists..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            className="w-full rounded-lg border border-[#e5ded4] px-4 py-3 text-sm outline-none focus:border-[#b76e52]"
          />

          <select
            value={category}
            onChange={(event) => {
              setCategory(event.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-[#e5ded4] bg-white px-4 py-3 text-sm outline-none focus:border-[#b76e52]"
          >
            {categories.map((item) => (
              <option key={item} value={item === "All Categories" ? "" : item}>
                {item}
              </option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(event) => {
              setSort(event.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-[#e5ded4] bg-white px-4 py-3 text-sm outline-none focus:border-[#b76e52]"
          >
            <option value="newest">Newest first</option>
            <option value="price-asc">Price: Low to high</option>
            <option value="price-desc">Price: High to low</option>
          </select>

          <button
            type="submit"
            className="rounded-lg bg-[#292722] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#b76e52]"
          >
            Search
          </button>
        </form>

        <div className="mb-7 flex items-center justify-between">
          <p className="text-sm text-[#898278]">
            {loading
              ? "Finding artworks..."
              : `${artworks.length} artworks displayed`}
          </p>
        </div>

        {loading ? (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div key={item} className="animate-pulse">
                <div className="h-[320px] rounded-lg bg-[#eae5dd]" />
                <div className="mt-5 h-4 w-2/3 rounded bg-[#eae5dd]" />
                <div className="mt-3 h-3 w-1/3 rounded bg-[#eae5dd]" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center">
            <p className="text-sm text-red-700">{error}</p>
            <button
              onClick={fetchArtworks}
              className="mt-4 rounded-full bg-[#292722] px-6 py-3 text-sm text-white"
            >
              Try again
            </button>
          </div>
        ) : artworks.length === 0 ? (
          <div className="rounded-xl border border-[#e9e4dc] bg-white px-6 py-20 text-center">
            <h2 className="font-serif text-2xl">No artworks found</h2>
            <p className="mt-3 text-sm text-[#898278]">
              Try another search or category.
            </p>
          </div>
        ) : (
          <div className="grid gap-9 sm:grid-cols-2 lg:grid-cols-3">
            {artworks.map((artwork) => (
              <Link
                href={`/artworks/${artwork._id}`}
                key={artwork._id}
                className="group"
              >
                <div className="h-[320px] overflow-hidden rounded-lg bg-[#eee9e1]">
                  <img
                    src={artwork.imageURL}
                    alt={artwork.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>

                <div className="flex items-start justify-between gap-4 pt-5">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-[#a49b8f]">
                      {artwork.category}
                    </p>
                    <h2 className="mt-2 font-serif text-xl transition group-hover:text-[#b76e52]">
                      {artwork.title}
                    </h2>
                    <p className="mt-1 text-sm text-[#898278]">
                      By {artwork.artist?.name || "Independent Artist"}
                    </p>
                  </div>

                  <p className="pt-5 text-sm font-semibold">
                    ৳{Number(artwork.price).toLocaleString()}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}

        {!loading && !error && totalPages > 1 && (
          <div className="mt-12 flex items-center justify-center gap-5">
            <button
              disabled={page <= 1}
              onClick={() => setPage((current) => current - 1)}
              className="rounded-full border border-[#d9d2c8] px-5 py-3 text-sm disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <span className="text-sm text-[#777168]">
              Page {page} of {totalPages}
            </span>

            <button
              disabled={page >= totalPages}
              onClick={() => setPage((current) => current + 1)}
              className="rounded-full border border-[#d9d2c8] px-5 py-3 text-sm disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </section>

      <Footer />
    </main>
  );
}
