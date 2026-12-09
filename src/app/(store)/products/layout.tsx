import { ProductsSidebar } from "@/components/store/ProductsSidebar";

export default function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
      <aside className="lg:col-span-1">
        <div className="lg:sticky lg:top-24">
          <ProductsSidebar />
        </div>
      </aside>
      <div className="lg:col-span-3">{children}</div>
    </div>
  );
}
