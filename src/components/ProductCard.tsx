import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { Heart, Eye, ShoppingBag, Star } from "lucide-react";
import { useShop, formatPrice } from "@/store/shop";
import type { Product } from "@/data/products";

export default function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { addToCart, toggleWishlist, isWishlisted } = useShop();
  const wished = isWishlisted(product.id);

  return (
    <motion.article
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay: (index % 4) * 0.08 }}
      className="group relative"
    >
      <div className="relative overflow-hidden rounded-sm border border-border/60 bg-secondary/40">
        {product.badge && (
          <span className="absolute left-3 top-3 z-10 rounded-full border border-gold/40 bg-background/70 px-3 py-1 text-[10px] uppercase tracking-wide-2 text-gold backdrop-blur">
            {product.badge}
          </span>
        )}
        <button
          aria-label="Add to wishlist"
          onClick={() => toggleWishlist(product.id)}
          className="absolute right-3 top-3 z-10 grid size-9 place-items-center rounded-full border border-border bg-background/70 backdrop-blur transition-colors hover:border-gold"
        >
          <Heart className={`size-4 ${wished ? "fill-gold text-gold" : "text-foreground"}`} />
        </button>

        <Link to="/products/$id" params={{ id: product.id }}>
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            width={1000}
            height={1000}
            className="aspect-square w-full object-cover transition-transform duration-[1100ms] ease-out group-hover:scale-105"
          />
        </Link>

        <div className="absolute inset-x-0 bottom-0 translate-y-full bg-gradient-to-t from-background to-transparent p-3 transition-transform duration-500 group-hover:translate-y-0">
          <div className="flex gap-2">
            <Link
              to="/products/$id"
              params={{ id: product.id }}
              className="flex flex-1 items-center justify-center gap-2 rounded-sm border border-border bg-background/80 py-2.5 text-[11px] uppercase tracking-wide-2 backdrop-blur transition-colors hover:border-gold hover:text-gold"
            >
              <Eye className="size-3.5" /> Quick View
            </Link>
            <button
              onClick={() => addToCart(product.id, product.caseSize[0])}
              aria-label="Add to cart"
              className="grid place-items-center rounded-sm bg-gold px-4 text-primary-foreground transition-opacity hover:opacity-90"
            >
              <ShoppingBag className="size-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] uppercase tracking-wide-2 text-muted-foreground">
            {product.collection}
          </p>
          <Link to="/products/$id" params={{ id: product.id }}>
            <h3 className="mt-1 font-serif text-xl leading-tight transition-colors group-hover:text-gold">
              {product.name}
            </h3>
          </Link>
          <div className="mt-1.5 flex items-center gap-1 text-gold">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`size-3 ${i < Math.round(product.rating) ? "fill-gold" : "fill-transparent text-muted-foreground"}`}
              />
            ))}
            <span className="ml-1 text-[11px] text-muted-foreground">({product.reviews})</span>
          </div>
        </div>
        <div className="text-right">
          <p className="font-serif text-lg text-foreground">{formatPrice(product.price)}</p>
          {product.oldPrice && (
            <p className="text-xs text-muted-foreground line-through">
              {formatPrice(product.oldPrice)}
            </p>
          )}
        </div>
      </div>
    </motion.article>
  );
}
