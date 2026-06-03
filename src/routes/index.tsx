import { useEffect, useRef, useState, useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { motion, useScroll, useTransform } from "motion/react";
import {
  ArrowRight,
  Droplets,
  Gem,
  Cog,
  Cpu,
  ShieldCheck,
  Truck,
  RotateCcw,
  Award,
  Headphones,
  Quote,
  Instagram,
} from "lucide-react";
import heroWatch from "@/assets/hero-watch.jpg";
import movement from "@/assets/movement.jpg";
import lifestyle from "@/assets/lifestyle.jpg";
import limited from "@/assets/watch-limited.jpg";
import { collections as staticCollections } from "@/data/products";
import { useShop } from "@/store/shop";
import ProductCard from "@/components/ProductCard";
import HeroSlideshow from "@/components/HeroSlideshow";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Watches by M.S — Time Is Owned" },
      {
        name: "description",
        content:
          "Discover masterpieces crafted for those who value excellence. Explore the Watches by M.S collection of luxury Swiss timepieces.",
      },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
  component: Home,
});

function Home() {
  return (
    <>
      <HeroSlideshow />
      <FeaturedCollections />
      <BestSellersSection />
      <BrandStory />
      <Technology />
      <LimitedEdition />
      <Testimonials />
      <SocialShowcase />
      <TrustBar />
    </>
  );
}

/* ---------------- Hero ---------------- */
function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 160]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.15]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <section ref={ref} className="relative flex min-h-[100svh] items-center overflow-hidden">
      <div className="absolute inset-0 radial-spot" />
      <motion.div style={{ y, scale }} className="absolute inset-0">
        <img
          src={heroWatch}
          alt="Watches by M.S Celestia luxury tourbillon timepiece"
          fetchPriority="high"
          width={1600}
          height={1600}
          className="h-full w-full object-cover opacity-70 lg:object-[70%_center]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/70 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/40" />
      </motion.div>

      <motion.div
        style={{ opacity }}
        className="relative z-10 mx-auto w-full max-w-[1400px] px-5 lg:px-10"
      >
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-[11px] uppercase tracking-luxe text-gold"
        >
          Swiss Maison · Est. 1924
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.35 }}
          className="mt-6 max-w-3xl font-serif text-5xl leading-[0.95] text-foreground sm:text-7xl lg:text-8xl"
        >
          Time is not measured.
          <br />
          <span className="gold-text italic">It is owned.</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.55 }}
          className="mt-7 max-w-md text-base leading-relaxed text-muted-foreground"
        >
          Discover masterpieces crafted for those who value excellence — where Swiss precision
          meets uncompromising artistry.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.7 }}
          className="mt-10 flex flex-wrap gap-4"
        >
          <MagneticLink to="/collections" variant="solid">
            Explore Collection
          </MagneticLink>
          <MagneticLink to="/collections" variant="ghost">
            Shop Now <ArrowRight className="size-4" />
          </MagneticLink>
        </motion.div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4 }}
        className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2 text-[10px] uppercase tracking-luxe text-muted-foreground"
      >
        Scroll to discover
      </motion.div>
    </section>
  );
}

function MagneticLink({
  children,
  to,
  variant,
}: {
  children: React.ReactNode;
  to: string;
  variant: "solid" | "ghost";
}) {
  const ref = useRef<HTMLAnchorElement>(null);
  const onMove = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.2}px, ${
      (e.clientY - r.top - r.height / 2) * 0.3
    }px)`;
  };
  const reset = () => {
    if (ref.current) ref.current.style.transform = "translate(0,0)";
  };
  return (
    <Link
      ref={ref}
      to={to}
      onMouseMove={onMove}
      onMouseLeave={reset}
      className={`inline-flex items-center gap-2 rounded-sm px-8 py-4 text-[11px] uppercase tracking-wide-2 transition-[background,color,border] duration-300 will-change-transform ${
        variant === "solid"
          ? "bg-gold text-primary-foreground hover:brightness-110"
          : "border border-border text-foreground hover:border-gold hover:text-gold"
      }`}
    >
      {children}
    </Link>
  );
}

/* ---------------- Marquee ---------------- */
function Marquee() {
  const items = ["Swiss Made", "In-House Movements", "Lifetime Warranty", "Hand Finished", "Sapphire Crystal", "Limited Editions"];
  return (
    <div className="border-y border-border/60 bg-card py-5">
      <div className="flex gap-16 overflow-hidden">
        <motion.div
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
          className="flex shrink-0 gap-16 pr-16"
        >
          {[...items, ...items].map((t, i) => (
            <span
              key={i}
              className="flex items-center gap-16 whitespace-nowrap font-serif text-2xl text-muted-foreground"
            >
              {t} <span className="text-gold">✦</span>
            </span>
          ))}
        </motion.div>
      </div>
    </div>
  );
}

/* ---------------- Featured Collections ---------------- */
function FeaturedCollections() {
  const { products } = useShop();

  const dynamicCollections = useMemo(() => {
    return staticCollections.map((col) => {
      const count = products.filter(
        (p) => p.category === col.category && p.isActive !== false
      ).length;
      return { ...col, count };
    });
  }, [products]);

  return (
    <section className="mx-auto max-w-[1400px] px-5 py-24 lg:px-10 lg:py-32">
      <SectionHeading kicker="Curated Worlds" title="Featured Collections" />
      <div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {dynamicCollections.map((c, i) => (
          <motion.div
            key={c.category}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.6, delay: (i % 3) * 0.1 }}
            className={`group relative overflow-hidden rounded-sm border border-border/60 ${
              i === 0 ? "lg:col-span-2 lg:row-span-2" : ""
            }`}
          >
            <Link to="/collections" search={{ category: c.category } as never}>
              <img
                src={c.image}
                alt={c.name}
                loading="lazy"
                className={`w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105 ${
                  i === 0 ? "aspect-square lg:aspect-auto lg:h-full" : "aspect-[4/3]"
                }`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-7">
                <p className="text-[10px] uppercase tracking-wide-2 text-gold">{c.count} Pieces</p>
                <h3 className="mt-1.5 font-serif text-3xl text-foreground">{c.name}</h3>
                <span className="mt-3 inline-flex items-center gap-2 text-[11px] uppercase tracking-wide-2 text-muted-foreground transition-colors group-hover:text-gold">
                  Discover <ArrowRight className="size-3.5" />
                </span>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

/* ---------------- Best Sellers ---------------- */
function BestSellersSection() {
  const { products } = useShop();

  const dynamicBestSellers = useMemo(() => {
    return products.filter((p) => p.bestSeller && p.isActive !== false);
  }, [products]);

  return (
    <section className="border-y border-border/60 bg-card/50">
      <div className="mx-auto max-w-[1400px] px-5 py-24 lg:px-10 lg:py-32">
        <SectionHeading kicker="Most Coveted" title="Best Sellers" />
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {dynamicBestSellers.slice(0, 4).map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
        <div className="mt-14 text-center">
          <Link
            to="/collections"
            className="inline-flex items-center gap-2 border-b border-gold/50 pb-1 text-[11px] uppercase tracking-wide-2 text-gold transition-colors hover:border-gold"
          >
            View All Timepieces <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Brand Story ---------------- */
function BrandStory() {
  return (
    <section className="mx-auto grid max-w-[1400px] items-center gap-12 px-5 py-24 lg:grid-cols-2 lg:px-10 lg:py-32">
      <motion.div
        initial={{ opacity: 0, x: -40 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="relative overflow-hidden rounded-sm border border-border/60"
      >
        <img src={movement} alt="Hand-finished automatic movement" loading="lazy" className="aspect-[4/5] w-full object-cover" />
      </motion.div>
      <motion.div
        initial={{ opacity: 0, x: 40 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
      >
        <p className="text-[11px] uppercase tracking-luxe text-gold">A Century of Mastery</p>
        <h2 className="mt-5 font-serif text-4xl leading-tight lg:text-5xl">
          Every second, a century of obsession.
        </h2>
        <p className="mt-6 text-base leading-relaxed text-muted-foreground">
          Since 1924, our master horologists have devoted their lives to a single pursuit:
          perfection measured in fractions of a second. Each timepiece is assembled by hand,
          adjusted across multiple positions, and inspected against standards far stricter than
          the industry demands.
        </p>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">
          We do not chase trends. We craft heirlooms — instruments of precision destined to
          outlive their owners and tell time for generations to come.
        </p>
        <div className="mt-10 grid grid-cols-3 gap-6">
          {[
            { n: "100", l: "Years of Heritage" },
            { n: "320h", l: "Per Tourbillon" },
            { n: "26", l: "Master Artisans" },
          ].map((s) => (
            <div key={s.l}>
              <p className="gold-text font-serif text-4xl">{s.n}</p>
              <p className="mt-1 text-[11px] uppercase tracking-wide-2 text-muted-foreground">{s.l}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}

/* ---------------- Technology ---------------- */
function Technology() {
  const feats = [
    { icon: Droplets, title: "Water Resistance", desc: "Engineered to 200m, sealed against the elements." },
    { icon: Gem, title: "Sapphire Crystal", desc: "Anti-reflective, virtually scratch-proof clarity." },
    { icon: Cog, title: "Automatic Movement", desc: "In-house calibres with 100-hour reserves." },
    { icon: Cpu, title: "Smart Features", desc: "Discreet connectivity, Swiss soul intact." },
    { icon: Award, title: "Premium Materials", desc: "18k gold, forged carbon, grade-5 titanium." },
  ];
  return (
    <section className="border-y border-border/60 bg-card/50">
      <div className="mx-auto max-w-[1400px] px-5 py-24 lg:px-10 lg:py-32">
        <SectionHeading kicker="Engineered to Endure" title="The Anatomy of Excellence" />
        <div className="mt-14 grid gap-px overflow-hidden rounded-sm border border-border/60 bg-border/60 sm:grid-cols-2 lg:grid-cols-5">
          {feats.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="group bg-card p-8 transition-colors hover:bg-secondary/60"
            >
              <f.icon className="size-7 text-gold transition-transform duration-500 group-hover:-translate-y-1" />
              <h3 className="mt-6 font-serif text-xl">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Limited Edition + Countdown ---------------- */
function LimitedEdition() {
  return (
    <section className="relative overflow-hidden">
      <img src={limited} alt="Eclipse Skeleton limited edition" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-30" />
      <div className="absolute inset-0 bg-gradient-to-r from-background via-background/85 to-background/40" />
      <div className="relative mx-auto max-w-[1400px] px-5 py-28 lg:px-10 lg:py-36">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="max-w-xl"
        >
          <p className="text-[11px] uppercase tracking-luxe text-gold">Only 100 Pieces Worldwide</p>
          <h2 className="mt-5 font-serif text-5xl leading-tight lg:text-6xl">
            The Eclipse Skeleton
          </h2>
          <p className="mt-6 text-base leading-relaxed text-muted-foreground">
            A fully skeletonized movement framed in rose gold. When they are gone, they are gone
            forever. Secure yours before the collection closes.
          </p>
          <Countdown />
          <Link
            to="/products/$id"
            params={{ id: "eclipse-skeleton" }}
            className="mt-10 inline-flex items-center gap-2 rounded-sm bg-gold px-8 py-4 text-[11px] uppercase tracking-wide-2 text-primary-foreground transition hover:brightness-110"
          >
            Claim Your Piece <ArrowRight className="size-4" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

function Countdown() {
  const target = useRef(Date.now() + 1000 * 60 * 60 * 24 * 12 + 1000 * 60 * 60 * 7);
  const [left, setLeft] = useState(target.current - Date.now());
  useEffect(() => {
    const t = setInterval(() => setLeft(target.current - Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const d = Math.max(0, Math.floor(left / 86400000));
  const h = Math.max(0, Math.floor((left / 3600000) % 24));
  const m = Math.max(0, Math.floor((left / 60000) % 60));
  const s = Math.max(0, Math.floor((left / 1000) % 60));
  const units = [
    { v: d, l: "Days" },
    { v: h, l: "Hours" },
    { v: m, l: "Minutes" },
    { v: s, l: "Seconds" },
  ];
  return (
    <div className="mt-10 flex gap-4">
      {units.map((u) => (
        <div key={u.l} className="hairline min-w-[72px] rounded-sm bg-background/50 px-4 py-3 text-center backdrop-blur">
          <p className="font-serif text-3xl tabular-nums text-foreground">
            {String(u.v).padStart(2, "0")}
          </p>
          <p className="mt-1 text-[9px] uppercase tracking-wide-2 text-muted-foreground">{u.l}</p>
        </div>
      ))}
    </div>
  );
}

/* ---------------- Testimonials ---------------- */
function Testimonials() {
  const items = [
    {
      quote:
        "Owning a Watches by M.S is like wearing a private museum. The finishing is beyond anything I have held.",
      name: "Alexander Vance",
      role: "Collector, London",
    },
    {
      quote:
        "Service worthy of the watch itself. From the boutique to delivery, every detail felt intentional.",
      name: "Isabella Rossi",
      role: "Architect, Milan",
    },
    {
      quote:
        "I have owned the grand names. The Celestia outshines them all — and the people behind it, too.",
      name: "Marcus Chen",
      role: "Entrepreneur, Singapore",
    },
  ];
  return (
    <section className="mx-auto max-w-[1400px] px-5 py-24 lg:px-10 lg:py-32">
      <SectionHeading kicker="The Watches by M.S Circle" title="Words from Our Patrons" />
      <div className="mt-14 grid gap-6 lg:grid-cols-3">
        {items.map((t, i) => (
          <motion.figure
            key={t.name}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: i * 0.1 }}
            className="rounded-sm border border-border/60 bg-card p-8"
          >
            <Quote className="size-7 text-gold" />
            <blockquote className="mt-5 font-serif text-xl leading-relaxed text-foreground">
              “{t.quote}”
            </blockquote>
            <figcaption className="mt-6">
              <p className="text-sm text-foreground">{t.name}</p>
              <p className="text-[11px] uppercase tracking-wide-2 text-muted-foreground">{t.role}</p>
            </figcaption>
          </motion.figure>
        ))}
      </div>
    </section>
  );
}

/* ---------------- Social ---------------- */
function SocialShowcase() {
  const imgs = [lifestyle, heroWatch, movement, limited];
  return (
    <section className="border-t border-border/60">
      <div className="mx-auto max-w-[1400px] px-5 py-24 lg:px-10 lg:py-32">
        <SectionHeading kicker="@vortexgeneve" title="Worn by the World" />
        <div className="mt-14 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {imgs.map((src, i) => (
            <motion.a
              key={i}
              href="#"
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="group relative overflow-hidden rounded-sm border border-border/60"
            >
              <img src={src} alt="Watches by M.S lifestyle" loading="lazy" className="aspect-square w-full object-cover transition-transform duration-700 group-hover:scale-110" />
              <div className="absolute inset-0 grid place-items-center bg-background/0 opacity-0 transition-all duration-300 group-hover:bg-background/40 group-hover:opacity-100">
                <Instagram className="size-7 text-gold" />
              </div>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Trust bar ---------------- */
function TrustBar() {
  const items = [
    { icon: ShieldCheck, t: "Secure Checkout", d: "256-bit encryption" },
    { icon: Truck, t: "Complimentary Shipping", d: "Insured worldwide" },
    { icon: RotateCcw, t: "30-Day Returns", d: "No questions asked" },
    { icon: Award, t: "Lifetime Warranty", d: "Authenticity guaranteed" },
    { icon: Headphones, t: "Concierge Support", d: "Available 24 / 7" },
  ];
  return (
    <section className="border-t border-border/60 bg-card">
      <div className="mx-auto grid max-w-[1400px] grid-cols-2 gap-8 px-5 py-14 lg:grid-cols-5 lg:px-10">
        {items.map((i) => (
          <div key={i.t} className="flex items-start gap-3">
            <i.icon className="mt-0.5 size-6 shrink-0 text-gold" />
            <div>
              <p className="text-sm text-foreground">{i.t}</p>
              <p className="text-xs text-muted-foreground">{i.d}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------------- Shared heading ---------------- */
function SectionHeading({ kicker, title }: { kicker: string; title: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="text-center"
    >
      <p className="text-[11px] uppercase tracking-luxe text-gold">{kicker}</p>
      <h2 className="mt-4 font-serif text-4xl lg:text-5xl">{title}</h2>
      <div className="mx-auto mt-6 h-px w-16 bg-gold" />
    </motion.div>
  );
}
