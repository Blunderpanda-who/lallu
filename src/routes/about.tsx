import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import lifestyle from "@/assets/lifestyle.jpg";
import movement from "@/assets/movement.jpg";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "Our Heritage — Watches by M.S" },
      { name: "description", content: "A century of Swiss horological mastery. Discover the craftsmanship, precision and heritage behind Watches by M.S." },
    ],
    links: [{ rel: "canonical", href: "/about" }],
  }),
  component: About,
});

function About() {
  return (
    <div className="pt-28 lg:pt-36">
      <section className="relative h-[60vh] overflow-hidden">
        <img src={lifestyle} alt="Watches by M.S craftsmanship" className="h-full w-full object-cover opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
        <div className="absolute inset-0 grid place-items-center px-5 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <p className="text-[11px] uppercase tracking-luxe text-gold">Since 1924</p>
            <h1 className="mt-4 font-serif text-5xl lg:text-7xl">The Maison</h1>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-5 py-24 text-center lg:py-32">
        <h2 className="font-serif text-3xl lg:text-4xl">Born from obsession. Built to outlive us.</h2>
        <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
          In a small Geneva atelier, a single watchmaker set out to build timepieces that would
          never be improved upon. A century later, that same uncompromising spirit guides every
          Watches by M.S creation — assembled by hand, perfected over hundreds of hours, and certified
          against standards stricter than the industry itself.
        </p>
      </section>

      <section className="mx-auto grid max-w-[1400px] items-center gap-12 px-5 pb-24 lg:grid-cols-2 lg:px-10">
        <img src={movement} alt="Master watchmaking" loading="lazy" className="aspect-[4/5] w-full rounded-sm border border-border/60 object-cover" />
        <div className="grid gap-10">
          {[
            { t: "Craftsmanship", d: "Each movement is decorated, adjusted and tested by a single artisan who signs their work." },
            { t: "Precision", d: "Certified accuracy across multiple positions, far exceeding chronometer requirements." },
            { t: "Heritage", d: "A hundred years of unbroken Swiss watchmaking, passed from master to apprentice." },
            { t: "Innovation", d: "We honour tradition while pioneering new materials and discreet intelligence." },
          ].map((x) => (
            <div key={x.t} className="border-l border-gold/40 pl-6">
              <h3 className="font-serif text-2xl">{x.t}</h3>
              <p className="mt-2 text-muted-foreground">{x.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-border/60 py-20 text-center">
        <h2 className="font-serif text-3xl">Begin your story</h2>
        <Link to="/collections" className="mt-6 inline-block rounded-sm bg-gold px-8 py-4 text-[11px] uppercase tracking-wide-2 text-primary-foreground">Explore the Collection</Link>
      </section>
    </div>
  );
}
