
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { apiFetch } from "@/lib/api";

const categories = [
  { name: "Painting", symbol: "✳" },
  { name: "Photography", symbol: "◉" },
  { name: "Digital Art", symbol: "✦" },
  { name: "Sculpture", symbol: "◇" },
  { name: "Illustration", symbol: "✎" },
  { name: "Abstract", symbol: "〰" },
];

const heroImages = [
  "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=1200&q=90",
  "https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=1200&q=90",
  "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=1200&q=90",
];

export default function Home() {
  const [artworks, setArtworks] = useState([]);
  const [artists, setArtists] = useState([]);
  const [artworksLoading, setArtworksLoading] = useState(true);
  const [artistsLoading, setArtistsLoading] = useState(true);
  const [artworksError, setArtworksError] = useState("");
  const [artistsError, setArtistsError] = useState("");
  const [heroIndex, setHeroIndex] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadArtworks() {
      try {
        const data = await apiFetch("/api/artworks?limit=6&sort=newest");

        if (active) {
          setArtworks(data.artworks || []);
        }
      } catch (error) {
        if (active) {
          setArtworksError(
            error.message || "Unable to load featured artworks."
          );
        }
      } finally {
        if (active) setArtworksLoading(false);
      }
    }

    async function loadArtists() {
      try {
        const data = await apiFetch("/api/artworks/artists");

        if (active) {
          const sortedArtists = [...(data.artists || [])]
            .sort(
              (a, b) =>
                (b.salesCount || 0) - (a.salesCount || 0)
            )
            .slice(0, 3);

          setArtists(sortedArtists);
        }
      } catch (error) {
        if (active) {
          setArtistsError(
            error.message || "Unable to load featured artists."
          );
        }
      } finally {
        if (active) setArtistsLoading(false);
      }
    }

    loadArtworks();
    loadArtists();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroIndex((current) => (current + 1) % heroImages.length);
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  return (
    <main className="min-h-screen overflow-hidden bg-[#faf8f4] text-[#25231f]">
      <Navbar />

      {/* Hero */}
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 lg:grid-cols-2 lg:px-10 lg:py-24">
        <div>
          <p className="mb-6 text-xs font-semibold uppercase tracking-[0.28em] text-[#b76e52]">
            Art lives here
          </p>

          <h1 className="max-w-xl font-serif text-5xl leading-[1.12] tracking-tight sm:text-6xl lg:text-7xl">
            Discover art.
            <br />
            <span className="italic text-[#b76e52]">Find your</span>
            <br />
            inspiration.
          </h1>

          <p className="mt-7 max-w-lg text-base leading-8 text-[#777168]">
            A home for original creativity. Explore unique artworks, connect
            with independent artists, and bring something meaningful into
            your space.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              href="/artworks"
              className="rounded-full bg-[#b76e52] px-7 py-4 text-sm font-semibold text-white transition hover:-translate-y-1 hover:bg-[#99583f]"
            >
              Browse Artworks ↗
            </Link>

            <Link
              href="/register/artists"
              className="rounded-full border border-[#d9d2c8] px-7 py-4 text-sm font-semibold transition hover:border-[#b76e52]"
            >
              Become an Artist
            </Link>
          </div>

          <div className="mt-14 flex gap-10 border-t border-[#e9e4dc] pt-7">
            <div>
              <p className="font-serif text-3xl">
                {artworksLoading ? "—" : artworks.length}
              </p>
              <p className="mt-1 text-xs text-[#898278]">
                Featured artworks
              </p>
            </div>

            <div>
              <p className="font-serif text-3xl">
                {artistsLoading ? "—" : artists.length}
              </p>
              <p className="mt-1 text-xs text-[#898278]">
                Featured artists
              </p>
            </div>

            <div>
              <p className="font-serif text-3xl">6</p>
              <p className="mt-1 text-xs text-[#898278]">
                Art categories
              </p>
            </div>
          </div>
        </div>

        <div className="relative">
          <div className="relative h-[430px] overflow-hidden rounded-t-[180px] rounded-b-xl bg-[#eae3d9] shadow-xl sm:h-[540px]">
            {heroImages.map((image, index) => (
              <img
                key={image}
                src={image}
                alt="Contemporary artwork gallery"
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
                  heroIndex === index ? "opacity-100" : "opacity-0"
                }`}
              />
            ))}
          </div>

          <div className="absolute -bottom-5 -left-3 rounded-xl bg-white p-5 shadow-lg sm:-left-8">
            <p className="text-xs uppercase tracking-widest text-[#a49b8f]">
              Curated with love
            </p>
            <p className="mt-1 font-serif text-lg">
              Art for every story.
            </p>
          </div>

          <div className="absolute right-5 top-5 flex gap-2">
            {heroImages.map((_, index) => (
              <button
                key={index}
                type="button"
                onClick={() => setHeroIndex(index)}
                aria-label={`Show hero image ${index + 1}`}
                aria-pressed={heroIndex === index}
                className={`h-2 rounded-full transition-all ${
                  heroIndex === index
                    ? "w-8 bg-white"
                    : "w-2 bg-white/60"
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="border-y border-[#e9e4dc] bg-[#f2eee7]">
        <div className="mx-auto max-w-7xl px-6 py-12 lg:px-10">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b76e52]">
                Explore your taste
              </p>
              <h2 className="mt-2 font-serif text-3xl">
                Browse by category
              </h2>
            </div>

            <Link
              href="/artworks"
              className="text-sm font-semibold text-[#b76e52] hover:underline"
            >
              View all artworks ↗
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {categories.map((category) => (
              <Link
                key={category.name}
                href={`/artworks?category=${encodeURIComponent(category.name)}`}
                className="group flex min-h-28 flex-col justify-between rounded-xl border border-[#dcd4c9] bg-[#faf8f4] p-5 transition duration-300 hover:-translate-y-1 hover:border-[#b76e52] hover:bg-[#b76e52] hover:text-white"
              >
                <span className="text-2xl text-[#b76e52] transition group-hover:text-white">
                  {category.symbol}
                </span>

                <span className="text-sm font-medium">
                  {category.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Latest artworks */}
      <section className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b76e52]">
              Fresh from our artists
            </p>

            <h2 className="mt-2 font-serif text-4xl">
              Latest artworks
            </h2>

            <p className="mt-3 text-sm text-[#898278]">
              Discover the newest creations from our community.
            </p>
          </div>

          <Link
            href="/artworks"
            className="text-sm font-semibold text-[#b76e52] hover:underline"
          >
            Explore collection ↗
          </Link>
        </div>

        {artworksLoading ? (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div key={item} className="animate-pulse">
                <div className="h-[320px] rounded-lg bg-[#eae5dd]" />
                <div className="mt-5 h-4 w-2/3 rounded bg-[#eae5dd]" />
                <div className="mt-3 h-3 w-1/3 rounded bg-[#eae5dd]" />
              </div>
            ))}
          </div>
        ) : artworksError ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center">
            <p className="text-sm text-red-700">{artworksError}</p>
          </div>
        ) : artworks.length === 0 ? (
          <div className="rounded-xl border border-[#e9e4dc] bg-white px-6 py-16 text-center">
            <h3 className="font-serif text-2xl">
              New art is on its way
            </h3>
            <p className="mt-3 text-sm text-[#898278]">
              There are no published artworks to feature yet.
            </p>
            <Link
              href="/artworks"
              className="mt-5 inline-block text-sm font-semibold text-[#b76e52]"
            >
              Explore the marketplace ↗
            </Link>
          </div>
        ) : (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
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
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                </div>

                <div className="flex items-start justify-between gap-4 pt-5">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-[#a49b8f]">
                      {artwork.category}
                    </p>

                    <h3 className="mt-2 font-serif text-xl transition group-hover:text-[#b76e52]">
                      {artwork.title}
                    </h3>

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
      </section>

      {/* Top artists */}
      <section className="border-y border-[#e9e4dc] bg-[#f2eee7]">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b76e52]">
                Meet the creators
              </p>

              <h2 className="mt-2 font-serif text-4xl">
                Top artists
              </h2>

              <p className="mt-3 text-sm text-[#898278]">
                Celebrating the artists whose work people love.
              </p>
            </div>

            <Link
              href="/artists"
              className="text-sm font-semibold text-[#b76e52] hover:underline"
            >
              Meet all artists ↗
            </Link>
          </div>

          {artistsLoading ? (
            <div className="grid gap-6 sm:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-48 animate-pulse rounded-xl bg-[#e5ded4]"
                />
              ))}
            </div>
          ) : artistsError ? (
            <p className="rounded-xl bg-white p-10 text-center text-sm text-red-700">
              {artistsError}
            </p>
          ) : artists.length === 0 ? (
            <p className="rounded-xl bg-white p-10 text-center text-sm text-[#898278]">
              Our artist community is growing. Check back soon!
            </p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-3">
              {artists.map((artist, index) => (
                <Link
                  key={artist._id}
                  href="/artists"
                  className="group flex items-center gap-5 rounded-xl border border-[#e4ddd3] bg-[#faf8f4] p-6 transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#e8d8cc] font-serif text-2xl text-[#99583f]">
                    {artist.photoURL ? (
                      <img
                        src={artist.photoURL}
                        alt={artist.name}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      artist.name?.charAt(0)?.toUpperCase() || "A"
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs uppercase tracking-wider text-[#b76e52]">
                      Artist #{index + 1}
                    </p>

                    <h3 className="mt-1 truncate font-serif text-xl group-hover:text-[#b76e52]">
                      {artist.name}
                    </h3>

                    <p className="mt-1 text-xs text-[#898278]">
                      {artist.salesCount || 0} sales · {artist.artworkCount || 0} artworks
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Artist invitation */}
      <section className="bg-[#292722] text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-6 py-16 md:flex-row md:items-center lg:px-10 lg:py-20">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#d69a7e]">
              Your creativity belongs here
            </p>

            <h2 className="mt-4 max-w-xl font-serif text-4xl leading-tight sm:text-5xl">
              Make space for your art.
            </h2>

            <p className="mt-4 max-w-lg text-sm leading-7 text-[#c2bdb4]">
              Share your work with a community that values creativity.
              Create your artist profile and start building your collection.
            </p>
          </div>

          <Link
            href="/register/artists"
            className="shrink-0 rounded-full bg-[#b76e52] px-8 py-4 text-sm font-semibold transition hover:-translate-y-1 hover:bg-[#99583f]"
          >
            Start selling your art ↗
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  );
}
