import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { products } from "@/data/products";
import { useShop } from "@/store/shop";
import ProductCard from "@/components/ProductCard";

export const Route = createFileRoute("/wishlist")({
  head: () => ({ meta: [{ title: "Wishlist — Watches by M.S" }] }),
  component: Wishlist,
});

function Wishlist() {
  const { wishlist } = useShop();
  const items = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="mx-auto max-w-[1400px] px-5 pb-28 pt-32 lg:px-10 lg:pt-40">
      <div className="text-center">
        <p className="text-[11px] uppercase tracking-luxe text-gold">Saved for You</p>
        <h1 className="mt-4 font-serif text-5xl lg:text-6xl">Your Wishlist</h1>
        <div className="mx-auto mt-6 h-px w-16 bg-gold" />
      </div>

      {items.length === 0 ? (
        <div className="grid place-items-center py-24 text-center">
          <Heart className="size-10 text-muted-foreground" />
          <p className="mt-5 font-serif text-2xl text-muted-foreground">Nothing saved yet.</p>
          <Link to="/collections" className="mt-6 rounded-sm bg-gold px-8 py-4 text-[11px] uppercase tracking-wide-2 text-primary-foreground">Explore Collection</Link>
        </div>
      ) : (
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
        </div>
      )}
    </div>
  );
}
