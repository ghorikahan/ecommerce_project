import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Order } from "@/models/Order";
import { Wishlist } from "@/models/Wishlist";
import { Product } from "@/models/Product";
import { ServiceError } from "@/lib/services/errors";
import { serializeProduct } from "@/lib/services/product.service";

export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
}) {
  await connectToDatabase();
  const email = input.email.toLowerCase().trim();

  const existing = await User.findOne({ email }).select("_id").lean();
  if (existing) {
    throw new ServiceError("An account with this email already exists.", 409);
  }

  const hashedPassword = await bcrypt.hash(input.password, 10);
  const created = await User.create({
    name: input.name.trim(),
    email,
    password: hashedPassword,
    role: "USER",
  });

  return {
    id: String(created._id),
    name: created.name,
    email: created.email,
    role: created.role,
  };
}

export async function listUsersWithOrderCounts() {
  await connectToDatabase();

  const [users, orderAgg] = await Promise.all([
    User.find().sort({ createdAt: -1 }).lean(),
    Order.aggregate<{ _id: mongoose.Types.ObjectId; count: number; spent: number }>([
      {
        $group: {
          _id: "$user",
          count: { $sum: 1 },
          spent: { $sum: "$total" },
        },
      },
    ]),
  ]);

  const orderMap = new Map(
    orderAgg.map((entry) => [
      String(entry._id),
      { count: entry.count, spent: entry.spent },
    ])
  );

  return users.map((u) => {
    const stats = orderMap.get(String(u._id));
    return {
      _id: String(u._id),
      name: u.name,
      email: u.email,
      role: u.role,
      createdAt: u.createdAt ? new Date(u.createdAt).toISOString() : "",
      ordersCount: stats?.count ?? 0,
      totalSpent: stats?.spent ?? 0,
    };
  });
}

export async function getUserWishlistProducts(userId: string) {
  if (!mongoose.Types.ObjectId.isValid(userId)) return [];
  await connectToDatabase();

  const doc = await Wishlist.findOne({ user: userId }).lean();
  if (!doc || doc.products.length === 0) return [];

  const products = await Product.find({
    _id: { $in: doc.products },
    isActive: true,
  }).lean();

  return products.map((p) => serializeProduct(p));
}

export async function syncUserWishlist(userId: string, productIds: string[]) {
  await connectToDatabase();
  const validIds = Array.from(new Set(productIds))
    .filter((id) => mongoose.Types.ObjectId.isValid(id))
    .map((id) => new mongoose.Types.ObjectId(id));

  const existing = await Wishlist.findOne({ user: userId }).lean();
  const mergedSet = new Set<string>([
    ...(existing?.products.map(String) ?? []),
    ...validIds.map(String),
  ]);

  const activeProducts = await Product.find({
    _id: { $in: Array.from(mergedSet) },
    isActive: true,
  })
    .select("_id")
    .lean();

  const finalIds = activeProducts.map((p) => p._id);

  await Wishlist.findOneAndUpdate(
    { user: userId },
    { $set: { products: finalIds } },
    { upsert: true, returnDocument: "after" }
  );

  return finalIds.map(String);
}

export async function setUserWishlist(userId: string, productIds: string[]) {
  await connectToDatabase();
  const validIds = Array.from(new Set(productIds)).filter((id) =>
    mongoose.Types.ObjectId.isValid(id)
  );
  const activeProducts = await Product.find({
    _id: { $in: validIds },
    isActive: true,
  })
    .select("_id")
    .lean();

  const finalIds = activeProducts.map((p) => p._id);
  await Wishlist.findOneAndUpdate(
    { user: userId },
    { $set: { products: finalIds } },
    { upsert: true }
  );
  return finalIds.map(String);
}
