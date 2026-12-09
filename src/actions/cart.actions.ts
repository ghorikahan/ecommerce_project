"use server";

import { z } from "zod";
import { getCurrentUser } from "@/lib/auth-helpers";
import {
  mergeAndSaveUserCart,
  replaceUserCart,
} from "@/lib/services/cart.service";
import { cartSyncSchema, type CartSyncInput } from "@/lib/validations/cart.schema";
import type { ActionResult, CartItemDTO } from "@/types";

export async function syncCartAction(
  input: CartSyncInput
): Promise<ActionResult<CartItemDTO[]>> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, message: "Unauthorized." };
  }

  const parsed = cartSyncSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid cart payload.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  try {
    const items = await mergeAndSaveUserCart(user.id, parsed.data.items);
    return { success: true, message: "Cart synced.", data: items };
  } catch {
    return { success: false, message: "Failed to sync cart." };
  }
}

export async function saveCartAction(
  input: CartSyncInput
): Promise<ActionResult<CartItemDTO[]>> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, message: "Unauthorized." };
  }

  const parsed = cartSyncSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid cart payload.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  try {
    const items = await replaceUserCart(user.id, parsed.data.items);
    return { success: true, message: "Cart saved.", data: items };
  } catch {
    return { success: false, message: "Failed to save cart." };
  }
}
