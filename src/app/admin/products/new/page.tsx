import { createProductAction } from "@/actions/product.actions";
import { ProductForm } from "@/components/admin/ProductForm";

export default function NewProductPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Add New Product</h1>
        <p className="text-sm text-slate-500">
          Create a new product listing with variants, pricing, and stock.
        </p>
      </div>

      <ProductForm mode="create" submitAction={createProductAction} />
    </div>
  );
}
