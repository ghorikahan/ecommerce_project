import { z } from "zod";
import { ORDER_STATUSES, REASON_REQUIRED_STATUSES } from "@/lib/order-status";

export const orderStatusUpdateSchema = z
  .object({
    orderId: z.string().trim().min(1, "Order ID is required"),
    targetStatus: z.enum(ORDER_STATUSES as [string, ...string[]]),
    note: z.string().trim().max(400, "Reason must be under 400 characters").optional(),
  })
  .superRefine((data, ctx) => {
    if (
      REASON_REQUIRED_STATUSES.includes(data.targetStatus as (typeof REASON_REQUIRED_STATUSES)[number]) &&
      (!data.note || data.note.trim().length < 3)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["note"],
        message: "Please provide a brief reason (at least 3 characters).",
      });
    }
  });

export type OrderStatusUpdateInput = z.infer<typeof orderStatusUpdateSchema>;
