import type { OrderStatus, UserRole } from "@/types";

export const ORDER_STATUSES: readonly OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURNED",
  "RETURN_REJECTED",
] as const;

export const TERMINAL_STATUSES: readonly OrderStatus[] = [
  "CANCELLED",
  "REJECTED",
  "RETURNED",
  "RETURN_REJECTED",
] as const;

export const STOCK_RESTORE_STATUSES: readonly OrderStatus[] = [
  "CANCELLED",
  "REJECTED",
  "RETURNED",
] as const;

export const REASON_REQUIRED_STATUSES: readonly OrderStatus[] = [
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURN_REJECTED",
] as const;

export const RETURN_WINDOW_DAYS = 7;

export interface TransitionRule {
  to: OrderStatus;
  allowedRoles: readonly UserRole[];
  label: string;
  requiresReason: boolean;
  variant: "primary" | "danger" | "warning" | "neutral";
}

export const ALLOWED_TRANSITIONS: Record<OrderStatus, readonly TransitionRule[]> = {
  PENDING: [
    {
      to: "CONFIRMED",
      allowedRoles: ["ADMIN"],
      label: "Confirm Order",
      requiresReason: false,
      variant: "primary",
    },
    {
      to: "REJECTED",
      allowedRoles: ["ADMIN"],
      label: "Reject Order",
      requiresReason: true,
      variant: "danger",
    },
    {
      to: "CANCELLED",
      allowedRoles: ["USER", "ADMIN"],
      label: "Cancel Order",
      requiresReason: true,
      variant: "danger",
    },
  ],
  CONFIRMED: [
    {
      to: "SHIPPED",
      allowedRoles: ["ADMIN"],
      label: "Mark Shipped",
      requiresReason: false,
      variant: "primary",
    },
    {
      to: "REJECTED",
      allowedRoles: ["ADMIN"],
      label: "Reject Order",
      requiresReason: true,
      variant: "danger",
    },
    {
      to: "CANCELLED",
      allowedRoles: ["USER", "ADMIN"],
      label: "Cancel Order",
      requiresReason: true,
      variant: "danger",
    },
  ],
  SHIPPED: [
    {
      to: "DELIVERED",
      allowedRoles: ["ADMIN"],
      label: "Mark Delivered",
      requiresReason: false,
      variant: "primary",
    },
  ],
  DELIVERED: [
    {
      to: "RETURN_REQUESTED",
      allowedRoles: ["USER"],
      label: "Request Return",
      requiresReason: true,
      variant: "warning",
    },
  ],
  RETURN_REQUESTED: [
    {
      to: "RETURNED",
      allowedRoles: ["ADMIN"],
      label: "Approve Return",
      requiresReason: false,
      variant: "primary",
    },
    {
      to: "RETURN_REJECTED",
      allowedRoles: ["ADMIN"],
      label: "Reject Return",
      requiresReason: true,
      variant: "danger",
    },
  ],
  CANCELLED: [],
  REJECTED: [],
  RETURNED: [],
  RETURN_REJECTED: [],
};

export function isReturnWindowOpen(deliveredAt?: Date | string | null): boolean {
  if (!deliveredAt) return false;
  const deliveredDate = new Date(deliveredAt);
  if (Number.isNaN(deliveredDate.getTime())) return false;
  const diffMs = Date.now() - deliveredDate.getTime();
  const maxMs = RETURN_WINDOW_DAYS * 24 * 60 * 60 * 1000;
  return diffMs >= 0 && diffMs <= maxMs;
}

export function getAllowedTransitions(
  currentStatus: OrderStatus,
  role: UserRole,
  deliveredAt?: Date | string | null
): TransitionRule[] {
  const rules = ALLOWED_TRANSITIONS[currentStatus] ?? [];
  return rules.filter((rule) => {
    if (!rule.allowedRoles.includes(role)) return false;
    if (rule.to === "RETURN_REQUESTED" && !isReturnWindowOpen(deliveredAt)) {
      return false;
    }
    return true;
  });
}

export function validateTransition(
  currentStatus: OrderStatus,
  targetStatus: OrderStatus,
  role: UserRole,
  deliveredAt?: Date | string | null
): { valid: boolean; reason?: string; rule?: TransitionRule } {
  const rules = ALLOWED_TRANSITIONS[currentStatus] ?? [];
  const rule = rules.find((item) => item.to === targetStatus);

  if (!rule) {
    return {
      valid: false,
      reason: `Cannot transition order from ${currentStatus} to ${targetStatus}.`,
    };
  }

  if (!rule.allowedRoles.includes(role)) {
    return {
      valid: false,
      reason: `Role ${role} is not authorized to change order status to ${targetStatus}.`,
    };
  }

  if (targetStatus === "RETURN_REQUESTED" && !isReturnWindowOpen(deliveredAt)) {
    return {
      valid: false,
      reason: `Return window of ${RETURN_WINDOW_DAYS} days after delivery has expired.`,
    };
  }

  return { valid: true, rule };
}

export const STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string; description: string }
> = {
  PENDING: {
    label: "Pending",
    badgeClass: "bg-amber-100 text-amber-800 border-amber-200",
    description: "Order placed, waiting for store confirmation.",
  },
  CONFIRMED: {
    label: "Confirmed",
    badgeClass: "bg-blue-100 text-blue-800 border-blue-200",
    description: "Order confirmed and being prepared for dispatch.",
  },
  SHIPPED: {
    label: "Shipped",
    badgeClass: "bg-indigo-100 text-indigo-800 border-indigo-200",
    description: "Handed over to the delivery courier.",
  },
  DELIVERED: {
    label: "Delivered",
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
    description: "Delivered to customer.",
  },
  CANCELLED: {
    label: "Cancelled",
    badgeClass: "bg-rose-100 text-rose-800 border-rose-200",
    description: "Order was cancelled before shipping.",
  },
  REJECTED: {
    label: "Rejected",
    badgeClass: "bg-red-100 text-red-800 border-red-200",
    description: "Order was rejected by the store.",
  },
  RETURN_REQUESTED: {
    label: "Return Requested",
    badgeClass: "bg-orange-100 text-orange-800 border-orange-200",
    description: "Customer requested a return after delivery.",
  },
  RETURNED: {
    label: "Returned",
    badgeClass: "bg-slate-200 text-slate-800 border-slate-300",
    description: "Return approved and item received back.",
  },
  RETURN_REJECTED: {
    label: "Return Rejected",
    badgeClass: "bg-zinc-200 text-zinc-800 border-zinc-300",
    description: "Return request was declined by the store.",
  },
};
