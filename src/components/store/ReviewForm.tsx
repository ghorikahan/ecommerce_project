"use client";

import { Star, Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import { deleteReviewAction, upsertReviewAction } from "@/actions/review.actions";
import type { ReviewDTO } from "@/types";

interface ReviewFormProps {
  productId: string;
  existingReview: ReviewDTO | null;
}

export function ReviewForm({ productId, existingReview }: ReviewFormProps) {
  const [rating, setRating] = useState<number>(existingReview?.rating ?? 5);
  const [comment, setComment] = useState<string>(existingReview?.comment ?? "");
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[] | undefined>>({});
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setFieldErrors({});

    startTransition(async () => {
      const res = await upsertReviewAction(productId, { rating, comment });
      if (res.success) {
        setFeedback({ type: "success", text: res.message });
      } else {
        setFeedback({ type: "error", text: res.message });
        if (res.fieldErrors) setFieldErrors(res.fieldErrors);
      }
    });
  };

  const handleDelete = () => {
    if (!existingReview) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await deleteReviewAction(existingReview._id);
      if (res.success) {
        setComment("");
        setRating(5);
        setFeedback({ type: "success", text: res.message });
      } else {
        setFeedback({ type: "error", text: res.message });
      }
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-border-warm bg-surface-muted/60 p-5 space-y-4"
    >
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-ink">
          {existingReview ? "Update Your Verified Review" : "Write a Verified Buyer Review"}
        </h3>
        {existingReview && (
          <button
            type="button"
            onClick={handleDelete}
            disabled={isPending}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-100"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete Review
          </button>
        )}
      </div>

      <div>
        <span className="block text-xs font-medium text-ink-muted">Rating</span>
        <div className="mt-1.5 flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              aria-label={`Rate ${star} stars`}
              className="rounded p-1 hover:scale-110 transition-transform"
            >
              <Star
                className={`h-5 w-5 ${
                  star <= rating
                    ? "fill-amber-400 text-amber-400"
                    : "text-slate-300"
                }`}
              />
            </button>
          ))}
        </div>
        {fieldErrors.rating && (
          <p role="alert" className="mt-1 text-xs text-rose-600">
            {fieldErrors.rating[0]}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="review-comment"
          className="block text-xs font-medium text-ink-muted"
        >
          Your Review
        </label>
        <textarea
          id="review-comment"
          rows={3}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          aria-describedby={fieldErrors.comment ? "review-comment-error" : undefined}
          placeholder="Share how the product performs..."
          className="mt-1.5 w-full rounded-xl border border-border-warm bg-white p-3 text-sm focus:border-brand focus:outline-none"
        />
        {fieldErrors.comment && (
          <p id="review-comment-error" role="alert" className="mt-1 text-xs text-rose-600">
            {fieldErrors.comment[0]}
          </p>
        )}
      </div>

      {feedback && (
        <p
          role="alert"
          className={`rounded-lg px-3 py-2 text-xs font-medium ${
            feedback.type === "success"
              ? "bg-emerald-100 text-emerald-800"
              : "bg-rose-100 text-rose-800"
          }`}
        >
          {feedback.text}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover disabled:opacity-50"
      >
        {isPending
          ? "Saving..."
          : existingReview
            ? "Update Review"
            : "Submit Review"}
      </button>
    </form>
  );
}
