"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";

export default function ArtworkDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [artwork, setArtwork] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  // Comments state
  const [comments, setComments] = useState([]);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [commentText, setCommentText] = useState("");
  const [commentError, setCommentError] = useState("");
  const [commentSuccess, setCommentSuccess] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);

  // Edit comment state
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingText, setEditingText] = useState("");
  const [savingComment, setSavingComment] = useState(false);
  const [deletingCommentId, setDeletingCommentId] = useState(null);

  const fetchArtwork = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await apiFetch(`/api/artworks/${id}`);
      setArtwork(data.artwork);
    } catch (err) {
      setError(err.message || "Unable to load this artwork.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  const fetchComments = useCallback(async () => {
    try {
      setCommentsLoading(true);
      const data = await apiFetch(`/api/comments/${id}`);
      setComments(data.comments || []);
    } catch (err) {
      setCommentError(err.message || "Unable to load comments.");
    } finally {
      setCommentsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchArtwork();

      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchComments();
    }
  }, [id, fetchArtwork, fetchComments]);

  const handlePurchase = async () => {
    if (authLoading) return;

    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(`/artworks/${id}`)}`);
      return;
    }

    if (isOwner) {
      setError("You cannot purchase your own artwork.");
      return;
    }

    try {
      setCheckoutLoading(true);
      setError("");

      const data = await apiFetch("/api/payments/artwork/checkout", {
        method: "POST",
        body: JSON.stringify({ artworkId: id }),
      });

      if (!data.checkoutURL) {
        throw new Error("The payment gateway did not provide a checkout URL.");
      }

      window.location.href = data.checkoutURL;
    } catch (err) {
      setError(err.message || "Unable to start checkout.");
      setCheckoutLoading(false);
    }
  };

  const handleAddComment = async (event) => {
    event.preventDefault();

    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(`/artworks/${id}`)}`);
      return;
    }

    if (!commentText.trim()) {
      setCommentError("Please write something before submitting.");
      return;
    }

    try {
      setSubmittingComment(true);
      setCommentError("");
      setCommentSuccess("");

      const data = await apiFetch(`/api/comments/${id}`, {
        method: "POST",
        body: JSON.stringify({ text: commentText.trim() }),
      });

      setComments((previous) => [data.comment, ...previous]);
      setCommentText("");
      setCommentSuccess("Your comment has been published.");
    } catch (err) {
      setCommentError(err.message || "Unable to publish your comment.");
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleUpdateComment = async (commentId) => {
    if (!editingText.trim()) {
      setCommentError("Comment cannot be empty.");
      return;
    }

    try {
      setSavingComment(true);
      setCommentError("");
      setCommentSuccess("");

      const data = await apiFetch(`/api/comments/${commentId}`, {
        method: "PATCH",
        body: JSON.stringify({ text: editingText.trim() }),
      });

      setComments((previous) =>
        previous.map((comment) =>
          comment._id === commentId ? data.comment : comment,
        ),
      );

      setEditingCommentId(null);
      setEditingText("");
      setCommentSuccess("Your comment has been updated.");
    } catch (err) {
      setCommentError(err.message || "Unable to update your comment.");
    } finally {
      setSavingComment(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this comment?",
    );

    if (!confirmed) return;

    try {
      setDeletingCommentId(commentId);
      setCommentError("");
      setCommentSuccess("");

      await apiFetch(`/api/comments/${commentId}`, {
        method: "DELETE",
      });

      setComments((previous) =>
        previous.filter((comment) => comment._id !== commentId),
      );

      setCommentSuccess("Your comment has been deleted.");
    } catch (err) {
      setCommentError(err.message || "Unable to delete this comment.");
    } finally {
      setDeletingCommentId(null);
    }
  };

  const formattedPrice = (price) =>
    new Intl.NumberFormat("en-BD", {
      style: "currency",
      currency: "BDT",
      maximumFractionDigits: 0,
    }).format(price);

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-BD", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  const isOwner =
    user &&
    artwork?.artist?._id &&
    String(user._id) === String(artwork.artist._id);

  return (
    <>
      <Navbar />

      <main className="artwork-details-page">
        <div className="artwork-details-container">
          <Link href="/artworks" className="artwork-back-link">
            ← Back to artworks
          </Link>

          {loading ? (
            <div className="artwork-details-loading">
              <div className="artwork-loading-image" />
              <div className="artwork-loading-content">
                <div />
                <div />
                <div />
                <div />
              </div>
            </div>
          ) : error && !artwork ? (
            <div className="artwork-details-message">
              <h2>Artwork unavailable</h2>
              <p>{error}</p>
              <button onClick={fetchArtwork}>Try again</button>
              <Link href="/artworks">Browse artworks</Link>
            </div>
          ) : artwork ? (
            <>
              <div className="artwork-details-grid">
                <div className="artwork-details-image-wrapper">
                  <img
                    src={artwork.imageURL}
                    alt={artwork.title}
                    className="artwork-details-image"
                  />
                </div>

                <div className="artwork-details-content">
                  <span className="artwork-details-category">
                    {artwork.category}
                  </span>

                  <h1>{artwork.title}</h1>

                  <p className="artwork-details-price">
                    {formattedPrice(artwork.price)}
                  </p>

                  <div className="artwork-details-divider" />

                  <h3>About this artwork</h3>
                  <p className="artwork-details-description">
                    {artwork.description}
                  </p>

                  <div className="artwork-details-divider" />

                  <h3>Created by</h3>

                  <div className="artwork-artist-info">
                    {artwork.artist?.photoURL ? (
                      <img
                        src={artwork.artist.photoURL}
                        alt={artwork.artist.name}
                      />
                    ) : (
                      <div className="artwork-artist-avatar">
                        {artwork.artist?.name?.charAt(0)?.toUpperCase() || "A"}
                      </div>
                    )}

                    <div>
                      <strong>
                        {artwork.artist?.name || "Unknown artist"}
                      </strong>
                      <span>Artist</span>
                    </div>
                  </div>

                  {error && <p className="artwork-details-error">{error}</p>}

                  {isOwner ? (
                    <button className="artwork-purchase-button" disabled>
                      Your artwork
                    </button>
                  ) : (
                    <button
                      className="artwork-purchase-button"
                      onClick={handlePurchase}
                      disabled={checkoutLoading || authLoading}
                    >
                      {checkoutLoading
                        ? "Preparing checkout..."
                        : "Purchase artwork"}
                    </button>
                  )}

                  <p className="artwork-payment-note">
                    Secure payment powered by SSLCommerz.
                  </p>
                </div>
              </div>

              {/* Comments section */}
              <section className="mt-16 border-t border-[#e9e3d9] pt-12">
                <div className="mx-auto max-w-3xl">
                  <div className="mb-8">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#b76e52]">
                      Community
                    </p>

                    <h2 className="font-serif text-3xl font-bold text-[#292722]">
                      Reviews & Comments
                    </h2>

                    <p className="mt-2 text-sm text-[#716b61]">
                      Hear what collectors and art lovers have to say about this
                      artwork.
                    </p>
                  </div>

                  {/* Add comment form */}
                  <div className="mb-10 rounded-2xl border border-[#e9e3d9] bg-white p-6">
                    <h3 className="mb-4 font-serif text-xl font-bold text-[#292722]">
                      Share your thoughts
                    </h3>

                    {!authLoading && !user ? (
                      <div>
                        <p className="mb-4 text-sm text-[#716b61]">
                          Log in to participate in the ArtHub community. Only
                          verified buyers can publish comments.
                        </p>

                        <Link
                          href={`/login?redirect=${encodeURIComponent(`/artworks/${id}`)}`}
                          className="inline-flex rounded-full bg-[#b76e52] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#9f5c43]"
                        >
                          Login to comment
                        </Link>
                      </div>
                    ) : (
                      <form onSubmit={handleAddComment}>
                        <textarea
                          value={commentText}
                          onChange={(event) => {
                            setCommentText(event.target.value);
                            setCommentError("");
                          }}
                          rows={4}
                          maxLength={1000}
                          placeholder="Write your thoughts about this artwork..."
                          className="w-full resize-y rounded-lg border border-[#ded8ce] bg-[#fdfcf9] px-4 py-3 text-sm text-[#292722] outline-none transition focus:border-[#b76e52]"
                        />

                        <div className="mt-2 flex items-center justify-between">
                          <span className="text-xs text-[#8b8479]">
                            {commentText.length}/1000 characters
                          </span>

                          <button
                            type="submit"
                            disabled={
                              submittingComment ||
                              !commentText.trim() ||
                              authLoading
                            }
                            className="rounded-full bg-[#b76e52] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#9f5c43] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {submittingComment
                              ? "Publishing..."
                              : "Publish comment"}
                          </button>
                        </div>
                      </form>
                    )}

                    <p className="mt-4 text-xs text-[#8b8479]">
                      Comments are available to verified purchasers only.
                    </p>
                  </div>

                  {commentError && (
                    <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                      {commentError}
                    </div>
                  )}

                  {commentSuccess && (
                    <div className="mb-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                      {commentSuccess}
                    </div>
                  )}

                  {/* Comments list */}
                  <div>
                    <h3 className="mb-6 text-lg font-semibold text-[#292722]">
                      Community feedback ({comments.length})
                    </h3>

                    {commentsLoading ? (
                      <p className="py-8 text-center text-sm text-[#716b61]">
                        Loading comments...
                      </p>
                    ) : comments.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-[#ded8ce] px-6 py-12 text-center">
                        <h4 className="font-serif text-xl font-bold text-[#292722]">
                          No comments yet
                        </h4>
                        <p className="mt-2 text-sm text-[#716b61]">
                          Be the first to share your experience after purchasing
                          this artwork.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-5">
                        {comments.map((comment) => {
                          const isCommentOwner =
                            user &&
                            comment.user?._id &&
                            String(user._id) === String(comment.user._id);

                          return (
                            <article
                              key={comment._id}
                              className="rounded-xl border border-[#e9e3d9] bg-white p-5 sm:p-6"
                            >
                              <div className="flex items-start justify-between gap-4">
                                <div className="flex min-w-0 items-center gap-3">
                                  {comment.user?.photoURL ? (
                                    <img
                                      src={comment.user.photoURL}
                                      alt={comment.user.name}
                                      className="h-11 w-11 rounded-full object-cover"
                                    />
                                  ) : (
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#f3e8e1] font-semibold text-[#a5654b]">
                                      {comment.user?.name
                                        ?.charAt(0)
                                        ?.toUpperCase() || "U"}
                                    </div>
                                  )}

                                  <div className="min-w-0">
                                    <p className="truncate text-sm font-semibold text-[#292722]">
                                      {comment.user?.name || "ArtHub member"}
                                    </p>
                                    <p className="text-xs text-[#8b8479]">
                                      {formatDate(comment.createdAt)}
                                    </p>
                                  </div>
                                </div>

                                {isCommentOwner && !editingCommentId && (
                                  <div className="flex shrink-0 gap-3">
                                    <button
                                      onClick={() => {
                                        setEditingCommentId(comment._id);
                                        setEditingText(comment.text);
                                        setCommentError("");
                                        setCommentSuccess("");
                                      }}
                                      className="text-xs font-semibold text-[#a5654b] hover:underline"
                                    >
                                      Edit
                                    </button>

                                    <button
                                      onClick={() =>
                                        handleDeleteComment(comment._id)
                                      }
                                      disabled={
                                        deletingCommentId === comment._id
                                      }
                                      className="text-xs font-semibold text-red-600 hover:underline disabled:opacity-50"
                                    >
                                      {deletingCommentId === comment._id
                                        ? "Deleting..."
                                        : "Delete"}
                                    </button>
                                  </div>
                                )}
                              </div>

                              {editingCommentId === comment._id ? (
                                <div className="mt-5">
                                  <textarea
                                    value={editingText}
                                    onChange={(event) =>
                                      setEditingText(event.target.value)
                                    }
                                    rows={3}
                                    maxLength={1000}
                                    className="w-full rounded-lg border border-[#ded8ce] bg-[#fdfcf9] px-4 py-3 text-sm outline-none focus:border-[#b76e52]"
                                  />

                                  <div className="mt-3 flex gap-3">
                                    <button
                                      onClick={() =>
                                        handleUpdateComment(comment._id)
                                      }
                                      disabled={savingComment}
                                      className="rounded-full bg-[#b76e52] px-5 py-2 text-xs font-semibold text-white hover:bg-[#9f5c43] disabled:opacity-50"
                                    >
                                      {savingComment
                                        ? "Saving..."
                                        : "Save changes"}
                                    </button>

                                    <button
                                      onClick={() => {
                                        setEditingCommentId(null);
                                        setEditingText("");
                                      }}
                                      disabled={savingComment}
                                      className="rounded-full border border-[#ded8ce] px-5 py-2 text-xs font-semibold text-[#514d46]"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-[#514d46]">
                                  {comment.text}
                                </p>
                              )}
                            </article>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </section>
            </>
          ) : null}
        </div>
      </main>

      <Footer />
    </>
  );
}
