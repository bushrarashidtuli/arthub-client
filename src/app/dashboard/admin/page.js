
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";

export default function AdminDashboard() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [stats, setStats] = useState(null);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await apiFetch("/api/admin/dashboard");

        setStats(data.stats || {});
        setRecentTransactions(data.stats?.recentTransactions || []);
      } catch (err) {
        setError(err.message || "Unable to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [user, authLoading, router]);

  if (authLoading || loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#faf8f4]">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#e9e3d9] border-t-[#b76e52]" />
          <p className="mt-4 text-sm text-[#777168]">
            Loading admin dashboard...
          </p>
        </div>
      </main>
    );
  }

  if (!user || user.role !== "admin") return null;

  const statCards = [
    { label: "Total Users", value: stats?.totalUsers ?? 0 },
    { label: "Total Artists", value: stats?.totalArtists ?? 0 },
    { label: "Total Artworks", value: stats?.totalArtworks ?? 0 },
    { label: "Published Artworks", value: stats?.publishedArtworks ?? 0 },
    { label: "Total Transactions", value: stats?.totalTransactions ?? 0 },
    { label: "Completed Transactions", value: stats?.completedTransactions ?? 0 },
  ];

  return (
    <main className="min-h-screen bg-[#faf8f4] px-5 py-12 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#b76e52]">
            Administration
          </p>
          <h1 className="mt-3 font-serif text-4xl text-[#292722] sm:text-5xl">
            Admin Dashboard
          </h1>
          <p className="mt-3 text-[#777168]">
            Welcome, {user.name}. Manage ArtHub and monitor marketplace activity.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {statCards.map((card) => (
            <div
              key={card.label}
              className="rounded-2xl border border-[#e9e3d9] bg-white p-6 shadow-sm"
            >
              <p className="text-sm text-[#777168]">{card.label}</p>
              <p className="mt-3 font-serif text-4xl text-[#292722]">
                {card.value}
              </p>
            </div>
          ))}
        </section>

        <section className="mt-6 grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-[#e9e3d9] bg-white p-6">
            <p className="text-sm text-[#777168]">Total Revenue</p>
            <p className="mt-3 font-serif text-4xl text-[#b76e52]">
              ৳{Number(stats?.totalRevenue || 0).toLocaleString("en-BD")}
            </p>
            <p className="mt-2 text-xs text-[#999188]">
              Revenue from completed transactions
            </p>
          </div>

          <div className="rounded-2xl border border-[#e9e3d9] bg-white p-6">
            <h2 className="font-serif text-2xl text-[#292722]">
              Management
            </h2>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href="/dashboard/admin/users"
                className="rounded-full bg-[#292722] px-5 py-3 text-sm text-white transition hover:bg-[#454139]"
              >
                Manage Users
              </Link>
              <Link
                href="/dashboard/admin/artworks"
                className="rounded-full bg-[#b76e52] px-5 py-3 text-sm text-white transition hover:bg-[#9f5d44]"
              >
                Manage Artworks
              </Link>
              <Link
                href="/dashboard/admin/transactions"
                className="rounded-full border border-[#d8cfc2] px-5 py-3 text-sm text-[#292722] transition hover:bg-[#faf8f4]"
              >
                Transactions
              </Link>
            </div>
          </div>
        </section>

        <section className="mt-10 rounded-2xl border border-[#e9e3d9] bg-white p-6 sm:p-8">
          <div className="mb-6">
            <h2 className="font-serif text-2xl text-[#292722]">
              Recent Transactions
            </h2>
            <p className="mt-1 text-sm text-[#777168]">
              Latest activity across the marketplace
            </p>
          </div>

          {recentTransactions.length === 0 ? (
            <p className="rounded-xl bg-[#faf8f4] p-6 text-center text-sm text-[#777168]">
              No transactions available yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#e9e3d9] text-[#777168]">
                    <th className="px-4 py-3 font-medium">Buyer</th>
                    <th className="px-4 py-3 font-medium">Artwork</th>
                    <th className="px-4 py-3 font-medium">Amount</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentTransactions.map((transaction) => (
                    <tr
                      key={transaction._id}
                      className="border-b border-[#f0ece5] last:border-0"
                    >
                      <td className="px-4 py-4 text-[#292722]">
                        {transaction.buyer?.name || "Unknown"}
                      </td>
                      <td className="px-4 py-4 text-[#514d46]">
                        {transaction.artwork?.title || transaction.type || "—"}
                      </td>
                      <td className="px-4 py-4 text-[#292722]">
                        {transaction.currency === "BDT" ? "৳" : ""}
                        {Number(transaction.amount || 0).toLocaleString()}
                        {transaction.currency && transaction.currency !== "BDT"
                          ? ` ${transaction.currency}`
                          : ""}
                      </td>
                      <td className="px-4 py-4">
                        <span className="rounded-full bg-[#f3eee7] px-3 py-1 text-xs capitalize text-[#77634f]">
                          {transaction.status || "Unknown"}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-[#777168]">
                        {transaction.createdAt
                          ? new Date(transaction.createdAt).toLocaleDateString()
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
