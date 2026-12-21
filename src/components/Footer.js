
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-auto bg-[#292722] px-6 py-12 text-[#f5f0e8]">
      <div className="mx-auto grid max-w-7xl gap-10 sm:grid-cols-2 md:grid-cols-3">
        <div>
          <h2 className="font-serif text-3xl font-bold">
            Art<span className="text-[#d69a7e]">Hub.</span>
          </h2>
          <p className="mt-4 max-w-sm text-sm leading-7 text-[#c7c0b5]">
            A place where creativity meets discovery. Explore original art and
            connect with artists from around the world.
          </p>
        </div>

        <div>
          <h3 className="mb-4 font-semibold">Explore</h3>
          <div className="flex flex-col gap-3 text-sm text-[#c7c0b5]">
            <Link href="/" className="hover:text-white">Home</Link>
            <Link href="/artworks" className="hover:text-white">Browse Artworks</Link>
            <Link href="/artists" className="hover:text-white">Artists</Link>
          </div>
        </div>

        <div>
          <h3 className="mb-4 font-semibold">Your ArtHub</h3>
          <div className="flex flex-col gap-3 text-sm text-[#c7c0b5]">
            <Link href="/login" className="hover:text-white">Sign in</Link>
            <Link href="/register" className="hover:text-white">Create account</Link>
            <Link href="/profile" className="hover:text-white">My profile</Link>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-10 max-w-7xl border-t border-white/15 pt-6 text-center text-xs text-[#aaa297]">
        © {new Date().getFullYear()} ArtHub. All rights reserved.
      </div>
    </footer>
  );
}
