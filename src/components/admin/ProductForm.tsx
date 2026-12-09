"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  productSchema,
  type ProductFormInput,
} from "@/lib/validations/product.schema";
import type { ActionResult, ProductDTO } from "@/types";

interface ProductFormProps {
  mode: "create" | "edit";
  initialProduct?: ProductDTO;
  submitAction: (input: ProductFormInput) => Promise<ActionResult<ProductDTO>>;
}

export function ProductForm({
  mode,
  initialProduct,
  submitAction,
}: ProductFormProps) {
  const router = useRouter();
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormInput>({
    resolver: zodResolver(productSchema),
    defaultValues: initialProduct
      ? {
          name: initialProduct.name,
          description: initialProduct.description,
          price: initialProduct.price,
          stock: initialProduct.stock,
          category: initialProduct.category,
          subCategory: initialProduct.subCategory,
          brand: initialProduct.brand,
          imagesText: initialProduct.images.join(", "),
          variantsText: initialProduct.variants.join(", "),
          isActive: initialProduct.isActive,
        }
      : {
          name: "",
          description: "",
          price: 999,
          stock: 10,
          category: "",
          subCategory: "",
          brand: "",
          imagesText: "",
          variantsText: "Standard",
          isActive: true,
        },
  });

  const onSubmit = async (data: ProductFormInput) => {
    setFeedback(null);
    const res = await submitAction(data);
    if (!res.success) {
      setFeedback({ type: "error", text: res.message });
      if (res.fieldErrors) {
        for (const [field, msgs] of Object.entries(res.fieldErrors)) {
          if (msgs?.[0]) {
            setError(field as keyof ProductFormInput, {
              type: "server",
              message: msgs[0],
            });
          }
        }
      }
      return;
    }

    setFeedback({ type: "success", text: res.message });
    router.push("/admin/products");
    router.refresh();
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="prod-name"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
          >
            Product Name
          </label>
          <input
            id="prod-name"
            type="text"
            aria-describedby={errors.name ? "prod-name-error" : undefined}
            {...register("name")}
            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
          />
          {errors.name && (
            <p id="prod-name-error" role="alert" className="mt-1 text-xs text-rose-600">
              {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="prod-brand"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
          >
            Brand
          </label>
          <input
            id="prod-brand"
            type="text"
            aria-describedby={errors.brand ? "prod-brand-error" : undefined}
            {...register("brand")}
            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
          />
          {errors.brand && (
            <p id="prod-brand-error" role="alert" className="mt-1 text-xs text-rose-600">
              {errors.brand.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="prod-desc"
          className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
        >
          Description
        </label>
        <textarea
          id="prod-desc"
          rows={4}
          aria-describedby={errors.description ? "prod-desc-error" : undefined}
          {...register("description")}
          className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
        />
        {errors.description && (
          <p id="prod-desc-error" role="alert" className="mt-1 text-xs text-rose-600">
            {errors.description.message}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label
            htmlFor="prod-price"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
          >
            Price (₹)
          </label>
          <input
            id="prod-price"
            type="number"
            aria-describedby={errors.price ? "prod-price-error" : undefined}
            {...register("price")}
            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
          />
          {errors.price && (
            <p id="prod-price-error" role="alert" className="mt-1 text-xs text-rose-600">
              {errors.price.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="prod-stock"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
          >
            Stock
          </label>
          <input
            id="prod-stock"
            type="number"
            aria-describedby={errors.stock ? "prod-stock-error" : undefined}
            {...register("stock")}
            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
          />
          {errors.stock && (
            <p id="prod-stock-error" role="alert" className="mt-1 text-xs text-rose-600">
              {errors.stock.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="prod-cat"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
          >
            Category
          </label>
          <input
            id="prod-cat"
            type="text"
            placeholder="Electronics"
            aria-describedby={errors.category ? "prod-cat-error" : undefined}
            {...register("category")}
            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
          />
          {errors.category && (
            <p id="prod-cat-error" role="alert" className="mt-1 text-xs text-rose-600">
              {errors.category.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="prod-subcat"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
          >
            Subcategory
          </label>
          <input
            id="prod-subcat"
            type="text"
            placeholder="Mobile"
            aria-describedby={errors.subCategory ? "prod-subcat-error" : undefined}
            {...register("subCategory")}
            className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
          />
          {errors.subCategory && (
            <p
              id="prod-subcat-error"
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {errors.subCategory.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="prod-images"
          className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
        >
          Image URLs / Paths (comma-separated)
        </label>
        <input
          id="prod-images"
          type="text"
          placeholder="https://images.unsplash.com/..."
          aria-describedby={errors.imagesText ? "prod-images-error" : undefined}
          {...register("imagesText")}
          className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
        />
        {errors.imagesText && (
          <p id="prod-images-error" role="alert" className="mt-1 text-xs text-rose-600">
            {errors.imagesText.message}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="prod-variants"
          className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
        >
          Variants (comma-separated)
        </label>
        <input
          id="prod-variants"
          type="text"
          placeholder="Black, Silver"
          aria-describedby={errors.variantsText ? "prod-variants-error" : undefined}
          {...register("variantsText")}
          className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
        />
        {errors.variantsText && (
          <p
            id="prod-variants-error"
            role="alert"
            className="mt-1 text-xs text-rose-600"
          >
            {errors.variantsText.message}
          </p>
        )}
      </div>

      <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
        <input
          type="checkbox"
          {...register("isActive")}
          className="h-4 w-4 rounded border-slate-300 text-blue-600"
        />
        Active (visible on storefront)
      </label>

      {feedback && (
        <div
          role="alert"
          className={`rounded-xl px-4 py-3 text-sm font-medium ${
            feedback.type === "success"
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-rose-50 text-rose-800 border border-rose-200"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {isSubmitting
            ? "Saving..."
            : mode === "create"
              ? "Create Product"
              : "Save Changes"}
        </button>

        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
