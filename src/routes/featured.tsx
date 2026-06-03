import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { ArrowRight, Sparkles } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/featured")({
  head: () => ({
    meta: [
      { title: "Featured Timepieces · Watches by M.S" },
      { name: "description", content: "Hand-picked timepieces from the maison desk — featured this season." },
    ],
  }),
  component: FeaturedPage,
});

interface FeaturedProduct {
  id: string;
  slug: string;
  name: string;
  collection: string | null;
  category: string;
  description: string;
  price: number;
  image_url: string;
  badge: string | null;
}

function FeaturedPage() {
  const [items, setItems] = useState<FeaturedProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("products")
        .select("id, slug, name, collection, category, description, price, image_url, badge")
        .eq("is_featured", true)
        .eq("is_active", true)
        .order("created_at", { ascending: false });
      setItems((data as FeaturedProduct[]) ?? []);
      setLoading(false);
    })();
  }, []);

  return (
    <div className="mx-auto max-w-[1400px] px-5 pb-28 pt-32 lg:px-10 lg:pt-40">
      <div className="max-w-2xl">
        <p className="inline-flex items-center gap-2 text-[10px] uppercase tracking-luxe text-gold">
          <Sparkles className="size-3.5" /> Curator's Pick
        </p>
        <h1 className="mt-5 font-serif text-5xl leading-[1.02] lg:text-6xl">
          The <span className="gold-text italic">featured</span> rail.
        </h1>
        <p className="mt-5 text-base leading-relaxed text-muted-foreground">
          A small, considered selection from the desk of the maison — chosen for the season
          and rotated as the light changes.
        </p>
      </div>

      {loading ? (
        <div className="mt-20 grid place-items-center text-muted-foreground">Loading…</div>
      ) : items.length === 0 ? (
        <div className="mt-20 rounded-md border border-dashed border-border/60 p-12 text-center text-muted-foreground">
          No featured pieces yet. The maison desk will curate this rail soon.
        </div>
      ) : (
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p, i) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: (i % 3) * 0.08 }}
              className="group overflow-hidden rounded-md border border-border/60 bg-card"
            >
              {p.image_url && (
                <div className="overflow-hidden">
                  <img
                    src={p.image_url}
                    alt={p.name}
                    className="aspect-[4/5] w-full object-cover transition-transform duration-[1200ms] group-hover:scale-105"
                    loading="lazy"
                  />
                </div>
              )}
              <div className="p-6">
                {p.badge && (
                  <p className="text-[10px] uppercase tracking-wide-2 text-gold">{p.badge}</p>
                )}
                <h3 className="mt-2 font-serif text-2xl">{p.name}</h3>
                <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{p.description}</p>
                <div className="mt-5 flex items-center justify-between">
                  <p className="font-serif text-xl">₹{Number(p.price).toLocaleString("en-IN")}</p>
                  <Link
                    to="/products/$id"
                    params={{ id: p.slug }}
                    className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wide-2 text-gold"
                  >
                    Discover <ArrowRight className="size-3.5" />
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
