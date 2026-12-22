import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";

const artworks = [
  {
    title: "Quiet Reflections",
    artist: "Elena Morris",
    category: "Abstract",
    price: "$320",
    image:
      "https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=700&q=85",
  },
  {
    title: "The Golden Hour",
    artist: "James Carter",
    category: "Landscape",
    price: "$450",
    image:
      "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=700&q=85",
  },
  {
    title: "Fragments of Life",
    artist: "Sofia Bennett",
    category: "Contemporary",
    price: "$280",
    image:
      "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=700&q=85",
  },
];

const categories = [
  "Abstract",
  "Photography",
  "Painting",
  "Sculpture",
  "Digital Art",
  "Illustration",
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#faf8f4] text-[#25231f]">
      {/* Navigation */}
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
            with independent artists, and bring something meaningful into your
            space.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              href="/artworks"
              className="rounded-full bg-[#b76e52] px-7 py-4 text-sm font-semibold text-white transition hover:bg-[#99583f]"
            >
              Explore artworks ↗
            </Link>
            <a
              href="/register"
              className="rounded-full border border-[#d9d2c8] px-7 py-4 text-sm font-semibold transition hover:border-[#b76e52]"
            >
              Become an artist
            </a>
          </div>

          <div className="mt-14 flex gap-10 border-t border-[#e9e4dc] pt-7">
            <div>
              <p className="font-serif text-3xl">1,200+</p>
              <p className="mt-1 text-xs text-[#898278]">Original artworks</p>
            </div>
            <div>
              <p className="font-serif text-3xl">350+</p>
              <p className="mt-1 text-xs text-[#898278]">Independent artists</p>
            </div>
            <div>
              <p className="font-serif text-3xl">25+</p>
              <p className="mt-1 text-xs text-[#898278]">Art categories</p>
            </div>
          </div>
        </div>

        <div className="relative">
          <div
            className="h-[430px] overflow-hidden rounded-t-[180px] rounded-b-xl bg-cover bg-center shadow-xl sm:h-[540px]"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=1200&q=90')",
            }}
            role="img"
            aria-label="Colorful contemporary abstract artwork"
          />
          <div className="absolute -bottom-5 -left-3 rounded-xl bg-white p-5 shadow-lg sm:-left-8">
            <p className="text-xs uppercase tracking-widest text-[#a49b8f]">
              Curated with love
            </p>
            <p className="mt-1 font-serif text-lg">Art for every story.</p>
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
              <h2 className="mt-2 font-serif text-3xl">Browse by category</h2>
            </div>
            <Link
              href="/artworks"
              className="text-sm font-semibold text-[#b76e52] hover:underline"
            >
              View all artworks ↗
            </Link>
          </div>

          <div className="flex flex-wrap gap-3">
            {categories.map((category) => (
              <a
                key={category}
                href={`/artworks?category=${encodeURIComponent(category)}`}
                className="rounded-full border border-[#dcd4c9] bg-[#faf8f4] px-6 py-3 text-sm transition hover:border-[#b76e52] hover:bg-[#b76e52] hover:text-white"
              >
                {category}
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Featured artworks */}
      <section className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b76e52]">
              Handpicked for you
            </p>
            <h2 className="mt-2 font-serif text-4xl">Featured artworks</h2>
            <p className="mt-3 text-sm text-[#898278]">
              Discover pieces that deserve a place in your world.
            </p>
          </div>
          <Link
            href="/artworks"
            className="text-sm font-semibold text-[#b76e52] hover:underline"
          >
            Explore collection ↗
          </Link>
        </div>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {artworks.map((artwork) => (
            <article key={artwork.title} className="group">
              <div
                className="h-[340px] overflow-hidden rounded-lg bg-cover bg-center transition duration-500 group-hover:shadow-lg"
                style={{ backgroundImage: `url('${artwork.image}')` }}
                role="img"
                aria-label={artwork.title}
              />
              <div className="flex items-start justify-between pt-5">
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#a49b8f]">
                    {artwork.category}
                  </p>
                  <h3 className="mt-2 font-serif text-xl">{artwork.title}</h3>
                  <p className="mt-1 text-sm text-[#898278]">
                    By {artwork.artist}
                  </p>
                </div>
                <p className="pt-5 text-sm font-semibold">{artwork.price}</p>
              </div>
            </article>
          ))}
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
              Share your work with a community that values creativity. Create
              your artist profile and start building your collection.
            </p>
          </div>
          <a
            href="/register"
            className="shrink-0 rounded-full bg-[#b76e52] px-8 py-4 text-sm font-semibold transition hover:bg-[#99583f]"
          >
            Start selling your art ↗
          </a>
        </div>
      </section>

      {/* Footer */}
      <Footer />
    </main>
  );
}
