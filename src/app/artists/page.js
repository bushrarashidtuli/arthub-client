
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { apiFetch } from "@/lib/api";

export default function ArtistsPage() {
  const [artists, setArtists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchArtists = async () => {
      try {
        const data = await apiFetch("/api/artworks/artists");
        setArtists(data.artists || []);
      } catch (err) {
        setError(err.message || "Unable to load artists.");
      } finally {
        setLoading(false);
      }
    };

    fetchArtists();
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-[#faf8f4]">
      <Navbar />

      <main className="flex-1">
        <section className="border-b border-[#e9e3d9] px-5 py-20 text-center sm:py-24">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#b76e52]">
            The creative community
          </p>

          <h1 className="mt-4 font-serif text-4xl text-[#292722] sm:text-5xl">
            Meet Our Artists
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#777168] sm:text-base">
            Discover the talented creators behind ArtHub.
            Explore their creative journeys and find the people
            bringing extraordinary ideas to life.
          </p>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b76e52]">
                Our community
              </p>

              <h2 className="mt-2 font-serif text-3xl text-[#292722]">
                Creative minds
              </h2>
            </div>

            {!loading && !error && (
              <p className="text-sm text-[#777168]">
                {artists.length} {artists.length === 1 ? "artist" : "artists"}
              </p>
            )}
          </div>

          {loading && (
            <div className="py-20 text-center">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#e9e3d9] border-t-[#b76e52]" />
              <p className="mt-5 text-sm text-[#777168]">
                Discovering our artists...
              </p>
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center">
              <p className="text-sm text-red-700">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="mt-4 rounded-full bg-[#292722] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#45413a]"
              >
                Try again
              </button>
            </div>
          )}

          {!loading && !error && artists.length === 0 && (
            <div className="rounded-2xl border border-[#e9e3d9] bg-white px-6 py-16 text-center">
              <p className="font-serif text-2xl text-[#292722]">
                Our artist community is growing.
              </p>
              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#777168]">
                No artists have registered yet. Be among the first
                creators to join ArtHub and share your creativity.
              </p>

              <Link
                href="/register"
                className="mt-7 inline-block rounded-full bg-[#b76e52] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#9f5c43]"
              >
                Join as an artist
              </Link>
            </div>
          )}

          {!loading && !error && artists.length > 0 && (
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {artists.map((artist) => (
                <article
                  key={artist._id}
                  className="overflow-hidden rounded-2xl border border-[#e9e3d9] bg-white p-7 text-center transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                >
                  {artist.photoURL ? (
                    <img
                      src={artist.photoURL}
                      alt={artist.name}
                      className="mx-auto h-24 w-24 rounded-full border-4 border-[#faf8f4] object-cover"
                    />
                  ) : (
                    <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[#f1e8df] font-serif text-3xl text-[#b76e52]">
                      {artist.name?.charAt(0)?.toUpperCase() || "A"}
                    </div>
                  )}

                  <h3 className="mt-5 font-serif text-2xl text-[#292722]">
                    {artist.name}
                  </h3>

                  <p className="mt-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#b76e52]">
                    ArtHub Artist
                  </p>

                  <div className="mt-6 border-t border-[#eee9e1] pt-5">
                    <p className="text-2xl font-semibold text-[#292722]">
                      {artist.artworkCount}
                    </p>
                    <p className="mt-1 text-xs text-[#777168]">
                      {artist.artworkCount === 1 ? "Artwork" : "Artworks"} published
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
