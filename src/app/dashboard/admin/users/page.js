"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";

export default function ManageUsersPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
      });

      if (search.trim()) params.set("search", search.trim());
      if (roleFilter) params.set("role", roleFilter);

      const data = await apiFetch(`/api/admin/users?${params.toString()}`);

      setUsers(data.users || []);
      setTotalPages(data.pagination?.totalPages || 1);
    } catch (err) {
      setError(err.message || "Unable to load users.");
    } finally {
      setLoading(false);
    }
  }, [page, search, roleFilter]);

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

    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchUsers();
  }, [user, authLoading, router, fetchUsers]);

  const handleRoleChange = async (userId, newRole) => {
    try {
      setUpdatingId(userId);
      setError("");
      setMessage("");

      await apiFetch(`/api/admin/users/${userId}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role: newRole }),
      });

      setMessage("User role updated successfully.");
      await fetchUsers();
    } catch (err) {
      setError(err.message || "Unable to update user role.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSearch = (event) => {
    event.preventDefault();
    setPage(1);
    fetchUsers();
  };

  if (authLoading || (loading && !users.length)) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#faf8f4]">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#e9e3d9] border-t-[#b76e52]" />
          <p className="mt-4 text-sm text-[#777168]">Loading users...</p>
        </div>
      </main>
    );
  }

  if (!user || user.role !== "admin") return null;

  return (
    <main className="min-h-screen bg-[#faf8f4] px-5 py-12 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/dashboard/admin"
          className="text-sm font-medium text-[#b76e52] hover:underline"
        >
          ← Back to Admin Dashboard
        </Link>

        <div className="mb-8 mt-6">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#b76e52]">
            Administration
          </p>
          <h1 className="mt-3 font-serif text-4xl text-[#292722] sm:text-5xl">
            Manage Users
          </h1>
          <p className="mt-3 text-[#777168]">
            View accounts, search members, and manage platform roles.
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {message}
          </div>
        )}

        <section className="rounded-2xl border border-[#e9e3d9] bg-white p-5 shadow-sm sm:p-7">
          <form
            onSubmit={handleSearch}
            className="mb-7 flex flex-col gap-4 md:flex-row"
          >
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name or email..."
              className="min-w-0 flex-1 rounded-xl border border-[#e9e3d9] bg-[#faf8f4] px-4 py-3 text-sm text-[#292722] outline-none focus:border-[#b76e52]"
            />

            <select
              value={roleFilter}
              onChange={(event) => {
                setRoleFilter(event.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-[#e9e3d9] bg-[#faf8f4] px-4 py-3 text-sm text-[#292722] outline-none focus:border-[#b76e52]"
            >
              <option value="">All Roles</option>
              <option value="user">Users</option>
              <option value="artist">Artists</option>
              <option value="admin">Admins</option>
            </select>

            <button
              type="submit"
              className="rounded-xl bg-[#292722] px-7 py-3 text-sm font-medium text-white transition hover:bg-[#454139]"
            >
              Search
            </button>
          </form>

          {loading ? (
            <p className="py-12 text-center text-sm text-[#777168]">
              Updating user list...
            </p>
          ) : users.length === 0 ? (
            <div className="rounded-xl bg-[#faf8f4] p-10 text-center">
              <h2 className="font-serif text-2xl text-[#292722]">
                No users found
              </h2>
              <p className="mt-2 text-sm text-[#777168]">
                Try a different search term or role filter.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#e9e3d9] text-[#777168]">
                    <th className="px-4 py-4 font-medium">User</th>
                    <th className="px-4 py-4 font-medium">Email</th>
                    <th className="px-4 py-4 font-medium">Subscription</th>
                    <th className="px-4 py-4 font-medium">Joined</th>
                    <th className="px-4 py-4 font-medium">Role</th>
                  </tr>
                </thead>

                <tbody>
                  {users.map((member) => {
                    const isCurrentUser =
                      String(member._id) === String(user._id);

                    return (
                      <tr
                        key={member._id}
                        className="border-b border-[#f0ece5] last:border-0"
                      >
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#f3eee7] font-medium text-[#b76e52]">
                              {member.photoURL ? (
                                <img
                                  src={member.photoURL}
                                  alt={member.name}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                member.name?.charAt(0)?.toUpperCase() || "U"
                              )}
                            </div>
                            <span className="font-medium text-[#292722]">
                              {member.name}
                              {isCurrentUser && (
                                <span className="ml-2 text-xs text-[#999188]">
                                  (You)
                                </span>
                              )}
                            </span>
                          </div>
                        </td>

                        <td className="px-4 py-4 text-[#777168]">
                          {member.email}
                        </td>

                        <td className="px-4 py-4 text-[#777168]">
                          {member.subscription || "Free"}
                        </td>

                        <td className="px-4 py-4 text-[#777168]">
                          {member.createdAt
                            ? new Date(member.createdAt).toLocaleDateString()
                            : "—"}
                        </td>

                        <td className="px-4 py-4">
                          {isCurrentUser ? (
                            <span className="rounded-full bg-[#f3eee7] px-3 py-2 text-xs capitalize text-[#77634f]">
                              {member.role} (You)
                            </span>
                          ) : (
                            <select
                              value={member.role}
                              disabled={updatingId === member._id}
                              onChange={(event) =>
                                handleRoleChange(member._id, event.target.value)
                              }
                              className="rounded-lg border border-[#e9e3d9] bg-[#faf8f4] px-3 py-2 text-xs capitalize text-[#292722] outline-none focus:border-[#b76e52] disabled:opacity-50"
                            >
                              <option value="user">User</option>
                              <option value="artist">Artist</option>
                              <option value="admin">Admin</option>
                            </select>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <div className="mt-7 flex items-center justify-between border-t border-[#e9e3d9] pt-5">
            <p className="text-sm text-[#777168]">
              Page {page} of {totalPages}
            </p>

            <div className="flex gap-2">
              <button
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1 || loading}
                className="rounded-lg border border-[#e9e3d9] px-4 py-2 text-sm text-[#292722] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <button
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
                disabled={page >= totalPages || loading}
                className="rounded-lg border border-[#e9e3d9] px-4 py-2 text-sm text-[#292722] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
