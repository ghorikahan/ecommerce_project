import { getRelatedProducts } from "@/lib/services/product.service";
import { ProductCard } from "@/components/store/ProductCard";

export async function RelatedProductsSection({
  productId,
  category,
}: {
  productId: string;
  category: string;
}) {
  const related = await getRelatedProducts(productId, category, 4);
  if (related.length === 0) return null;

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold text-ink">Related in {category}</h2>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {related.map((item) => (
          <ProductCard key={item._id} product={item} />
        ))}
      </div>
    </section>
  );
}
