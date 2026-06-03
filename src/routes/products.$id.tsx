import { useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { motion } from "motion/react";
import { Heart, ShoppingBag, Star, Check, Truck, ShieldCheck, RotateCcw, ArrowLeft } from "lucide-react";
import { getProductByIdOrSlug } from "@/lib/products.functions";
import { useShop, formatPrice } from "@/store/shop";
import ProductCard from "@/components/ProductCard";
import Product360Viewer from "@/components/Product360Viewer";

export const Route = createFileRoute("/products/$id")({
  loader: async ({ params }) => {
    const res = await getProductByIdOrSlug({ data: params.id });
    if (!res.product) throw notFound();
    
    const product = res.product;
    
    // Map database-like structure to camelCase Product structure
    const mappedProduct = {
      id: product.slug, // Keep slug as frontend ID for routes & links
      uuid: product.id, // Real database UUID
      name: product.name,
      collection: product.collection ?? "",
      category: product.category,
      gender: product.gender,
      price: Number(product.price),
      oldPrice: product.old_price ? Number(product.old_price) : undefined,
      rating: Number(product.rating),
      reviews: product.reviews,
      image: product.image_url,
      gallery: Array.isArray(product.gallery) ? product.gallery : [],
      badge: product.badge ?? undefined,
      bestSeller: !!product.is_best_seller,
      newArrival: !!product.is_new_arrival,
      isActive: product.is_active ?? true,
      description: product.description,
      movement: product.movement ?? "",
      caseSize: Array.isArray(product.case_sizes) ? product.case_sizes : [],
      material: product.material ?? "",
      waterResistance: product.water_resistance ?? "",
      specs: Array.isArray(product.specs) ? product.specs : [],
    };
    
    return { product: mappedProduct };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.product.name} — Watches by M.S` },
      { name: "description", content: loaderData?.product.description },
      { property: "og:title", content: `${loaderData?.product.name} — Watches by M.S` },
      { property: "og:image", content: loaderData?.product.image },
    ],
  }),
  notFoundComponent: () => (
    <div className="grid min-h-[60vh] place-items-center pt-32 text-center">
      <div>
        <h1 className="font-serif text-3xl">Timepiece not found</h1>
        <Link to="/collections" className="mt-4 inline-block text-gold">Return to collection</Link>
      </div>
    </div>
  ),
  errorComponent: () => (
    <div className="grid min-h-[60vh] place-items-center pt-32">
      <p className="text-muted-foreground">Something went wrong loading this piece.</p>
    </div>
  ),
  component: ProductPage,
});

function ProductPage() {
  const { product } = Route.useLoaderData();
  const { addToCart, toggleWishlist, isWishlisted, products: dynamicProducts } = useShop();
  const [active, setActive] = useState(0);
  const [size, setSize] = useState(product.caseSize[0] || "One Size");
  const [added, setAdded] = useState(false);

  // Filter out inactive products and look up related dynamic products
  const related = dynamicProducts
    .filter((p) => p.id !== product.id && p.category === product.category && p.isActive !== false)
    .slice(0, 4);
    
  const wished = isWishlisted(product.id);

  const handleAdd = () => {
    addToCart(product.id, size);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div className="mx-auto max-w-[1400px] px-5 pb-28 pt-28 lg:px-10 lg:pt-36">
      <Link to="/collections" className="inline-flex items-center gap-2 text-[11px] uppercase tracking-wide-2 text-muted-foreground transition-colors hover:text-gold">
        <ArrowLeft className="size-4" /> Back to Collection
      </Link>
 
      <div className="mt-8 grid gap-12 lg:grid-cols-2">
        {/* Gallery */}
        <div>
          {product.gallery.length > 0 ? (
            <Product360Viewer
              frames={[product.gallery[active], ...product.gallery.filter((_g: string, i: number) => i !== active)]}
              alt={product.name}
            />
          ) : (
            <div className="aspect-square w-full rounded border border-border/60 bg-secondary/40" />
          )}
          {product.gallery.length > 1 && (
            <div className="mt-4 grid grid-cols-3 gap-4">
              {product.gallery.map((g: string, i: number) => (
                <button
                  key={i}
                  onClick={() => setActive(i)}
                  className={`overflow-hidden rounded-sm border transition-colors ${active === i ? "border-gold" : "border-border/60"}`}
                >
                  <img src={g} alt={`${product.name} view ${i + 1}`} loading="lazy" className="aspect-square w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
        >
          <p className="text-[11px] uppercase tracking-wide-2 text-gold">{product.collection}</p>
          <h1 className="mt-3 font-serif text-4xl lg:text-5xl">{product.name}</h1>
          <div className="mt-4 flex items-center gap-2 text-gold">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className={`size-4 ${i < Math.round(product.rating) ? "fill-gold" : "fill-transparent text-muted-foreground"}`} />
            ))}
            <span className="ml-1 text-sm text-muted-foreground">{product.rating} · {product.reviews} reviews</span>
          </div>

          <div className="mt-6 flex items-end gap-3">
            <p className="font-serif text-3xl">{formatPrice(product.price)}</p>
            {product.oldPrice && <p className="pb-1 text-muted-foreground line-through">{formatPrice(product.oldPrice)}</p>}
          </div>

          <p className="mt-6 text-base leading-relaxed text-muted-foreground">{product.description}</p>

          {product.caseSize.length > 0 && (
            <div className="mt-8">
              <p className="text-[11px] uppercase tracking-wide-2 text-muted-foreground">Case Size</p>
              <div className="mt-3 flex gap-2">
                {product.caseSize.map((s: string) => (
                  <button
                    key={s}
                    onClick={() => setSize(s)}
                    className={`rounded-sm border px-5 py-2.5 text-sm transition-colors ${size === s ? "border-gold bg-gold text-primary-foreground" : "border-border text-foreground hover:border-gold"}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8 flex gap-3">
            <button
              onClick={handleAdd}
              className="flex flex-1 items-center justify-center gap-2 rounded-sm bg-gold py-4 text-[11px] uppercase tracking-wide-2 text-primary-foreground transition hover:brightness-110"
            >
              {added ? <><Check className="size-4" /> Added to Cart</> : <><ShoppingBag className="size-4" /> Add to Cart</>}
            </button>
            <button
              onClick={() => toggleWishlist(product.id)}
              aria-label="Wishlist"
              className="grid place-items-center rounded-sm border border-border px-5 transition-colors hover:border-gold"
            >
              <Heart className={`size-5 ${wished ? "fill-gold text-gold" : ""}`} />
            </button>
          </div>

          <div className="mt-8 grid grid-cols-3 gap-4 border-y border-border/60 py-5 text-center">
            {[{ i: Truck, t: "Free Insured Shipping" }, { i: ShieldCheck, t: "Lifetime Warranty" }, { i: RotateCcw, t: "30-Day Returns" }].map((x) => (
              <div key={x.t} className="flex flex-col items-center gap-2">
                <x.i className="size-5 text-gold" />
                <span className="text-[10px] uppercase tracking-wide-2 text-muted-foreground">{x.t}</span>
              </div>
            ))}
          </div>

          {/* Specs */}
          {(product.movement || product.material || product.waterResistance || product.specs.length > 0) && (
            <div className="mt-8">
              <h2 className="font-serif text-2xl">Specifications</h2>
              <dl className="mt-4 divide-y divide-border/60">
                {product.movement && (
                  <div className="flex justify-between py-3 text-sm">
                    <dt className="text-muted-foreground">Movement</dt>
                    <dd className="text-foreground">{product.movement}</dd>
                  </div>
                )}
                {product.material && (
                  <div className="flex justify-between py-3 text-sm">
                    <dt className="text-muted-foreground">Material</dt>
                    <dd className="text-foreground">{product.material}</dd>
                  </div>
                )}
                {product.waterResistance && (
                  <div className="flex justify-between py-3 text-sm">
                    <dt className="text-muted-foreground">Water Resistance</dt>
                    <dd className="text-foreground">{product.waterResistance}</dd>
                  </div>
                )}
                {product.specs.map((s: { label: string; value: string }) => (
                  <div key={s.label} className="flex justify-between py-3 text-sm">
                    <dt className="text-muted-foreground">{s.label}</dt>
                    <dd className="text-foreground">{s.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </motion.div>
      </div>

      {related.length > 0 && (
        <section className="mt-28">
          <h2 className="text-center font-serif text-3xl lg:text-4xl">You May Also Desire</h2>
          <div className="mx-auto mt-4 h-px w-16 bg-gold" />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
