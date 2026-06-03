import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight } from "lucide-react";
import hero from "@/assets/hero-watch.jpg";
import classic from "@/assets/watch-classic.jpg";
import sport from "@/assets/watch-sport.jpg";
import diver from "@/assets/watch-diver.jpg";
import limited from "@/assets/watch-limited.jpg";
import women from "@/assets/watch-women.jpg";
import type { Category } from "@/data/products";

interface Slide {
  image: string;
  kicker: string;
  title: string;
  accent: string;
  blurb: string;
  cta: string;
  category: Category;
}

const slides: Slide[] = [
  {
    image: hero,
    kicker: "Watches by M.S · Genève",
    title: "Luxury",
    accent: "that speaks for itself.",
    blurb: "Hand-finished tourbillons set in 18k gold — a single masterpiece, three hundred and twenty hours of devotion.",
    cta: "Shop the Best Sellers",
    category: "Luxury",
  },
  {
    image: classic,
    kicker: "Elite Gents",
    title: "Wear the",
    accent: "quiet authority.",
    blurb: "An understated dial, a precise calibre, a presence felt across the room. Heritage refined for the modern collector.",
    cta: "Explore Elite Gents",
    category: "Classic",
  },
  {
    image: sport,
    kicker: "Endurance Series",
    title: "Built for",
    accent: "the impossible.",
    blurb: "Forged carbon, sapphire, two hundred meters of resistance. Where ambition meets the elements.",
    cta: "Discover Endurance",
    category: "Sports",
  },
  {
    image: limited,
    kicker: "Legacy Series — 100 Pieces Only",
    title: "A movement",
    accent: "framed in rose gold.",
    blurb: "The Eclipse Skeleton, numbered and forever finite. When the hundred are gone, they are gone.",
    cta: "Claim a Piece",
    category: "Limited",
  },
  {
    image: women,
    kicker: "Iconic Series",
    title: "Light, captured",
    accent: "on the wrist.",
    blurb: "Mother-of-pearl that shifts with the room, ten flawless diamonds, a slim case of rose gold.",
    cta: "Shop Iconic",
    category: "Luxury",
  },
];

const AUTOPLAY_MS = 6000;

export default function HeroSlideshow() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (paused) return;
    timer.current = setInterval(() => {
      setIndex((i) => (i + 1) % slides.length);
    }, AUTOPLAY_MS);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [paused]);

  const slide = slides[index];

  return (
    <section
      className="relative overflow-hidden bg-background"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Featured collections"
    >
      {/* Ambient gradient wash that hints at the Carlington-style aura around the stage */}
      <div className="pointer-events-none absolute inset-0 opacity-60 [background:radial-gradient(60%_60%_at_20%_30%,color-mix(in_oklab,var(--gold)_22%,transparent)_0%,transparent_60%),radial-gradient(50%_60%_at_85%_70%,color-mix(in_oklab,var(--platinum)_18%,transparent)_0%,transparent_55%)]" />

      <div className="relative mx-auto max-w-[1400px] px-3 pb-10 pt-24 sm:px-5 lg:px-8 lg:pt-28">
        <div className="relative aspect-[16/8] w-full overflow-hidden rounded-md border border-border/60 bg-card shadow-luxe sm:aspect-[16/7] lg:aspect-[21/9]">
          <AnimatePresence mode="sync">
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0"
            >
              <img
                src={slide.image}
                alt={slide.title + " " + slide.accent}
                className="h-full w-full object-cover"
                fetchPriority={index === 0 ? "high" : "auto"}
              />
              {/* Editorial gradient overlays */}
              <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-background/30 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-t from-background/70 via-transparent to-transparent" />
            </motion.div>
          </AnimatePresence>

          {/* Caption */}
          <div className="absolute inset-0 flex items-center">
            <div className="w-full px-6 sm:px-10 lg:px-16">
              <AnimatePresence mode="wait">
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.7, delay: 0.15 }}
                  className="max-w-2xl"
                >
                  <p className="text-[10px] uppercase tracking-luxe text-gold sm:text-[11px]">
                    {slide.kicker}
                  </p>
                  <h2 className="mt-4 font-serif text-4xl leading-[1.02] text-foreground sm:text-6xl lg:text-7xl">
                    {slide.title}{" "}
                    <span className="italic gold-text">{slide.accent}</span>
                  </h2>
                  <p className="mt-5 hidden max-w-md text-sm leading-relaxed text-muted-foreground sm:block">
                    {slide.blurb}
                  </p>
                  <Link
                    to="/collections"
                    search={{ category: slide.category } as never}
                    className="mt-7 inline-flex items-center gap-3 rounded-full border border-gold/70 px-7 py-3.5 text-[11px] uppercase tracking-wide-2 text-foreground transition-all hover:bg-gold hover:text-primary-foreground"
                  >
                    {slide.cta}
                    <ArrowRight className="size-4" />
                  </Link>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Numbered pagination — Carlington-style stacked dots on bottom-right */}
          <div className="absolute bottom-5 right-5 flex flex-col items-end gap-2.5 sm:bottom-8 sm:right-8">
            {slides.map((_, i) => {
              const active = i === index;
              return (
                <button
                  key={i}
                  onClick={() => setIndex(i)}
                  aria-label={`Go to slide ${i + 1}`}
                  className={`grid size-8 place-items-center rounded-full border text-[10px] font-medium tracking-wider transition-all ${
                    active
                      ? "border-gold bg-gold text-primary-foreground"
                      : "border-border/70 bg-background/40 text-muted-foreground backdrop-blur hover:border-gold/70 hover:text-foreground"
                  }`}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>

          {/* Progress hairline */}
          <div className="absolute inset-x-0 bottom-0 h-px bg-border/60">
            <motion.div
              key={index + "-bar"}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: paused ? 0 : 1 }}
              transition={{ duration: paused ? 0 : AUTOPLAY_MS / 1000, ease: "linear" }}
              style={{ transformOrigin: "left" }}
              className="h-full bg-gold/80"
            />
          </div>
        </div>

        {/* Announcement marquee underneath the stage */}
        <AnnouncementBar />
      </div>
    </section>
  );
}

function AnnouncementBar() {
  const items = [
    "7L+ happy collectors",
    "Ships within 24 hours",
    "Complimentary engraving",
    "Lifetime service warranty",
    "Free worldwide shipping above ₹25,000",
  ];
  return (
    <div className="mt-6 overflow-hidden rounded-sm border border-border/60 bg-card/60 py-3">
      <motion.div
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: 36, repeat: Infinity, ease: "linear" }}
        className="flex shrink-0 gap-12 whitespace-nowrap pr-12"
      >
        {[...items, ...items].map((t, i) => (
          <span
            key={i}
            className="flex items-center gap-12 text-[11px] uppercase tracking-wide-2 text-muted-foreground"
          >
            {t} <span className="text-gold">✦</span>
          </span>
        ))}
      </motion.div>
    </div>
  );
}
