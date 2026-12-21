
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await logout();
      router.push("/");
      router.refresh();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[#e9e3d9] bg-[#faf8f4]/95 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className="font-serif text-3xl font-bold text-[#292722]">
          Art<span className="text-[#b76e52]">Hub.</span>
        </Link>

        <div className="hidden items-center gap-7 text-sm font-medium text-[#514d46] md:flex">
          <Link href="/" className="hover:text-[#b76e52]">Home</Link>
          <Link href="/artworks" className="hover:text-[#b76e52]">Browse Artworks</Link>
          <Link href="/artists" className="hover:text-[#b76e52]">Artists</Link>
          <Link href="/about" className="hover:text-[#b76e52]">About</Link>
        </div>

        <div className="flex items-center gap-3">
          {!loading && !user && (
            <>
              <Link href="/login" className="text-sm font-semibold text-[#514d46] hover:text-[#b76e52]">
                Login
              </Link>
              <Link href="/register" className="rounded-full bg-[#b76e52] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#9f5c43]">
                Join ArtHub
              </Link>
            </>
          )}

          {!loading && user && (
            <>
              <Link href="/profile" className="text-sm font-semibold text-[#514d46] hover:text-[#b76e52]">
                {user.name}
              </Link>
              <button onClick={handleLogout} className="rounded-full border border-[#b76e52] px-4 py-2 text-sm font-semibold text-[#b76e52] hover:bg-[#b76e52] hover:text-white">
                Logout
              </button>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
