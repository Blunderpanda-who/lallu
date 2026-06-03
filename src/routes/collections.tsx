import { useMemo, useState, useEffect } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion } from "motion/react";
import { Search } from "lucide-react";
import { type Category } from "@/data/products";
import ProductCard from "@/components/ProductCard";
import { useShop } from "@/store/shop";

interface CollSearch {
  category?: Category;
  gender?: "Men" | "Women";
  sort?: "featured" | "low" | "high" | "rating";
  q?: string;
}

export const Route = createFileRoute("/collections")({
  validateSearch: (s: Record<string, unknown>): CollSearch => ({
    category: s.category as Category | undefined,
    gender: s.gender as "Men" | "Women" | undefined,
    sort: (s.sort as CollSearch["sort"]) ?? "featured",
    q: (s.q as string) ?? "",
  }),
  head: () => ({
    meta: [
      { title: "Collections — Watches by M.S" },
      { name: "description", content: "Browse the full Watches by M.S collection of luxury, sport, smart and limited-edition timepieces." },
    ],
    links: [{ rel: "canonical", href: "/collections" }],
  }),
  component: Collections,
});

const categories: (Category | "All")[] = ["All", "Luxury", "Sports", "Smart", "Classic", "Limited"];

function Collections() {
  const { products } = useShop();
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/collections" });

  const [localQ, setLocalQ] = useState(search.q ?? "");

  const update = (patch: Partial<CollSearch>) =>
    navigate({ search: (prev: CollSearch) => ({ ...prev, ...patch }) });

  // Sync URL search state to local input on load or external changes
  useEffect(() => {
    setLocalQ(search.q ?? "");
  }, [search.q]);

  // Debounce search query to the URL parameter to optimize performance and prevent navigation lag
  useEffect(() => {
    const handler = setTimeout(() => {
      if ((search.q ?? "") !== localQ) {
        update({ q: localQ || undefined });
      }
    }, 300);
    return () => clearTimeout(handler);
  }, [localQ]);

  const filtered = useMemo(() => {
    // Only display active products on the storefront
    let list = products.filter((p) => p.isActive !== false);

    if (search.category) list = list.filter((p) => p.category === search.category);
    if (search.gender)
      list = list.filter((p) => p.gender === search.gender || p.gender === "Unisex");
    if (search.q)
      list = list.filter((p) =>
        (p.name + p.collection).toLowerCase().includes(search.q!.toLowerCase()),
      );
    switch (search.sort) {
      case "low":
        list.sort((a, b) => a.price - b.price);
        break;
      case "high":
        list.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        list.sort((a, b) => b.rating - a.rating);
        break;
    }
    return list;
  }, [search, products]);

  return (
    <div className="mx-auto max-w-[1400px] px-5 pb-28 pt-32 lg:px-10 lg:pt-40">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center"
      >
        <p className="text-[11px] uppercase tracking-luxe text-gold">The Collection</p>
        <h1 className="mt-4 font-serif text-5xl lg:text-6xl">Every Masterpiece</h1>
        <div className="mx-auto mt-6 h-px w-16 bg-gold" />
      </motion.div>

      {/* Filters */}
      <div className="mt-14 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => {
            const active = (c === "All" && !search.category) || search.category === c;
            return (
              <button
                key={c}
                onClick={() => update({ category: c === "All" ? undefined : (c as Category) })}
                className={`rounded-full border px-5 py-2 text-[11px] uppercase tracking-wide-2 transition-colors ${
                  active
                    ? "border-gold bg-gold text-primary-foreground"
                    : "border-border text-muted-foreground hover:border-gold hover:text-foreground"
                }`}
              >
                {c}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-sm border border-border px-3 py-2">
            <Search className="size-4 text-muted-foreground" />
            <input
              value={localQ}
              onChange={(e) => setLocalQ(e.target.value)}
              placeholder="Search timepieces"
              className="w-36 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
          </div>
          <select
            value={search.sort}
            onChange={(e) => update({ sort: e.target.value as CollSearch["sort"] })}
            aria-label="Sort"
            className="rounded-sm border border-border bg-card px-4 py-2 text-sm text-foreground focus:outline-none"
          >
            <option value="featured">Featured</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
      </div>

      <p className="mt-8 text-xs uppercase tracking-wide-2 text-muted-foreground">
        {filtered.length} {filtered.length === 1 ? "Timepiece" : "Timepieces"}
      </p>

      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {filtered.map((p, i) => (
          <ProductCard key={p.id} product={p} index={i} />
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="py-24 text-center">
          <p className="font-serif text-2xl text-muted-foreground">No timepieces match your search.</p>
        </div>
      )}
    </div>
  );
}
