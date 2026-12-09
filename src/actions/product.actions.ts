"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth-helpers";
import {
  createProduct,
  deleteProduct,
  updateProduct,
} from "@/lib/services/product.service";
import { ServiceError } from "@/lib/services/errors";
import {
  parseCsvList,
  productSchema,
  type ProductFormInput,
} from "@/lib/validations/product.schema";
import type { ActionResult, ProductDTO } from "@/types";

function revalidateStorefront(productId?: string) {
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/categories");
  revalidatePath("/admin");
  revalidatePath("/admin/products");
  if (productId) {
    revalidatePath(`/products/${productId}`);
    revalidatePath(`/admin/products/${productId}/edit`);
  }
}

export async function createProductAction(
  input: ProductFormInput
): Promise<ActionResult<ProductDTO>> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, message: "Unauthorized. Please log in." };
  }
  if (user.role !== "ADMIN") {
    return { success: false, message: "Forbidden. Admin access required." };
  }

  const parsed = productSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the product validation errors.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  try {
    const images = parseCsvList(parsed.data.imagesText, [
      "/images/indiamart-logo.png",
    ]);
    const variants = parseCsvList(parsed.data.variantsText, ["Standard"]);

    const product = await createProduct({
      name: parsed.data.name,
      description: parsed.data.description,
      price: parsed.data.price,
      stock: parsed.data.stock,
      category: parsed.data.category,
      subCategory: parsed.data.subCategory,
      brand: parsed.data.brand,
      images,
      variants,
      isActive: parsed.data.isActive,
    });

    revalidateStorefront(product._id);
    return {
      success: true,
      message: "Product created successfully.",
      data: product,
    };
  } catch (error) {
    if (error instanceof ServiceError) {
      return { success: false, message: error.message };
    }
    return { success: false, message: "Failed to create product." };
  }
}

export async function updateProductAction(
  productId: string,
  input: ProductFormInput
): Promise<ActionResult<ProductDTO>> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, message: "Unauthorized. Please log in." };
  }
  if (user.role !== "ADMIN") {
    return { success: false, message: "Forbidden. Admin access required." };
  }

  const parsed = productSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the product validation errors.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  try {
    const images = parseCsvList(parsed.data.imagesText, [
      "/images/indiamart-logo.png",
    ]);
    const variants = parseCsvList(parsed.data.variantsText, ["Standard"]);

    const product = await updateProduct(productId, {
      name: parsed.data.name,
      description: parsed.data.description,
      price: parsed.data.price,
      stock: parsed.data.stock,
      category: parsed.data.category,
      subCategory: parsed.data.subCategory,
      brand: parsed.data.brand,
      images,
      variants,
      isActive: parsed.data.isActive,
    });

    revalidateStorefront(productId);
    return {
      success: true,
      message: "Product updated successfully.",
      data: product,
    };
  } catch (error) {
    if (error instanceof ServiceError) {
      return { success: false, message: error.message };
    }
    return { success: false, message: "Failed to update product." };
  }
}

export async function deleteProductAction(
  productId: string
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, message: "Unauthorized. Please log in." };
  }
  if (user.role !== "ADMIN") {
    return { success: false, message: "Forbidden. Admin access required." };
  }

  try {
    const res = await deleteProduct(productId);
    revalidateStorefront(productId);
    return {
      success: true,
      message: res.softDeleted
        ? "Product has past orders, so it was deactivated (hidden from storefront)."
        : "Product deleted permanently.",
    };
  } catch (error) {
    if (error instanceof ServiceError) {
      return { success: false, message: error.message };
    }
    return { success: false, message: "Failed to delete product." };
  }
}
