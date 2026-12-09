import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Cart } from "@/models/Cart";
import { Product } from "@/models/Product";
import type { CartItemDTO } from "@/types";
import type { CartSyncInput } from "@/lib/validations/cart.schema";

async function hydrateCartItems(
  rawItems: Array<{ product: unknown; variant: string; quantity: number }>
): Promise<{
  dtoItems: CartItemDTO[];
  dbItems: Array<{ product: mongoose.Types.ObjectId; variant: string; quantity: number }>;
}> {
  if (rawItems.length === 0) {
    return { dtoItems: [], dbItems: [] };
  }

  const validIds = rawItems
    .map((item) => String(item.product))
    .filter((id) => mongoose.Types.ObjectId.isValid(id));

  if (validIds.length === 0) {
    return { dtoItems: [], dbItems: [] };
  }

  const products = await Product.find({
    _id: { $in: validIds },
    isActive: true,
    stock: { $gt: 0 },
  }).lean();

  const productMap = new Map(products.map((p) => [String(p._id), p]));

  const mergedMap = new Map<
    string,
    { productDoc: (typeof products)[number]; variant: string; quantity: number }
  >();

  for (const item of rawItems) {
    const productId = String(item.product);
    const productDoc = productMap.get(productId);
    if (!productDoc) continue;

    const variant = item.variant?.trim() || productDoc.variants?.[0] || "Standard";
    const key = `${productId}::${variant}`;
    const existing = mergedMap.get(key);
    const combinedQty = (existing?.quantity ?? 0) + Math.max(1, Math.floor(item.quantity));
    const cappedQty = Math.min(combinedQty, productDoc.stock);

    if (cappedQty >= 1) {
      mergedMap.set(key, { productDoc, variant, quantity: cappedQty });
    }
  }

  const dtoItems: CartItemDTO[] = [];
  const dbItems: Array<{ product: mongoose.Types.ObjectId; variant: string; quantity: number }> = [];

  for (const entry of mergedMap.values()) {
    dtoItems.push({
      productId: String(entry.productDoc._id),
      name: entry.productDoc.name,
      price: entry.productDoc.price,
      image: entry.productDoc.images?.[0] ?? "/images/indiamart-logo.png",
      variant: entry.variant,
      quantity: entry.quantity,
      stock: entry.productDoc.stock,
    });
    dbItems.push({
      product: new mongoose.Types.ObjectId(String(entry.productDoc._id)),
      variant: entry.variant,
      quantity: entry.quantity,
    });
  }

  return { dtoItems, dbItems };
}

export async function getUserCart(userId: string): Promise<CartItemDTO[]> {
  if (!mongoose.Types.ObjectId.isValid(userId)) return [];
  await connectToDatabase();

  const cart = await Cart.findOne({ user: userId }).lean();
  if (!cart || cart.items.length === 0) return [];

  const { dtoItems, dbItems } = await hydrateCartItems(cart.items);
  if (dbItems.length !== cart.items.length) {
    await Cart.updateOne({ user: userId }, { $set: { items: dbItems } });
  }

  return dtoItems;
}

/**
 * Merges guest localStorage cart items into the user's saved DB cart.
 */
export async function mergeAndSaveUserCart(
  userId: string,
  localItems: CartSyncInput["items"]
): Promise<CartItemDTO[]> {
  await connectToDatabase();
  const existingCart = await Cart.findOne({ user: userId }).lean();

  const combined = [
    ...(existingCart?.items.map((item) => ({
      product: item.product,
      variant: item.variant,
      quantity: item.quantity,
    })) ?? []),
    ...localItems.map((item) => ({
      product: item.productId,
      variant: item.variant,
      quantity: item.quantity,
    })),
  ];

  const { dtoItems, dbItems } = await hydrateCartItems(combined);

  await Cart.findOneAndUpdate(
    { user: userId },
    { $set: { items: dbItems } },
    { upsert: true, returnDocument: "after" }
  );

  return dtoItems;
}

/**
 * Replaces the user's DB cart with the provided validated item list.
 */
export async function replaceUserCart(
  userId: string,
  items: CartSyncInput["items"]
): Promise<CartItemDTO[]> {
  await connectToDatabase();

  const { dtoItems, dbItems } = await hydrateCartItems(
    items.map((item) => ({
      product: item.productId,
      variant: item.variant,
      quantity: item.quantity,
    }))
  );

  await Cart.findOneAndUpdate(
    { user: userId },
    { $set: { items: dbItems } },
    { upsert: true, returnDocument: "after" }
  );

  return dtoItems;
}

export async function clearUserCart(userId: string): Promise<void> {
  if (!mongoose.Types.ObjectId.isValid(userId)) return;
  await connectToDatabase();
  await Cart.findOneAndUpdate(
    { user: userId },
    { $set: { items: [] } },
    { upsert: true }
  );
}
