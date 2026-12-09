import mongoose from "mongoose";
import { connectToDatabase, isDatabaseConfigured } from "@/lib/mongodb";
import { Product, type IProduct } from "@/models/Product";
import { Order } from "@/models/Order";
import { ServiceError } from "@/lib/services/errors";
import type { ProductDTO } from "@/types";
import type { ProductApiInput } from "@/lib/validations/product.schema";

export interface ProductQueryOptions {
  search?: string;
  category?: string;
  subCategory?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  page?: number;
  limit?: number;
  includeInactive?: boolean;
}

export interface ProductListResult {
  products: ProductDTO[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CategoryTreeItem {
  category: string;
  subCategories: string[];
  count: number;
}

export interface FilterOptionsResult {
  categories: CategoryTreeItem[];
  brands: string[];
  minPrice: number;
  maxPrice: number;
}

export function serializeProduct(doc: IProduct | (Record<string, unknown> & { _id: unknown })): ProductDTO {
  const raw = doc as unknown as Record<string, unknown>;
  return {
    _id: String(raw._id),
    name: String(raw.name ?? ""),
    description: String(raw.description ?? ""),
    price: Number(raw.price ?? 0),
    stock: Number(raw.stock ?? 0),
    category: String(raw.category ?? ""),
    subCategory: String(raw.subCategory ?? "General"),
    brand: String(raw.brand ?? ""),
    images: Array.isArray(raw.images) ? raw.images.map(String) : [],
    variants: Array.isArray(raw.variants) && raw.variants.length > 0
      ? raw.variants.map(String)
      : ["Standard"],
    rating: Number(raw.rating ?? 0),
    numReviews: Number(raw.numReviews ?? 0),
    isActive: Boolean(raw.isActive ?? true),
    createdAt: raw.createdAt ? new Date(String(raw.createdAt)).toISOString() : undefined,
    updatedAt: raw.updatedAt ? new Date(String(raw.updatedAt)).toISOString() : undefined,
  };
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function listProducts(options: ProductQueryOptions = {}): Promise<ProductListResult> {
  if (!isDatabaseConfigured()) {
    return { products: [], total: 0, page: 1, limit: 12, totalPages: 1 };
  }

  try {
    await connectToDatabase();
  } catch {
    return { products: [], total: 0, page: 1, limit: 12, totalPages: 1 };
  }

  const page = Math.max(1, Number(options.page) || 1);
  const limit = Math.min(48, Math.max(1, Number(options.limit) || 9));
  const filter: Record<string, unknown> = {};

  if (!options.includeInactive) {
    filter.isActive = true;
  }

  if (options.search?.trim()) {
    const regex = new RegExp(escapeRegex(options.search.trim()), "i");
    filter.$or = [{ name: regex }, { brand: regex }, { category: regex }, { description: regex }];
  }

  if (options.category?.trim()) {
    filter.category = new RegExp(`^${escapeRegex(options.category.trim())}$`, "i");
  }

  if (options.subCategory?.trim()) {
    filter.subCategory = new RegExp(`^${escapeRegex(options.subCategory.trim())}$`, "i");
  }

  if (options.brand?.trim()) {
    filter.brand = new RegExp(`^${escapeRegex(options.brand.trim())}$`, "i");
  }

  if (options.minPrice !== undefined || options.maxPrice !== undefined) {
    const priceFilter: Record<string, number> = {};
    if (options.minPrice !== undefined && !Number.isNaN(options.minPrice)) {
      priceFilter.$gte = options.minPrice;
    }
    if (options.maxPrice !== undefined && !Number.isNaN(options.maxPrice)) {
      priceFilter.$lte = options.maxPrice;
    }
    if (Object.keys(priceFilter).length > 0) {
      filter.price = priceFilter;
    }
  }

  let sortObj: Record<string, 1 | -1> = { createdAt: -1 };
  switch (options.sort) {
    case "price_asc":
      sortObj = { price: 1 };
      break;
    case "price_desc":
      sortObj = { price: -1 };
      break;
    case "rating":
      sortObj = { rating: -1, numReviews: -1 };
      break;
    case "oldest":
      sortObj = { createdAt: 1 };
      break;
    default:
      sortObj = { createdAt: -1 };
      break;
  }

  const [docs, total] = await Promise.all([
    Product.find(filter)
      .sort(sortObj)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Product.countDocuments(filter),
  ]);

  return {
    products: docs.map((doc) => serializeProduct(doc)),
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getProductFilterOptions(): Promise<FilterOptionsResult> {
  if (!isDatabaseConfigured()) {
    return { categories: [], brands: [], minPrice: 0, maxPrice: 0 };
  }
  try {
    await connectToDatabase();
  } catch {
    return { categories: [], brands: [], minPrice: 0, maxPrice: 0 };
  }

  const [categoryAgg, brands, priceStats] = await Promise.all([
    Product.aggregate<{ _id: string; subCategories: string[]; count: number }>([
      { $match: { isActive: true } },
      {
        $group: {
          _id: "$category",
          subCategories: { $addToSet: "$subCategory" },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Product.distinct("brand", { isActive: true }),
    Product.aggregate<{ minPrice: number; maxPrice: number }>([
      { $match: { isActive: true } },
      {
        $group: {
          _id: null,
          minPrice: { $min: "$price" },
          maxPrice: { $max: "$price" },
        },
      },
    ]),
  ]);

  return {
    categories: categoryAgg.map((item) => ({
      category: item._id,
      subCategories: item.subCategories.filter(Boolean).sort(),
      count: item.count,
    })),
    brands: (brands as string[]).filter(Boolean).sort(),
    minPrice: priceStats[0]?.minPrice ?? 0,
    maxPrice: priceStats[0]?.maxPrice ?? 0,
  };
}

export async function getProductById(
  id: string,
  options: { includeInactive?: boolean } = {}
): Promise<ProductDTO | null> {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return null;
  }
  if (!isDatabaseConfigured()) {
    return null;
  }
  try {
    await connectToDatabase();
  } catch {
    return null;
  }

  const filter: Record<string, unknown> = { _id: id };
  if (!options.includeInactive) {
    filter.isActive = true;
  }

  const doc = await Product.findOne(filter).lean();
  return doc ? serializeProduct(doc) : null;
}

export async function getRelatedProducts(
  productId: string,
  category: string,
  limit = 4
): Promise<ProductDTO[]> {
  if (!isDatabaseConfigured()) return [];
  try {
    await connectToDatabase();
  } catch {
    return [];
  }

  const excludeId = mongoose.Types.ObjectId.isValid(productId)
    ? new mongoose.Types.ObjectId(productId)
    : undefined;

  const docs = await Product.find({
    isActive: true,
    category,
    ...(excludeId ? { _id: { $ne: excludeId } } : {}),
  })
    .sort({ rating: -1 })
    .limit(limit)
    .lean();

  return docs.map((doc) => serializeProduct(doc));
}

export async function getActiveProductIds(limit = 20): Promise<string[]> {
  if (!isDatabaseConfigured()) return [];
  try {
    await connectToDatabase();
    const docs = await Product.find({ isActive: true })
      .sort({ createdAt: -1 })
      .limit(limit)
      .select("_id")
      .lean();
    return docs.map((d) => String(d._id));
  } catch {
    return [];
  }
}

export async function createProduct(input: ProductApiInput): Promise<ProductDTO> {
  await connectToDatabase();
  const created = await Product.create({
    name: input.name,
    description: input.description,
    price: input.price,
    stock: input.stock,
    category: input.category,
    subCategory: input.subCategory || "General",
    brand: input.brand,
    images: input.images,
    variants: input.variants.length > 0 ? input.variants : ["Standard"],
    isActive: input.isActive ?? true,
  });
  return serializeProduct(created);
}

export async function updateProduct(
  id: string,
  input: Partial<ProductApiInput>
): Promise<ProductDTO> {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ServiceError("Product not found.", 404);
  }
  await connectToDatabase();

  const updated = await Product.findByIdAndUpdate(
    id,
    { $set: input },
    { returnDocument: "after", runValidators: true }
  ).lean();

  if (!updated) {
    throw new ServiceError("Product not found.", 404);
  }

  return serializeProduct(updated);
}

export async function deleteProduct(id: string): Promise<{ softDeleted: boolean }> {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ServiceError("Product not found.", 404);
  }
  await connectToDatabase();

  const existing = await Product.findById(id);
  if (!existing) {
    throw new ServiceError("Product not found.", 404);
  }

  const hasOrders = await Order.exists({ "items.product": existing._id });
  if (hasOrders) {
    existing.isActive = false;
    await existing.save();
    return { softDeleted: true };
  }

  await Product.deleteOne({ _id: existing._id });
  return { softDeleted: false };
}
