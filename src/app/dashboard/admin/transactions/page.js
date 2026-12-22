"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";

export default function AdminTransactionsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination] = useState({
    totalTransactions: 0,
    currentPage: 1,
    totalPages: 1,
    limit: 10,
  });

  const [status, setStatus] = useState("");
  const [type, setType] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.replace("/login");
      } else if (user.role !== "admin") {
        router.replace("/dashboard");
      }
    }
  }, [user, authLoading, router]);

  const fetchTransactions = useCallback(async () => {
    if (authLoading || user?.role !== "admin") return;

    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
      });

      if (status) params.set("status", status);
      if (type) params.set("type", type);

      const data = await apiFetch(
        `/api/admin/transactions?${params.toString()}`,
      );

      setTransactions(data.transactions || []);
      setPagination(
        data.pagination || {
          totalTransactions: 0,
          currentPage: 1,
          totalPages: 1,
          limit: 10,
        },
      );
    } catch (err) {
      setError(err.message || "Unable to load transactions.");
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  }, [authLoading, user, page, status, type]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchTransactions();
  }, [fetchTransactions]);

  const handleStatusChange = (value) => {
    setStatus(value);
    setPage(1);
  };

  const handleTypeChange = (value) => {
    setType(value);
    setPage(1);
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-BD", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatAmount = (amount, currency = "BDT") => {
    const numericAmount = Number(amount || 0);

    try {
      return new Intl.NumberFormat("en-BD", {
        style: "currency",
        currency: currency || "BDT",
        maximumFractionDigits: 2,
      }).format(numericAmount);
    } catch {
      return `${currency || "BDT"} ${numericAmount.toFixed(2)}`;
    }
  };

  const getStatusClass = (value) => {
    switch (value) {
      case "completed":
        return "transaction-status completed";
      case "pending":
        return "transaction-status pending";
      case "failed":
        return "transaction-status failed";
      default:
        return "transaction-status";
    }
  };

  if (authLoading || !user || user.role !== "admin") {
    return (
      <main className="transactions-loading">
        <div className="transactions-spinner" />
        <p>Checking administrator access...</p>
        <style jsx>{`
          .transactions-loading {
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            gap: 14px;
            background: #faf8f4;
            color: #625c53;
          }
          .transactions-spinner {
            width: 34px;
            height: 34px;
            border: 3px solid #e8ded5;
            border-top-color: #b76e52;
            border-radius: 50%;
            animation: spin 0.8s linear infinite;
          }
          @keyframes spin {
            to {
              transform: rotate(360deg);
            }
          }
        `}</style>
      </main>
    );
  }

  return (
    <>
      <Navbar />

      <main className="transactions-page">
        <div className="transactions-container">
          <div className="transactions-breadcrumb">
            <Link href="/dashboard/admin">Admin Dashboard</Link>
            <span>/</span>
            <span>Transactions</span>
          </div>

          <header className="transactions-header">
            <div>
              <p className="transactions-eyebrow">FINANCIAL OVERVIEW</p>
              <h1>Transactions Management</h1>
              <p className="transactions-description">
                Review payment activity, monitor transaction statuses, and track
                purchases and subscriptions across ArtHub.
              </p>
            </div>

            <button
              type="button"
              className="refresh-button"
              onClick={fetchTransactions}
              disabled={loading}
            >
              ↻ {loading ? "Refreshing..." : "Refresh"}
            </button>
          </header>

          <section className="transactions-summary">
            <div className="summary-card">
              <span className="summary-label">Total Transactions</span>
              <strong>{pagination.totalTransactions}</strong>
              <span className="summary-note">Matching current filters</span>
            </div>

            <div className="summary-card">
              <span className="summary-label">Current Page</span>
              <strong>{pagination.currentPage || page}</strong>
              <span className="summary-note">
                Of {pagination.totalPages || 1} pages
              </span>
            </div>

            <div className="summary-card">
              <span className="summary-label">Records Per Page</span>
              <strong>{pagination.limit || 10}</strong>
              <span className="summary-note">Transactions displayed</span>
            </div>
          </section>

          <section className="transactions-panel">
            <div className="panel-heading">
              <div>
                <h2>All Transactions</h2>
                <p>Newest transactions appear first.</p>
              </div>
            </div>

            <div className="transactions-filters">
              <div className="filter-field">
                <label htmlFor="transaction-status">Payment Status</label>
                <select
                  id="transaction-status"
                  value={status}
                  onChange={(event) => handleStatusChange(event.target.value)}
                >
                  <option value="">All statuses</option>
                  <option value="pending">Pending</option>
                  <option value="completed">Completed</option>
                  <option value="failed">Failed</option>
                </select>
              </div>

              <div className="filter-field">
                <label htmlFor="transaction-type">Transaction Type</label>
                <select
                  id="transaction-type"
                  value={type}
                  onChange={(event) => handleTypeChange(event.target.value)}
                >
                  <option value="">All types</option>
                  <option value="purchase">Artwork purchase</option>
                  <option value="subscription">Subscription</option>
                </select>
              </div>

              <button
                type="button"
                className="clear-filters"
                onClick={() => {
                  setStatus("");
                  setType("");
                  setPage(1);
                }}
                disabled={!status && !type}
              >
                Clear filters
              </button>
            </div>

            {error && (
              <div className="transactions-error">
                <p>{error}</p>
                <button type="button" onClick={fetchTransactions}>
                  Try again
                </button>
              </div>
            )}

            {loading ? (
              <div className="transactions-empty">
                <div className="table-spinner" />
                <p>Loading transactions...</p>
              </div>
            ) : !error && transactions.length === 0 ? (
              <div className="transactions-empty">
                <span className="empty-icon">↗</span>
                <h3>No transactions found</h3>
                <p>There are no transactions matching the selected filters.</p>
              </div>
            ) : !error ? (
              <>
                <div className="transactions-table-wrapper">
                  <table className="transactions-table">
                    <thead>
                      <tr>
                        <th>Transaction</th>
                        <th>Buyer</th>
                        <th>Details</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Date</th>
                      </tr>
                    </thead>

                    <tbody>
                      {transactions.map((transaction) => (
                        <tr key={transaction._id}>
                          <td>
                            <span className="transaction-id">
                              {transaction.tranId ||
                                transaction._id?.slice(-10) ||
                                "—"}
                            </span>
                            <span className="transaction-method">
                              {transaction.paymentMethod || "SSLCommerz"}
                            </span>
                          </td>

                          <td>
                            <div className="buyer-name">
                              {transaction.buyer?.name || "Unknown buyer"}
                            </div>
                            <div className="buyer-email">
                              {transaction.buyer?.email || "—"}
                            </div>
                          </td>

                          <td>
                            <span className="detail-type">
                              {transaction.type === "subscription"
                                ? "Subscription"
                                : "Artwork purchase"}
                            </span>
                            <span className="detail-name">
                              {transaction.type === "subscription"
                                ? `${transaction.plan || "Plan"} plan`
                                : transaction.artwork?.title ||
                                  "Artwork unavailable"}
                            </span>
                          </td>

                          <td className="amount-cell">
                            {formatAmount(
                              transaction.amount,
                              transaction.currency,
                            )}
                          </td>

                          <td>
                            <span
                              className={getStatusClass(transaction.status)}
                            >
                              {transaction.status || "Unknown"}
                            </span>
                          </td>

                          <td className="date-cell">
                            {formatDate(transaction.createdAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="transactions-mobile-list">
                  {transactions.map((transaction) => (
                    <article
                      className="mobile-transaction-card"
                      key={transaction._id}
                    >
                      <div className="mobile-transaction-top">
                        <span className="transaction-id">
                          {transaction.tranId ||
                            transaction._id?.slice(-10) ||
                            "—"}
                        </span>
                        <span className={getStatusClass(transaction.status)}>
                          {transaction.status || "Unknown"}
                        </span>
                      </div>

                      <h3>
                        {transaction.type === "subscription"
                          ? `${transaction.plan || "Plan"} subscription`
                          : transaction.artwork?.title || "Artwork unavailable"}
                      </h3>

                      <p>{transaction.buyer?.name || "Unknown buyer"}</p>
                      <p className="buyer-email">
                        {transaction.buyer?.email || "—"}
                      </p>

                      <div className="mobile-transaction-bottom">
                        <strong>
                          {formatAmount(
                            transaction.amount,
                            transaction.currency,
                          )}
                        </strong>
                        <span>{formatDate(transaction.createdAt)}</span>
                      </div>
                    </article>
                  ))}
                </div>

                <div className="transactions-pagination">
                  <p>
                    Showing {transactions.length} of{" "}
                    {pagination.totalTransactions} transactions
                  </p>

                  <div className="pagination-controls">
                    <button
                      type="button"
                      disabled={page <= 1 || loading}
                      onClick={() => setPage((current) => current - 1)}
                    >
                      ← Previous
                    </button>

                    <span>
                      Page {pagination.currentPage || page} of{" "}
                      {pagination.totalPages || 1}
                    </span>

                    <button
                      type="button"
                      disabled={page >= (pagination.totalPages || 1) || loading}
                      onClick={() => setPage((current) => current + 1)}
                    >
                      Next →
                    </button>
                  </div>
                </div>
              </>
            ) : null}
          </section>

          <div className="back-dashboard">
            <Link href="/dashboard/admin">← Back to Admin Dashboard</Link>
          </div>
        </div>
      </main>

      <Footer />

      <style jsx>{`
        .transactions-page {
          min-height: 75vh;
          padding: 38px 20px 70px;
          background: #faf8f4;
          color: #292722;
        }

        .transactions-container {
          max-width: 1200px;
          margin: 0 auto;
        }

        .transactions-breadcrumb {
          display: flex;
          gap: 10px;
          align-items: center;
          margin-bottom: 28px;
          color: #8b8379;
          font-size: 13px;
        }

        .transactions-breadcrumb a,
        .back-dashboard a {
          color: #a45e45;
          text-decoration: none;
        }

        .transactions-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 20px;
          margin-bottom: 30px;
        }

        .transactions-eyebrow {
          color: #b76e52;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 2px;
          margin: 0 0 10px;
        }

        .transactions-header h1 {
          font-family: Georgia, serif;
          font-size: clamp(30px, 4vw, 42px);
          font-weight: 500;
          margin: 0 0 12px;
        }

        .transactions-description {
          max-width: 620px;
          color: #777066;
          font-size: 14px;
          line-height: 1.7;
          margin: 0;
        }

        .refresh-button {
          flex-shrink: 0;
          border: 1px solid #d9cfc4;
          background: #fff;
          color: #51483f;
          border-radius: 5px;
          padding: 11px 17px;
          font-size: 13px;
          cursor: pointer;
        }

        .refresh-button:disabled {
          opacity: 0.55;
          cursor: wait;
        }

        .transactions-summary {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 18px;
          margin-bottom: 28px;
        }

        .summary-card {
          background: #fff;
          border: 1px solid #eee8e0;
          border-radius: 7px;
          padding: 22px 24px;
        }

        .summary-label,
        .summary-note {
          display: block;
          color: #81796f;
          font-size: 12px;
        }

        .summary-card strong {
          display: block;
          font-family: Georgia, serif;
          font-size: 30px;
          font-weight: 500;
          margin: 9px 0;
        }

        .summary-note {
          font-size: 11px;
        }

        .transactions-panel {
          background: #fff;
          border: 1px solid #eee8e0;
          border-radius: 7px;
          overflow: hidden;
        }

        .panel-heading {
          padding: 23px 25px;
          border-bottom: 1px solid #eee8e0;
        }

        .panel-heading h2 {
          font-family: Georgia, serif;
          font-size: 23px;
          font-weight: 500;
          margin: 0 0 7px;
        }

        .panel-heading p {
          color: #888076;
          font-size: 12px;
          margin: 0;
        }

        .transactions-filters {
          display: flex;
          align-items: flex-end;
          gap: 16px;
          padding: 20px 25px;
          background: #fdfcf9;
          border-bottom: 1px solid #eee8e0;
        }

        .filter-field {
          display: flex;
          flex-direction: column;
          gap: 8px;
          width: 210px;
        }

        .filter-field label {
          color: #625b52;
          font-size: 12px;
          font-weight: 600;
        }

        .filter-field select {
          width: 100%;
          padding: 10px 12px;
          border: 1px solid #ded6cc;
          border-radius: 4px;
          background: #fff;
          color: #403b35;
          font-size: 13px;
          outline-color: #b76e52;
        }

        .clear-filters {
          padding: 10px 14px;
          border: 0;
          background: transparent;
          color: #a45e45;
          font-size: 12px;
          cursor: pointer;
        }

        .clear-filters:disabled {
          opacity: 0.35;
          cursor: default;
        }

        .transactions-table-wrapper {
          overflow-x: auto;
        }

        .transactions-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
          min-width: 850px;
        }

        .transactions-table th {
          padding: 15px 17px;
          background: #faf8f4;
          color: #81796f;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.7px;
          text-transform: uppercase;
          white-space: nowrap;
        }

        .transactions-table td {
          padding: 17px;
          border-top: 1px solid #f0ece6;
          vertical-align: middle;
          font-size: 12px;
        }

        .transaction-id,
        .transaction-method,
        .buyer-email,
        .detail-name {
          display: block;
        }

        .transaction-id {
          color: #51483f;
          font-weight: 700;
          font-size: 11px;
          overflow-wrap: anywhere;
        }

        .transaction-method,
        .buyer-email {
          color: #948b80;
          font-size: 10px;
          margin-top: 5px;
        }

        .buyer-name {
          color: #403b35;
          font-weight: 600;
        }

        .detail-type {
          display: block;
          color: #a45e45;
          font-size: 10px;
          margin-bottom: 5px;
        }

        .detail-name {
          color: #51483f;
          max-width: 180px;
          line-height: 1.5;
        }

        .amount-cell {
          color: #292722;
          font-weight: 700;
          white-space: nowrap;
        }

        .transaction-status {
          display: inline-block;
          padding: 6px 9px;
          border-radius: 20px;
          font-size: 10px;
          font-weight: 700;
          text-transform: capitalize;
          background: #f1eee9;
          color: #6d665d;
        }

        .transaction-status.completed {
          background: #e8f2e9;
          color: #387044;
        }

        .transaction-status.pending {
          background: #fbf1dc;
          color: #9a6a19;
        }

        .transaction-status.failed {
          background: #f8e8e5;
          color: #a34338;
        }

        .date-cell {
          color: #777066;
          white-space: nowrap;
          font-size: 11px !important;
        }

        .transactions-empty {
          min-height: 220px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 35px 20px;
          color: #837b71;
        }

        .transactions-empty h3 {
          color: #403b35;
          font-family: Georgia, serif;
          font-weight: 500;
          font-size: 21px;
          margin: 12px 0 7px;
        }

        .transactions-empty p {
          font-size: 12px;
          margin: 0;
        }

        .empty-icon {
          width: 42px;
          height: 42px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          background: #f4eee7;
          color: #b76e52;
          font-size: 23px;
        }

        .transactions-error {
          padding: 25px;
          text-align: center;
          color: #a34338;
          font-size: 13px;
        }

        .transactions-error button {
          margin-top: 10px;
          padding: 9px 14px;
          border: 1px solid #d9cfc4;
          border-radius: 4px;
          background: white;
          color: #51483f;
          cursor: pointer;
        }

        .table-spinner {
          width: 28px;
          height: 28px;
          border: 3px solid #eee8e0;
          border-top-color: #b76e52;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        .transactions-pagination {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          padding: 18px 22px;
          border-top: 1px solid #eee8e0;
        }

        .transactions-pagination p {
          color: #837b71;
          font-size: 11px;
          margin: 0;
        }

        .pagination-controls {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .pagination-controls span {
          color: #625b52;
          font-size: 11px;
          white-space: nowrap;
        }

        .pagination-controls button {
          padding: 8px 11px;
          border: 1px solid #ded6cc;
          border-radius: 4px;
          background: #fff;
          color: #51483f;
          font-size: 11px;
          cursor: pointer;
        }

        .pagination-controls button:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }

        .transactions-mobile-list {
          display: none;
        }

        .back-dashboard {
          margin-top: 24px;
          font-size: 13px;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        @media (max-width: 760px) {
          .transactions-page {
            padding: 28px 15px 50px;
          }

          .transactions-header {
            align-items: flex-start;
          }

          .transactions-summary {
            gap: 10px;
          }

          .summary-card {
            padding: 16px 13px;
          }

          .summary-card strong {
            font-size: 24px;
          }

          .transactions-filters {
            flex-wrap: wrap;
            padding: 17px;
          }

          .filter-field {
            flex: 1;
            min-width: 145px;
          }

          .transactions-table-wrapper {
            display: none;
          }

          .transactions-mobile-list {
            display: block;
            padding: 12px;
          }

          .mobile-transaction-card {
            padding: 16px;
            border: 1px solid #eee8e0;
            border-radius: 6px;
            margin-bottom: 12px;
          }

          .mobile-transaction-top,
          .mobile-transaction-bottom {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 10px;
          }

          .mobile-transaction-card h3 {
            font-family: Georgia, serif;
            font-size: 17px;
            font-weight: 500;
            margin: 15px 0 8px;
          }

          .mobile-transaction-card p {
            color: #625b52;
            font-size: 12px;
            margin: 4px 0;
          }

          .mobile-transaction-bottom {
            border-top: 1px solid #eee8e0;
            margin-top: 13px;
            padding-top: 12px;
          }

          .mobile-transaction-bottom strong {
            font-size: 13px;
          }

          .mobile-transaction-bottom span {
            color: #837b71;
            font-size: 10px;
            text-align: right;
          }

          .transactions-pagination {
            flex-direction: column;
            align-items: flex-start;
          }

          .pagination-controls {
            width: 100%;
            justify-content: space-between;
          }
        }

        @media (max-width: 440px) {
          .transactions-header {
            flex-direction: column;
          }

          .transactions-summary {
            grid-template-columns: 1fr;
          }

          .summary-card strong {
            font-size: 26px;
          }
        }
      `}</style>
    </>
  );
}
