import { useEffect, useState, useCallback, useMemo, memo } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Star, StarOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { listFeaturedProducts, updateProductField } from "@/lib/admin.functions";

export const Route = createFileRoute("/admin/featured")({
  component: AdminFeatured,
});

interface Row {
  id: string;
  name: string;
  category: string;
  image_url: string;
  price: number;
  is_featured: boolean;
}

function AdminFeatured() {
  const [products, setProducts] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [optimisticUpdates, setOptimisticUpdates] = useState<Record<string, boolean>>({});

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const result = await listFeaturedProducts();
      setProducts(result.products);
      setOptimisticUpdates({});
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load products");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleToggleFeatured = useCallback(
    async (id: string, currentValue: boolean) => {
      const newValue = !currentValue;
      
      // Optimistic update
      setOptimisticUpdates((prev) => ({
        ...prev,
        [id]: newValue,
      }));

      try {
        await updateProductField({
          id,
          field: "is_featured",
          value: newValue,
        });
        toast.success(newValue ? "Added to featured page" : "Removed from featured page");
        
        // Clear optimistic update and update local state
        setOptimisticUpdates((prev) => {
          const { [id]: _, ...rest } = prev;
          return rest;
        });
        setProducts((prev) =>
          prev.map((p) => (p.id === id ? { ...p, is_featured: newValue } : p))
        );
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to update product");
        // Revert optimistic update
        setOptimisticUpdates((prev) => {
          const { [id]: _, ...rest } = prev;
          return rest;
        });
      }
    },
    [],
  );

  // Merge optimistic updates with products
  const displayProducts = useMemo(() => {
    return products.map((p) => ({
      ...p,
      is_featured: optimisticUpdates[p.id] !== undefined ? optimisticUpdates[p.id] : p.is_featured,
    }));
  }, [products, optimisticUpdates]);

  const featuredCount = displayProducts.filter((r) => r.is_featured).length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl">Featured page curation</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {featuredCount} piece{featuredCount === 1 ? "" : "s"} on the featured rail · the
          public page lives at <code className="text-gold">/featured</code>.
        </p>
      </div>

      {loading && (
        <div className="grid place-items-center py-12">
          <Loader2 className="size-5 animate-spin text-gold" />
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {displayProducts.map((product) => (
          <FeaturedProductCard
            key={product.id}
            product={product}
            onToggle={handleToggleFeatured}
          />
        ))}
      </div>
    </div>
  );
}

// Memoized featured product card to prevent unnecessary re-renders
const FeaturedProductCard = memo(function FeaturedProductCard({
  product,
  onToggle,
}: {
  product: Row;
  onToggle: (id: string, currentValue: boolean) => void;
}) {
  return (
    <div
      className={`flex items-center gap-4 rounded-md border p-4 transition ${
        product.is_featured ? "border-gold/80 bg-gold/5" : "border-border/60 bg-card"
      }`}
    >
      {product.image_url ? (
        <img src={product.image_url} alt={product.name} className="size-16 rounded object-cover" />
      ) : (
        <div className="size-16 rounded bg-secondary" />
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate font-serif text-base">{product.name}</p>
        <p className="text-[10px] uppercase tracking-wide-2 text-muted-foreground">
          {product.category} · ₹{Number(product.price).toLocaleString("en-IN")}
        </p>
      </div>
      <button
        onClick={() => onToggle(product.id, product.is_featured)}
        className="grid size-10 place-items-center rounded-full border border-border/60 hover:border-gold"
        aria-label="Toggle featured"
      >
        {product.is_featured ? (
          <Star className="size-4 fill-gold text-gold" />
        ) : (
          <StarOff className="size-4 text-muted-foreground" />
        )}
      </button>
    </div>
  );
});
