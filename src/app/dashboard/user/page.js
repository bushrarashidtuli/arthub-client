"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";

export default function UserDashboard() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (user.role !== "user") {
      router.replace("/dashboard");
      return;
    }

    const fetchPurchases = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await apiFetch("/api/payments/history");
        setPurchases(data.purchases || []);
      } catch (err) {
        setError(err.message || "Unable to load your purchase history.");
      } finally {
        setLoading(false);
      }
    };

    fetchPurchases();
  }, [user, authLoading, router]);

  if (authLoading || loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#faf8f4]">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#e9e3d9] border-t-[#b76e52]" />
          <p className="mt-4 text-sm text-[#777168]">
            Loading your dashboard...
          </p>
        </div>
      </main>
    );
  }

  if (!user || user.role !== "user") return null;

  const subscription = user.subscription || "Free";

  const purchaseLimit =
    subscription === "Premium"
      ? "Unlimited"
      : subscription === "Pro"
        ? "9"
        : "3";

  const remainingPurchases =
    purchaseLimit === "Unlimited"
      ? "Unlimited"
      : Math.max(Number(purchaseLimit) - purchases.length, 0);

  return (
    <main className="min-h-screen bg-[#faf8f4] px-5 py-12 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#b76e52]">
            Your ArtHub Space
          </p>

          <h1 className="mt-3 font-serif text-4xl text-[#292722] sm:text-5xl">
            Welcome, {user.name}
          </h1>

          <p className="mt-3 text-[#777168]">
            Discover art, manage your purchases, and enjoy your collection.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl border border-[#e9e3d9] bg-white p-6 shadow-sm">
            <p className="text-sm text-[#777168]">Current Subscription</p>
            <p className="mt-3 font-serif text-3xl text-[#b76e52]">
              {subscription}
            </p>
            <Link
              href="/subscription"
              className="mt-4 inline-block text-sm font-medium text-[#292722] hover:text-[#b76e52]"
            >
              Explore Plans →
            </Link>
          </div>

          <div className="rounded-2xl border border-[#e9e3d9] bg-white p-6 shadow-sm">
            <p className="text-sm text-[#777168]">Total Purchases</p>
            <p className="mt-3 font-serif text-4xl text-[#292722]">
              {purchases.length}
            </p>
          </div>

          <div className="rounded-2xl border border-[#e9e3d9] bg-white p-6 shadow-sm">
            <p className="text-sm text-[#777168]">
              Remaining Purchase Allowance
            </p>
            <p className="mt-3 font-serif text-4xl text-[#292722]">
              {remainingPurchases}
            </p>
            <p className="mt-2 text-xs text-[#999188]">
              Based on your current subscription
            </p>
          </div>
        </section>

        <section className="mt-10 rounded-2xl border border-[#e9e3d9] bg-white p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-serif text-3xl text-[#292722]">
                Your Purchases
              </h2>
              <p className="mt-2 text-sm text-[#777168]">
                Keep track of the artworks you&apos;ve purchased.
              </p>
            </div>

            <Link
              href="/artworks"
              className="inline-flex w-fit rounded-full bg-[#b76e52] px-6 py-3 text-sm text-white transition hover:bg-[#9f5d44]"
            >
              Discover Artworks
            </Link>
          </div>

          {purchases.length === 0 ? (
            <div className="mt-8 rounded-xl bg-[#faf8f4] px-6 py-12 text-center">
              <h3 className="font-serif text-2xl text-[#292722]">
                Your collection is waiting
              </h3>
              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#777168]">
                You haven&apos;t purchased any artworks yet. Explore the
                marketplace and find a piece that speaks to you.
              </p>
              <Link
                href="/artworks"
                className="mt-6 inline-block rounded-full bg-[#292722] px-6 py-3 text-sm text-white transition hover:bg-[#454139]"
              >
                Browse Artworks
              </Link>
            </div>
          ) : (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {purchases.map((purchase) => {
                const artwork = purchase.artwork;

                if (!artwork) return null;

                return (
                  <article
                    key={purchase._id}
                    className="overflow-hidden rounded-2xl border border-[#e9e3d9] bg-white"
                  >
                    <img
                      src={artwork.imageURL}
                      alt={artwork.title}
                      className="h-56 w-full object-cover"
                    />

                    <div className="p-5">
                      <h3 className="font-serif text-xl text-[#292722]">
                        {artwork.title}
                      </h3>

                      <p className="mt-2 text-sm text-[#777168]">
                        {artwork.category}
                      </p>

                      <div className="mt-4 flex items-center justify-between">
                        <p className="font-medium text-[#b76e52]">
                          {purchase.transaction?.currency === "BDT" ? "৳" : ""}
                          {Number(
                            purchase.transaction?.amount || artwork.price || 0,
                          ).toLocaleString()}
                          {purchase.transaction?.currency &&
                          purchase.transaction.currency !== "BDT"
                            ? ` ${purchase.transaction.currency}`
                            : ""}
                        </p>

                        <Link
                          href={`/artworks/${artwork._id}`}
                          className="text-sm font-medium text-[#292722] hover:text-[#b76e52]"
                        >
                          View Details →
                        </Link>
                      </div>

                      <p className="mt-3 text-xs text-[#999188]">
                        Purchased{" "}
                        {purchase.createdAt
                          ? new Date(purchase.createdAt).toLocaleDateString()
                          : "recently"}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section className="mt-8 flex flex-col justify-between gap-5 rounded-2xl bg-[#292722] p-7 sm:flex-row sm:items-center sm:p-9">
          <div>
            <h2 className="font-serif text-2xl text-white">
              Complete your ArtHub profile
            </h2>
            <p className="mt-2 text-sm text-[#d0c9be]">
              Keep your account information up to date.
            </p>
          </div>

          <Link
            href="/profile"
            className="inline-flex w-fit rounded-full bg-[#b76e52] px-6 py-3 text-sm text-white transition hover:bg-[#9f5d44]"
          >
            Edit Profile
          </Link>
        </section>
      </div>
    </main>
  );
}
