import { z } from "zod";

export const productSchema = z.object({
  name: z.string().trim().min(2, "Product name must be at least 2 characters").max(120),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(2000),
  price: z.coerce
    .number({ message: "Price must be a valid number" })
    .min(1, "Price must be at least 1")
    .max(10000000, "Price is too large"),
  stock: z.coerce
    .number({ message: "Stock must be a valid number" })
    .int("Stock must be a whole number")
    .min(0, "Stock cannot be negative")
    .max(100000),
  category: z.string().trim().min(2, "Category is required").max(60),
  subCategory: z.string().trim().min(2, "Subcategory is required").max(60),
  brand: z.string().trim().min(2, "Brand is required").max(60),
  imagesText: z
    .string()
    .trim()
    .min(1, "Provide at least one image URL or path"),
  variantsText: z
    .string()
    .trim()
    .min(1, "Provide at least one variant (comma-separated)"),
  isActive: z.boolean().default(true),
});

export const productApiSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().min(10).max(2000),
  price: z.coerce.number().min(1).max(10000000),
  stock: z.coerce.number().int().min(0).max(100000),
  category: z.string().trim().min(2).max(60),
  subCategory: z.string().trim().min(2).max(60).default("General"),
  brand: z.string().trim().min(2).max(60),
  images: z.array(z.string().trim().min(1)).min(1, "At least one image is required"),
  variants: z.array(z.string().trim().min(1)).min(1, "At least one variant is required"),
  isActive: z.boolean().optional().default(true),
});

export type ProductFormInput = z.input<typeof productSchema>;
export type ProductApiInput = z.infer<typeof productApiSchema>;

export function parseCsvList(input: string, fallback: string[] = []): string[] {
  const items = input
    .split(/[\n,]+/)
    .map((item) => item.trim())
    .filter(Boolean);
  return items.length > 0 ? items : fallback;
}
