import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Cart } from "@/models/Cart";
import { Order, type IOrder } from "@/models/Order";
import { Product } from "@/models/Product";
import { RevenueEntry } from "@/models/RevenueEntry";
import { User } from "@/models/User";
import { calculateShippingFee } from "@/lib/pricing";
import {
  REASON_REQUIRED_STATUSES,
  STOCK_RESTORE_STATUSES,
  validateTransition,
} from "@/lib/order-status";
import { ServiceError } from "@/lib/services/errors";
import type { OrderDTO, OrderStatus, ShippingAddressDTO, UserRole } from "@/types";

export function serializeOrder(doc: IOrder | (Record<string, unknown> & { _id: unknown })): OrderDTO {
  const raw = doc as unknown as Record<string, unknown>;
  const rawUser = raw.user as Record<string, unknown> | string | undefined;

  const userObj =
    rawUser && typeof rawUser === "object" && "_id" in rawUser
      ? {
          _id: String(rawUser._id),
          name: String(rawUser.name ?? "Customer"),
          email: String(rawUser.email ?? ""),
        }
      : {
          _id: String(rawUser ?? ""),
          name: "Customer",
          email: "",
        };

  const items = Array.isArray(raw.items)
    ? raw.items.map((item: Record<string, unknown>) => ({
        product: String(item.product),
        name: String(item.name ?? ""),
        image: String(item.image ?? "/images/indiamart-logo.png"),
        price: Number(item.price ?? 0),
        variant: String(item.variant ?? "Standard"),
        quantity: Number(item.quantity ?? 1),
      }))
    : [];

  const statusHistory = Array.isArray(raw.statusHistory)
    ? raw.statusHistory.map((entry: Record<string, unknown>) => ({
        status: String(entry.status) as OrderStatus,
        changedBy: String(entry.changedBy),
        role: String(entry.role) as UserRole,
        note: entry.note ? String(entry.note) : "",
        changedAt: entry.changedAt
          ? new Date(String(entry.changedAt)).toISOString()
          : new Date().toISOString(),
      }))
    : [];

  const addr = (raw.shippingAddress ?? {}) as Record<string, unknown>;

  return {
    _id: String(raw._id),
    orderNumber: String(raw.orderNumber ?? ""),
    user: userObj,
    items,
    shippingAddress: {
      fullName: String(addr.fullName ?? ""),
      phone: String(addr.phone ?? ""),
      addressLine: String(addr.addressLine ?? ""),
      city: String(addr.city ?? ""),
      state: String(addr.state ?? ""),
      pincode: String(addr.pincode ?? ""),
    },
    subtotal: Number(raw.subtotal ?? 0),
    shippingFee: Number(raw.shippingFee ?? 0),
    total: Number(raw.total ?? 0),
    paymentMethod: "COD",
    status: String(raw.status) as OrderStatus,
    statusHistory,
    deliveredAt: raw.deliveredAt
      ? new Date(String(raw.deliveredAt)).toISOString()
      : undefined,
    createdAt: raw.createdAt
      ? new Date(String(raw.createdAt)).toISOString()
      : new Date().toISOString(),
    updatedAt: raw.updatedAt
      ? new Date(String(raw.updatedAt)).toISOString()
      : new Date().toISOString(),
  };
}

function generateOrderNumber(): string {
  const randomSuffix = Math.floor(10000 + Math.random() * 90000);
  const timePart = Date.now().toString().slice(-4);
  return `IM-${timePart}${randomSuffix}`;
}

export async function placeOrderFromCart(
  userId: string,
  shippingAddress: ShippingAddressDTO
): Promise<OrderDTO> {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new ServiceError("Invalid user session.", 401);
  }

  await connectToDatabase();
  const cart = await Cart.findOne({ user: userId }).lean();

  if (!cart || cart.items.length === 0) {
    throw new ServiceError("Your cart is empty.", 400);
  }

  const productIds = cart.items.map((item) => item.product);
  const products = await Product.find({ _id: { $in: productIds } }).lean();
  const productMap = new Map(products.map((p) => [String(p._id), p]));

  // Pre-validate every item before modifying stock
  for (const item of cart.items) {
    const prod = productMap.get(String(item.product));
    if (!prod || !prod.isActive) {
      throw new ServiceError(
        "One or more items in your cart are no longer available.",
        409
      );
    }
    if (prod.stock < item.quantity) {
      throw new ServiceError(
        `Insufficient stock for "${prod.name}". Available: ${prod.stock}.`,
        409
      );
    }
  }

  // Atomically decrement stock with rollback guard if a concurrent request took stock
  const decremented: Array<{ productId: mongoose.Types.ObjectId; quantity: number }> = [];
  const orderItems: Array<{
    product: mongoose.Types.ObjectId;
    name: string;
    image: string;
    price: number;
    variant: string;
    quantity: number;
  }> = [];

  try {
    for (const item of cart.items) {
      const prod = productMap.get(String(item.product))!;
      const updated = await Product.findOneAndUpdate(
        { _id: prod._id, isActive: true, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
        { returnDocument: "after" }
      );

      if (!updated) {
        throw new ServiceError(
          `Sorry, "${prod.name}" just went out of stock.`,
          409
        );
      }

      decremented.push({ productId: prod._id, quantity: item.quantity });
      orderItems.push({
        product: prod._id,
        name: prod.name,
        image: prod.images?.[0] ?? "/images/indiamart-logo.png",
        price: prod.price,
        variant: item.variant || prod.variants?.[0] || "Standard",
        quantity: item.quantity,
      });
    }
  } catch (err) {
    // Roll back already decremented stock
    for (const dec of decremented) {
      await Product.updateOne(
        { _id: dec.productId },
        { $inc: { stock: dec.quantity } }
      );
    }
    throw err;
  }

  const subtotal = orderItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shippingFee = calculateShippingFee(subtotal);
  const total = subtotal + shippingFee;

  const order = await Order.create({
    orderNumber: generateOrderNumber(),
    user: new mongoose.Types.ObjectId(userId),
    items: orderItems,
    shippingAddress,
    subtotal,
    shippingFee,
    total,
    paymentMethod: "COD",
    status: "PENDING",
    statusHistory: [
      {
        status: "PENDING",
        changedBy: new mongoose.Types.ObjectId(userId),
        role: "USER",
        note: "Order placed via Cash on Delivery",
        changedAt: new Date(),
      },
    ],
  });

  await Cart.updateOne({ user: userId }, { $set: { items: [] } });

  const populated = await Order.findById(order._id)
    .populate("user", "name email")
    .lean();

  return serializeOrder(populated ?? order);
}

export interface OrderListOptions {
  userId?: string;
  isAdmin?: boolean;
  statusFilter?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export async function listOrders(options: OrderListOptions) {
  await connectToDatabase();
  const page = Math.max(1, Number(options.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(options.limit) || 10));

  const filter: Record<string, unknown> = {};

  if (!options.isAdmin) {
    if (!options.userId || !mongoose.Types.ObjectId.isValid(options.userId)) {
      return { orders: [], total: 0, page, limit, totalPages: 1 };
    }
    filter.user = new mongoose.Types.ObjectId(options.userId);
  }

  if (options.statusFilter && options.statusFilter !== "ALL") {
    if (options.statusFilter === "ACTIVE") {
      filter.status = { $in: ["PENDING", "CONFIRMED", "SHIPPED"] };
    } else if (options.statusFilter === "CANCELLED_GROUP") {
      filter.status = { $in: ["CANCELLED", "REJECTED"] };
    } else if (options.statusFilter === "RETURNS_GROUP") {
      filter.status = {
        $in: ["RETURN_REQUESTED", "RETURNED", "RETURN_REJECTED"],
      };
    } else {
      filter.status = options.statusFilter;
    }
  }

  if (options.search?.trim()) {
    const query = options.search.trim();
    const regex = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    const matchingUsers = await User.find({
      $or: [{ email: regex }, { name: regex }],
    })
      .select("_id")
      .lean();
    const userIds = matchingUsers.map((u) => u._id);

    filter.$or = [
      { orderNumber: regex },
      ...(userIds.length > 0 ? [{ user: { $in: userIds } }] : []),
    ];
  }

  const [docs, total] = await Promise.all([
    Order.find(filter)
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Order.countDocuments(filter),
  ]);

  return {
    orders: docs.map((doc) => serializeOrder(doc)),
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getOrderById(
  orderId: string,
  access: { userId: string; isAdmin: boolean }
): Promise<OrderDTO | null> {
  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    return null;
  }
  await connectToDatabase();

  const filter: Record<string, unknown> = { _id: orderId };
  if (!access.isAdmin) {
    if (!mongoose.Types.ObjectId.isValid(access.userId)) return null;
    filter.user = access.userId;
  }

  const doc = await Order.findOne(filter).populate("user", "name email").lean();
  return doc ? serializeOrder(doc) : null;
}

export async function transitionOrderStatus(params: {
  orderId: string;
  targetStatus: OrderStatus;
  actorId: string;
  actorRole: UserRole;
  note?: string;
}): Promise<OrderDTO> {
  if (!mongoose.Types.ObjectId.isValid(params.orderId)) {
    throw new ServiceError("Order not found.", 404);
  }

  await connectToDatabase();

  const existing = await Order.findById(params.orderId);
  if (!existing) {
    throw new ServiceError("Order not found.", 404);
  }

  // Ownership check for non-admins
  if (params.actorRole !== "ADMIN" && String(existing.user) !== params.actorId) {
    throw new ServiceError("Order not found.", 404);
  }

  const check = validateTransition(
    existing.status,
    params.targetStatus,
    params.actorRole,
    existing.deliveredAt
  );

  if (!check.valid) {
    throw new ServiceError(check.reason ?? "Invalid order status transition.", 409);
  }

  if (
    REASON_REQUIRED_STATUSES.includes(
      params.targetStatus as (typeof REASON_REQUIRED_STATUSES)[number]
    ) &&
    (!params.note || params.note.trim().length < 3)
  ) {
    throw new ServiceError("A reason is required for this status update.", 400);
  }

  const now = new Date();
  const setFields: Record<string, unknown> = {
    status: params.targetStatus,
  };
  if (params.targetStatus === "DELIVERED") {
    setFields.deliveredAt = now;
  }

  // Atomic conditional update to prevent race conditions
  const updated = await Order.findOneAndUpdate(
    { _id: existing._id, status: existing.status },
    {
      $set: setFields,
      $push: {
        statusHistory: {
          status: params.targetStatus,
          changedBy: new mongoose.Types.ObjectId(params.actorId),
          role: params.actorRole,
          note: params.note?.trim() || `Status updated to ${params.targetStatus}`,
          changedAt: now,
        },
      },
    },
    { returnDocument: "after" }
  )
    .populate("user", "name email")
    .lean();

  if (!updated) {
    throw new ServiceError(
      "Order status changed concurrently. Please refresh and try again.",
      409
    );
  }

  // Stock restoration rule
  if (
    STOCK_RESTORE_STATUSES.includes(
      params.targetStatus as (typeof STOCK_RESTORE_STATUSES)[number]
    )
  ) {
    for (const item of updated.items) {
      await Product.updateOne(
        { _id: item.product },
        { $inc: { stock: item.quantity } }
      );
    }
  }

  // Revenue ledger rules
  if (params.targetStatus === "DELIVERED") {
    await RevenueEntry.updateOne(
      { order: updated._id, type: "SALE" },
      {
        $setOnInsert: {
          order: updated._id,
          type: "SALE",
          amount: updated.total,
        },
      },
      { upsert: true }
    );
  } else if (params.targetStatus === "RETURNED") {
    await RevenueEntry.updateOne(
      { order: updated._id, type: "REFUND" },
      {
        $setOnInsert: {
          order: updated._id,
          type: "REFUND",
          amount: -Math.abs(updated.total),
        },
      },
      { upsert: true }
    );
  }

  return serializeOrder(updated);
}
