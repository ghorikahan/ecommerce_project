"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { getAllowedTransitions, type TransitionRule } from "@/lib/order-status";
import {
  adminOrderTransitionAction,
  userOrderTransitionAction,
} from "@/actions/order.actions";
import type { OrderStatus, UserRole } from "@/types";

interface OrderTransitionButtonsProps {
  orderId: string;
  currentStatus: OrderStatus;
  role: UserRole;
  deliveredAt?: string;
}

export function OrderTransitionButtons({
  orderId,
  currentStatus,
  role,
  deliveredAt,
}: OrderTransitionButtonsProps) {
  const router = useRouter();
  const allowed = getAllowedTransitions(currentStatus, role, deliveredAt);
  const [activeRule, setActiveRule] = useState<TransitionRule | null>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  if (allowed.length === 0) {
    return null;
  }

  const executeTransition = (rule: TransitionRule, reasonText?: string) => {
    setError(null);
    startTransition(async () => {
      const action =
        role === "ADMIN" ? adminOrderTransitionAction : userOrderTransitionAction;
      const res = await action({
        orderId,
        targetStatus: rule.to,
        note: reasonText,
      });

      if (!res.success) {
        setError(
          res.fieldErrors?.note?.[0] ?? res.message ?? "Could not update order."
        );
        return;
      }

      setActiveRule(null);
      setNote("");
      router.refresh();
    });
  };

  const buttonClass = (variant: TransitionRule["variant"]) => {
    switch (variant) {
      case "primary":
        return "bg-brand text-white hover:bg-brand-hover";
      case "warning":
        return "bg-amber-600 text-white hover:bg-amber-700";
      case "danger":
        return "border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100";
      default:
        return "border border-border-warm bg-white text-slate-700 hover:bg-surface-muted/60";
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2.5">
        {allowed.map((rule) => (
          <button
            key={rule.to}
            type="button"
            disabled={isPending}
            onClick={() => {
              setError(null);
              if (rule.requiresReason) {
                setActiveRule(rule);
              } else {
                executeTransition(rule);
              }
            }}
            className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors disabled:opacity-50 ${buttonClass(
              rule.variant
            )}`}
          >
            {isPending && !activeRule ? "Updating..." : rule.label}
          </button>
        ))}
      </div>

      {activeRule && (
        <div className="rounded-2xl border border-border-warm bg-surface-muted/60 p-4 space-y-3">
          <p className="text-sm font-semibold text-ink">
            Confirm: {activeRule.label}
          </p>
          <div>
            <label
              htmlFor="transition-reason"
              className="block text-xs font-medium text-ink-muted"
            >
              Reason (required)
            </label>
            <textarea
              id="transition-reason"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Please state your reason..."
              className="mt-1 w-full rounded-xl border border-border-warm bg-white p-2.5 text-sm focus:border-brand focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isPending}
              onClick={() => executeTransition(activeRule, note)}
              className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
            >
              {isPending ? "Submitting..." : `Confirm ${activeRule.label}`}
            </button>
            <button
              type="button"
              disabled={isPending}
              onClick={() => {
                setActiveRule(null);
                setNote("");
                setError(null);
              }}
              className="rounded-xl border border-border-warm bg-white px-4 py-2 text-xs font-semibold text-ink-muted hover:bg-surface-muted"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700"
        >
          {error}
        </p>
      )}
    </div>
  );
}
