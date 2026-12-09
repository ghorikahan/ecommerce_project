"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth-helpers";
import {
  placeOrderFromCart,
  transitionOrderStatus,
} from "@/lib/services/order.service";
import { ServiceError } from "@/lib/services/errors";
import {
  shippingAddressSchema,
  type ShippingAddressInput,
} from "@/lib/validations/checkout.schema";
import { orderStatusUpdateSchema } from "@/lib/validations/order.schema";
import type { ActionResult, OrderDTO, OrderStatus } from "@/types";

export async function placeOrderAction(
  input: ShippingAddressInput
): Promise<ActionResult<OrderDTO>> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, message: "Please log in to place an order." };
  }

  const parsed = shippingAddressSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the address fields.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  let createdOrderId: string | null = null;
  try {
    const order = await placeOrderFromCart(user.id, parsed.data);
    createdOrderId = order._id;

    revalidatePath("/orders");
    revalidatePath("/products");
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath("/admin/products");
  } catch (error) {
    if (error instanceof ServiceError) {
      return { success: false, message: error.message };
    }
    return { success: false, message: "Unable to place order. Please try again." };
  }

  if (createdOrderId) {
    redirect(`/orders/${createdOrderId}/success`);
  }

  return { success: false, message: "Order creation failed." };
}

export async function userOrderTransitionAction(input: {
  orderId: string;
  targetStatus: OrderStatus;
  note?: string;
}): Promise<ActionResult<OrderDTO>> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, message: "Unauthorized. Please log in." };
  }

  const parsed = orderStatusUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please check your submission.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  try {
    const updated = await transitionOrderStatus({
      orderId: parsed.data.orderId,
      targetStatus: parsed.data.targetStatus as OrderStatus,
      actorId: user.id,
      actorRole: "USER",
      note: parsed.data.note,
    });

    revalidatePath("/orders");
    revalidatePath(`/orders/${updated._id}`);
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${updated._id}`);
    revalidatePath("/products");

    return {
      success: true,
      message: `Order updated to ${updated.status}.`,
      data: updated,
    };
  } catch (error) {
    if (error instanceof ServiceError) {
      return { success: false, message: error.message };
    }
    return { success: false, message: "Failed to update order." };
  }
}

export async function adminOrderTransitionAction(input: {
  orderId: string;
  targetStatus: OrderStatus;
  note?: string;
}): Promise<ActionResult<OrderDTO>> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, message: "Unauthorized. Please log in." };
  }
  if (user.role !== "ADMIN") {
    return { success: false, message: "Forbidden. Admin access required." };
  }

  const parsed = orderStatusUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please check the status update details.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  try {
    const updated = await transitionOrderStatus({
      orderId: parsed.data.orderId,
      targetStatus: parsed.data.targetStatus as OrderStatus,
      actorId: user.id,
      actorRole: "ADMIN",
      note: parsed.data.note,
    });

    revalidatePath("/orders");
    revalidatePath(`/orders/${updated._id}`);
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${updated._id}`);
    revalidatePath("/products");

    return {
      success: true,
      message: `Order updated to ${updated.status}.`,
      data: updated,
    };
  } catch (error) {
    if (error instanceof ServiceError) {
      return { success: false, message: error.message };
    }
    return { success: false, message: "Failed to update order status." };
  }
}
