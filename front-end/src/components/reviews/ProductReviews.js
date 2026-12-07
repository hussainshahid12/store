"use client";

import { useState } from "react";
import { FaStar, FaCheckCircle, FaThumbsUp, FaRegThumbsUp } from "react-icons/fa";
import toast from "@/components/notify/notify";
import decode from "../../../utils/tokenDecoded/decoded";
import {
  useGetReviewsQuery,
  useSaveReviewMutation,
  useDeleteReviewMutation,
  useToggleHelpfulMutation,
} from "../../../lib/api/apiSlice";

const LABELS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

export function Stars({ value = 0, size = 14 }) {
  return (
    <span className="inline-flex" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <FaStar key={n} size={size} className={n <= Math.round(value) ? "text-amber-400" : "text-zinc-200"} />
      ))}
    </span>
  );
}

const date = (d) =>
  new Date(d).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });

function StarPicker({ value, onChange }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <div className="flex items-center gap-3">
      <div className="flex" onMouseLeave={() => setHover(0)} role="radiogroup" aria-label="Your rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
            onMouseEnter={() => setHover(n)}
            onClick={() => onChange(n)}
            className="p-1 transition-transform hover:scale-110"
          >
            <FaStar size={28} className={n <= shown ? "text-amber-400" : "text-zinc-200"} />
          </button>
        ))}
      </div>
      <span className="text-sm font-semibold text-zinc-500">{LABELS[shown] || "Tap to rate"}</span>
    </div>
  );
}

export default function ProductReviews({ productId, onNeedLogin }) {
  const [sort, setSort] = useState("recent");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(false);

  const { data, isFetching } = useGetReviewsQuery({ id: productId, page, sort }, { skip: !productId });
  const [saveReview, { isLoading: saving }] = useSaveReviewMutation();
  const [deleteReview] = useDeleteReviewMutation();
  const [toggleHelpful] = useToggleHelpfulMutation();

  const summary = data?.summary || { average: 0, count: 0, distribution: {} };
  const mine = data?.mine;
  const showForm = editing;

  const [form, setForm] = useState({ rating: 0, title: "", comment: "" });

  const isLoggedIn = () => !!decode(localStorage.getItem("isAuth"))?.id;

  const startWrite = () => {
    if (!isLoggedIn()) return onNeedLogin?.();
    setForm(mine ? { rating: mine.rating, title: mine.title || "", comment: mine.comment } : { rating: 0, title: "", comment: "" });
    setEditing(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!isLoggedIn()) return onNeedLogin?.();
    if (!form.rating) return toast.error("Please choose a star rating");
    if (form.comment.trim().length < 10) return toast.error("Please write at least 10 characters");
    try {
      await saveReview({ id: productId, ...form }).unwrap();
      toast.success(mine ? "Review updated" : "Thanks for your review!");
      setEditing(false);
      setPage(1);
    } catch (err) {
      if (/log in|session/i.test(String(err))) onNeedLogin?.();
      toast.error(typeof err === "string" ? err : "Could not save review");
    }
  };

  const remove = async () => {
    if (!window.confirm("Delete your review?")) return;
    try {
      await deleteReview({ id: productId }).unwrap();
      toast.success("Review deleted");
      setEditing(false);
    } catch (err) {
      toast.error(typeof err === "string" ? err : "Could not delete review");
    }
  };

  const vote = async (r) => {
    if (!isLoggedIn()) return onNeedLogin?.();
    try {
      await toggleHelpful({ id: productId, reviewId: r._id }).unwrap();
    } catch (err) {
      toast.error(typeof err === "string" ? err : "Could not save your vote");
    }
  };

  return (
    <section id="reviews" className="scroll-mt-28">
      <h2 className="text-2xl lg:text-3xl font-bold tracking-tight mb-8">Customer reviews</h2>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
        {/* Summary */}
        <div className="md:col-span-4">
          <div className="flex items-end gap-3">
            <span className="text-6xl font-bold leading-none">{summary.count ? summary.average.toFixed(1) : "–"}</span>
            <span className="pb-1 text-zinc-400 text-sm">out of 5</span>
          </div>
          <div className="mt-2"><Stars value={summary.average} size={18} /></div>
          <p className="mt-1 text-sm text-zinc-500">
            {summary.count ? `${summary.count} review${summary.count > 1 ? "s" : ""}` : "No reviews yet"}
          </p>

          <div className="mt-6 space-y-2">
            {[5, 4, 3, 2, 1].map((n) => {
              const c = summary.distribution?.[n] || 0;
              const pct = summary.count ? (c / summary.count) * 100 : 0;
              return (
                <div key={n} className="flex items-center gap-3 text-xs text-zinc-500">
                  <span className="w-8 shrink-0 font-semibold">{n} ★</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-zinc-100">
                    <div className="h-full rounded-full bg-amber-400" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="w-6 text-right tabular-nums">{c}</span>
                </div>
              );
            })}
          </div>

          {!showForm && (
            <button
              onClick={startWrite}
              className="mt-8 w-full rounded-2xl border-2 border-zinc-900 py-3.5 text-xs font-bold uppercase tracking-widest transition hover:bg-zinc-900 hover:text-white"
            >
              {mine ? "Edit your review" : "Write a review"}
            </button>
          )}
        </div>

        {/* Form + list */}
        <div className="md:col-span-8">
          {showForm && (
            <form onSubmit={submit} className="mb-10 rounded-3xl border border-zinc-200 bg-zinc-50/60 p-5 lg:p-7">
              <h3 className="mb-4 text-lg font-bold">{mine ? "Edit your review" : "Share your experience"}</h3>
              <StarPicker value={form.rating} onChange={(rating) => setForm((f) => ({ ...f, rating }))} />
              <input
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                maxLength={100}
                placeholder="Headline (optional)"
                className="mt-5 w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm outline-none focus:border-zinc-900"
              />
              <textarea
                value={form.comment}
                onChange={(e) => setForm((f) => ({ ...f, comment: e.target.value }))}
                maxLength={2000}
                rows={5}
                placeholder="What did you like or dislike? How was the fit, quality and value?"
                className="mt-3 w-full resize-y rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm outline-none focus:border-zinc-900"
              />
              <div className="mt-1 text-right text-[11px] text-zinc-400">{form.comment.length}/2000</div>
              <div className="mt-3 flex flex-wrap gap-3">
                <button
                  disabled={saving}
                  className="rounded-xl bg-zinc-900 px-7 py-3 text-xs font-bold uppercase tracking-widest text-white transition hover:bg-black disabled:opacity-60"
                >
                  {saving ? "Saving…" : mine ? "Update review" : "Submit review"}
                </button>
                {(
                  <button type="button" onClick={() => setEditing(false)} className="rounded-xl px-5 py-3 text-xs font-bold uppercase tracking-widest text-zinc-500 hover:text-black">
                    Cancel
                  </button>
                )}
                {mine && (
                  <button type="button" onClick={remove} className="ml-auto rounded-xl px-5 py-3 text-xs font-bold uppercase tracking-widest text-red-500 hover:text-red-700">
                    Delete
                  </button>
                )}
              </div>
            </form>
          )}

          {summary.count > 0 && (
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-semibold text-zinc-500">Showing {data?.reviews?.length || 0} of {summary.count}</span>
              <select
                value={sort}
                onChange={(e) => { setSort(e.target.value); setPage(1); }}
                aria-label="Sort reviews"
                className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold outline-none"
              >
                <option value="recent">Most recent</option>
                <option value="helpful">Most helpful</option>
                <option value="highest">Highest rated</option>
                <option value="lowest">Lowest rated</option>
              </select>
            </div>
          )}

          <div className={`divide-y divide-zinc-100 transition-opacity ${isFetching ? "opacity-60" : ""}`}>
            {data?.reviews?.map((r) => (
              <article key={r._id} className="py-6 first:pt-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <Stars value={r.rating} />
                  {r.title && <h4 className="font-bold">{r.title}</h4>}
                </div>
                <p className="mt-1.5 text-xs text-zinc-400">
                  <span className="font-semibold text-zinc-600">{r.isMine ? "You" : r.userName}</span> · {date(r.createdAt)}
                  {r.size && <> · Size {r.size}</>}
                  {r.verifiedPurchase && (
                    <span className="ml-2 inline-flex items-center gap-1 font-semibold text-green-600">
                      <FaCheckCircle size={11} /> Verified purchase
                    </span>
                  )}
                </p>
                <p className="mt-3 whitespace-pre-line break-words leading-relaxed text-zinc-700">{r.comment}</p>
                <div className="mt-3 flex items-center gap-4">
                  {r.isMine ? (
                    <button onClick={startWrite} className="text-xs font-bold text-zinc-500 hover:text-black">Edit</button>
                  ) : (
                    <button
                      onClick={() => vote(r)}
                      aria-pressed={r.markedHelpful}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                        r.markedHelpful ? "border-zinc-900 bg-zinc-900 text-white" : "border-zinc-200 text-zinc-600 hover:border-zinc-400"
                      }`}
                    >
                      {r.markedHelpful ? <FaThumbsUp size={11} /> : <FaRegThumbsUp size={11} />} Helpful
                    </button>
                  )}
                  {r.helpfulCount > 0 && (
                    <span className="text-xs text-zinc-400">{r.helpfulCount} found this helpful</span>
                  )}
                </div>
              </article>
            ))}
          </div>

          {data && summary.count === 0 && !showForm && (
            <div className="rounded-3xl border border-dashed border-zinc-200 p-10 text-center">
              <p className="font-bold">Be the first to review this product</p>
              <p className="mt-1 text-sm text-zinc-500">Your feedback helps other shoppers decide.</p>
            </div>
          )}

          {data?.pages > 1 && (
            <div className="mt-6 flex items-center justify-center gap-3">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-lg border border-zinc-200 px-4 py-2 text-xs font-bold disabled:opacity-40">Previous</button>
              <span className="text-xs font-semibold text-zinc-500">Page {page} of {data.pages}</span>
              <button disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)} className="rounded-lg border border-zinc-200 px-4 py-2 text-xs font-bold disabled:opacity-40">Next</button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
