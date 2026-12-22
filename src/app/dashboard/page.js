
"use client";

import { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function DashboardRedirect() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (user.role === "admin") {
      router.replace("/dashboard/admin");
    } else if (user.role === "artist") {
      router.replace("/dashboard/artist");
    } else {
      router.replace("/dashboard/user");
    }
  }, [user, loading, router]);

  if (loading || user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#faf8f4]">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#e9e3d9] border-t-[#b76e52]" />
          <p className="mt-4 text-sm text-[#777168]">
            Preparing your ArtHub dashboard...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#faf8f4]">
      <div className="text-center">
        <h1 className="font-serif text-3xl text-[#292722]">
          Welcome to ArtHub
        </h1>
        <Link
          href="/login"
          className="mt-5 inline-block rounded-full bg-[#b76e52] px-6 py-3 text-white"
        >
          Login
        </Link>
      </div>
    </main>
  );
}
