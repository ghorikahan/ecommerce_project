"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { ReviewForm } from "@/components/store/ReviewForm";
import type { ReviewDTO } from "@/types";

export function VerifiedReviewBox({ productId }: { productId: string }) {
  const { status } = useSession();
  const [eligible, setEligible] = useState(false);
  const [existingReview, setExistingReview] = useState<ReviewDTO | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (status === "loading") return;
    if (status === "unauthenticated") {
      return;
    }

    let cancelled = false;
    const loadEligibility = async () => {
      try {
        const res = await fetch(`/api/products/${productId}/review-eligibility`);
        if (!res.ok) return;
        const data = (await res.json()) as {
          eligible: boolean;
          existingReview: ReviewDTO | null;
        };
        if (!cancelled) {
          setEligible(data.eligible);
          setExistingReview(data.existingReview);
          setChecked(true);
        }
      } catch {
        if (!cancelled) setChecked(true);
      }
    };

    void loadEligibility();
    return () => {
      cancelled = true;
    };
  }, [productId, status]);

  if (status !== "authenticated") {
    return (
      <div className="rounded-xl border border-border-warm bg-surface-muted/60 px-4 py-3 text-sm text-ink-muted">
        Sign in after receiving this product to leave a verified review.
      </div>
    );
  }

  if (!checked) {
    return (
      <div className="h-12 animate-pulse rounded-xl bg-surface-muted" />
    );
  }

  if (!eligible) {
    return (
      <div className="rounded-xl border border-border-warm bg-surface-muted/60 px-4 py-3 text-sm text-ink-muted">
        Only customers with a <strong>Delivered</strong> order for this product can
        submit a review.
      </div>
    );
  }

  return <ReviewForm productId={productId} existingReview={existingReview} />;
}
