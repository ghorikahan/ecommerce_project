import { CheckCircle2, Clock } from "lucide-react";
import { STATUS_META } from "@/lib/order-status";
import type { OrderStatusHistoryDTO } from "@/types";

export function OrderTimeline({
  history,
}: {
  history: OrderStatusHistoryDTO[];
}) {
  return (
    <ol className="space-y-4">
      {history.map((entry, idx) => {
        const isLatest = idx === history.length - 1;
        const meta = STATUS_META[entry.status];
        return (
          <li key={`${entry.status}-${idx}`} className="flex gap-3">
            <div className="flex flex-col items-center">
              <div
                className={`flex h-7 w-7 items-center justify-center rounded-full ${
                  isLatest
                    ? "bg-brand text-white"
                    : "bg-emerald-100 text-emerald-700"
                }`}
              >
                {isLatest ? (
                  <Clock className="h-3.5 w-3.5" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                )}
              </div>
              {idx < history.length - 1 && (
                <div className="mt-1 h-full w-0.5 bg-slate-200" />
              )}
            </div>

            <div className="pb-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-ink">
                  {meta?.label ?? entry.status}
                </span>
                <span className="rounded bg-surface-muted px-1.5 py-0.5 text-[10px] font-semibold text-ink-muted">
                  {entry.role}
                </span>
                <span className="text-xs text-slate-400">
                  {new Date(entry.changedAt).toLocaleString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
              {entry.note && (
                <p className="mt-1 text-xs text-ink-muted">{entry.note}</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
