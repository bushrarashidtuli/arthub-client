
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";

export default function ArtistDashboard() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [summary, setSummary] = useState({
    totalSales: 0,
    totalRevenue: 0,
  });
  const [artworks, setArtworks] = useState([]);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (user.role !== "artist") {
      router.replace("/dashboard");
      return;
    }

    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const [salesData, artworkData] = await Promise.all([
          apiFetch("/api/payments/artist/sales"),
          apiFetch("/api/artworks/my-artworks"),
        ]);

        setSummary(
          salesData.summary || {
            totalSales: 0,
            totalRevenue: 0,
          }
        );

        setSales(salesData.sales || []);
        setArtworks(artworkData.artworks || []);
      } catch (err) {
        setError(err.message || "Unable to load artist dashboard.");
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
            Loading artist dashboard...
          </p>
        </div>
      </main>
    );
  }

  if (!user || user.role !== "artist") return null;

  const statCards = [
    { label: "My Artworks", value: artworks.length },
    { label: "Completed Sales", value: summary.totalSales },
    {
      label: "Total Revenue",
      value: `৳${Number(summary.totalRevenue || 0).toLocaleString("en-BD")}`,
    },
  ];

  return (
    <main className="min-h-screen bg-[#faf8f4] px-5 py-12 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#b76e52]">
              Artist Studio
            </p>
            <h1 className="mt-3 font-serif text-4xl text-[#292722] sm:text-5xl">
              Welcome, {user.name}
            </h1>
            <p className="mt-3 text-[#777168]">
              Manage your collection and follow your artwork sales.
            </p>
          </div>

          <Link
            href="/artworks/add"
            className="inline-flex w-fit rounded-full bg-[#b76e52] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#9f5d44]"
          >
            + Add New Artwork
          </Link>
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

        <section className="mt-10">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="font-serif text-3xl text-[#292722]">
                My Collection
              </h2>
              <p className="mt-1 text-sm text-[#777168]">
                Your published and unpublished artworks
              </p>
            </div>

            <Link
              href="/my-artworks"
              className="text-sm font-medium text-[#b76e52] hover:underline"
            >
              View All
            </Link>
          </div>

          {artworks.length === 0 ? (
            <div className="rounded-2xl border border-[#e9e3d9] bg-white p-10 text-center">
              <h3 className="font-serif text-2xl text-[#292722]">
                Your collection starts here
              </h3>
              <p className="mt-3 text-sm text-[#777168]">
                Publish your first artwork to share it with the ArtHub community.
              </p>
              <Link
                href="/artworks/add"
                className="mt-6 inline-block rounded-full bg-[#b76e52] px-6 py-3 text-sm text-white"
              >
                Add Your First Artwork
              </Link>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {artworks.slice(0, 6).map((artwork) => (
                <article
                  key={artwork._id}
                  className="overflow-hidden rounded-2xl border border-[#e9e3d9] bg-white shadow-sm"
                >
                  <img
                    src={artwork.imageURL}
                    alt={artwork.title}
                    className="h-56 w-full object-cover"
                  />

                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-serif text-xl text-[#292722]">
                        {artwork.title}
                      </h3>
                      <span className="shrink-0 rounded-full bg-[#f3eee7] px-3 py-1 text-xs text-[#77634f]">
                        {artwork.isPublished ? "Published" : "Unpublished"}
                      </span>
                    </div>

                    <p className="mt-2 text-sm text-[#777168]">
                      {artwork.category}
                    </p>

                    <div className="mt-4 flex items-center justify-between">
                      <p className="font-medium text-[#b76e52]">
                        ৳{Number(artwork.price || 0).toLocaleString("en-BD")}
                      </p>
                      <Link
                        href={`/artworks/${artwork._id}`}
                        className="text-sm font-medium text-[#292722] hover:text-[#b76e52]"
                      >
                        View Artwork →
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="mt-12 rounded-2xl border border-[#e9e3d9] bg-white p-6 sm:p-8">
          <h2 className="font-serif text-2xl text-[#292722]">
            Recent Sales
          </h2>
          <p className="mt-1 text-sm text-[#777168]">
            A record of purchases made from your collection
          </p>

          {sales.length === 0 ? (
            <p className="mt-6 rounded-xl bg-[#faf8f4] p-6 text-center text-sm text-[#777168]">
              No sales yet. Your sales will appear here when someone purchases your artwork.
            </p>
          ) : (
            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#e9e3d9] text-[#777168]">
                    <th className="px-4 py-3 font-medium">Artwork</th>
                    <th className="px-4 py-3 font-medium">Buyer</th>
                    <th className="px-4 py-3 font-medium">Amount</th>
                    <th className="px-4 py-3 font-medium">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {sales.map((sale) => (
                    <tr
                      key={sale._id}
                      className="border-b border-[#f0ece5] last:border-0"
                    >
                      <td className="px-4 py-4 text-[#292722]">
                        {sale.artwork?.title || "Artwork"}
                      </td>
                      <td className="px-4 py-4 text-[#514d46]">
                        {sale.buyer?.name || "Buyer"}
                      </td>
                      <td className="px-4 py-4 text-[#b76e52]">
                        ৳{Number(
                          sale.transaction?.amount || sale.amount || 0
                        ).toLocaleString("en-BD")}
                      </td>
                      <td className="px-4 py-4 text-[#777168]">
                        {sale.createdAt
                          ? new Date(sale.createdAt).toLocaleDateString()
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
