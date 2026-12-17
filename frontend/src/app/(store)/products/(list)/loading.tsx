import { ProductGridSkeleton } from "@/components/product-card";

export default function Loading() {
  return (
    <div className="page container" aria-busy="true">
      <span className="skeleton skeleton--text" style={{ width: 180 }} />
      <span className="skeleton skeleton--title" />
      <ProductGridSkeleton count={8} />
    </div>
  );
}
