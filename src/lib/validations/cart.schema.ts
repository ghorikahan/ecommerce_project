import { z } from "zod";

export const cartItemSchema = z.object({
  productId: z.string().trim().min(1),
  variant: z.string().trim().min(1).default("Standard"),
  quantity: z.coerce.number().int().min(1).max(999),
});

export const cartSyncSchema = z.object({
  items: z.array(cartItemSchema).max(100),
});

export type CartSyncInput = z.infer<typeof cartSyncSchema>;
