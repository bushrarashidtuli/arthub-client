"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      setMenuOpen(false);
      router.push("/");
      router.refresh();
    } catch (error) {
      console.error(error);
    }
  };

  const linkClass =
    "block py-2 text-sm font-medium text-[#514d46] hover:text-[#b76e52]";

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[#e9e3d9] bg-[#faf8f4]/95 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link
          href="/"
          onClick={closeMenu}
          className="font-serif text-3xl font-bold text-[#292722]"
        >
          Art<span className="text-[#b76e52]">Hub.</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-7 text-sm font-medium text-[#514d46] md:flex">
          <Link href="/" className="hover:text-[#b76e52]">
            Home
          </Link>

          <Link href="/artworks" className="hover:text-[#b76e52]">
            Browse Artworks
          </Link>

          <Link href="/artists" className="hover:text-[#b76e52]">
            Artists
          </Link>

          {!loading && user?.role === "admin" && (
            <Link
              href="/dashboard/admin"
              className="font-semibold text-[#b76e52] hover:text-[#9f5c43]"
            >
              Admin Dashboard
            </Link>
          )}

          {!loading && user?.role === "artist" && (
            <>
              <Link
                href="/dashboard/artist"
                className="font-semibold text-[#b76e52] hover:text-[#9f5c43]"
              >
                Artist Dashboard
              </Link>

              <Link href="/artworks/add" className="hover:text-[#b76e52]">
                Add Artwork
              </Link>

              <Link href="/my-artworks" className="hover:text-[#b76e52]">
                My Artworks
              </Link>
            </>
          )}

          {!loading && user?.role === "user" && (
            <Link
              href="/dashboard/user"
              className="font-semibold text-[#b76e52] hover:text-[#9f5c43]"
            >
              My Dashboard
            </Link>
          )}

          <Link href="/about" className="hover:text-[#b76e52]">
            About
          </Link>
        </div>

        {/* Desktop Account Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {!loading && !user && (
            <>
              <Link
                href="/login"
                className="text-sm font-semibold text-[#514d46] hover:text-[#b76e52]"
              >
                Login
              </Link>

              <Link
                href="/register/artists"
                className="text-sm font-semibold text-[#b76e52] hover:text-[#9f5c43]"
              >
                Become an Artist
              </Link>

              <Link
                href="/register"
                className="rounded-full bg-[#b76e52] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#9f5c43]"
              >
                Join ArtHub
              </Link>
            </>
          )}

          {!loading && user && (
            <>
              <Link
                href="/profile"
                className="text-sm font-semibold text-[#514d46] hover:text-[#b76e52]"
              >
                {user.name}
              </Link>

              <button
                onClick={handleLogout}
                className="rounded-full border border-[#b76e52] px-4 py-2 text-sm font-semibold text-[#b76e52] hover:bg-[#b76e52] hover:text-white"
              >
                Logout
              </button>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={
            menuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={menuOpen}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#e9e3d9] text-2xl text-[#292722] hover:bg-[#f0ebe3] md:hidden"
        >
          {menuOpen ? "×" : "☰"}
        </button>
      </nav>

      {/* Mobile Navigation */}
      {menuOpen && (
        <div className="border-t border-[#e9e3d9] bg-[#faf8f4] px-6 py-4 md:hidden">
          <div className="mx-auto max-w-7xl space-y-1">
            <Link href="/" onClick={closeMenu} className={linkClass}>
              Home
            </Link>

            <Link href="/artworks" onClick={closeMenu} className={linkClass}>
              Browse Artworks
            </Link>

            <Link href="/artists" onClick={closeMenu} className={linkClass}>
              Artists
            </Link>

            {!loading && user?.role === "admin" && (
              <Link
                href="/dashboard/admin"
                onClick={closeMenu}
                className="block py-2 text-sm font-semibold text-[#b76e52]"
              >
                Admin Dashboard
              </Link>
            )}

            {!loading && user?.role === "artist" && (
              <>
                <Link
                  href="/dashboard/artist"
                  onClick={closeMenu}
                  className="block py-2 text-sm font-semibold text-[#b76e52]"
                >
                  Artist Dashboard
                </Link>

                <Link
                  href="/artworks/add"
                  onClick={closeMenu}
                  className={linkClass}
                >
                  Add Artwork
                </Link>

                <Link
                  href="/my-artworks"
                  onClick={closeMenu}
                  className={linkClass}
                >
                  My Artworks
                </Link>
              </>
            )}

            {!loading && user?.role === "user" && (
              <Link
                href="/dashboard/user"
                onClick={closeMenu}
                className="block py-2 text-sm font-semibold text-[#b76e52]"
              >
                My Dashboard
              </Link>
            )}

            <Link href="/about" onClick={closeMenu} className={linkClass}>
              About
            </Link>

            <div className="my-3 border-t border-[#e9e3d9]" />

            {!loading && !user && (
              <div className="flex flex-col gap-3 py-2">
                <Link href="/login" onClick={closeMenu} className={linkClass}>
                  Login
                </Link>

                <Link
                  href="/register/artists"
                  onClick={closeMenu}
                  className="w-fit rounded-full border border-[#b76e52] px-5 py-2.5 text-sm font-semibold text-[#b76e52] hover:bg-[#f3eee7]"
                >
                  Become an Artist
                </Link>

                <Link
                  href="/register"
                  onClick={closeMenu}
                  className="w-fit rounded-full bg-[#b76e52] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#9f5c43]"
                >
                  Join ArtHub
                </Link>
              </div>
            )}

            {!loading && user && (
              <div className="flex flex-col gap-3 py-2">
                <Link href="/profile" onClick={closeMenu} className={linkClass}>
                  {user.name} — Profile
                </Link>

                <button
                  onClick={handleLogout}
                  className="w-fit rounded-full border border-[#b76e52] px-5 py-2 text-sm font-semibold text-[#b76e52] hover:bg-[#b76e52] hover:text-white"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
