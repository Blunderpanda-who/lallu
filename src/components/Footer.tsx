import { Link } from "@tanstack/react-router";
import { Instagram, Facebook, Twitter, Youtube } from "lucide-react";

const cols = [
  {
    title: "Collections",
    links: [
      { label: "Luxury Series", to: "/collections" },
      { label: "Sports Watches", to: "/collections" },
      { label: "Smart Watches", to: "/collections" },
      { label: "Limited Editions", to: "/collections" },
    ],
  },
  {
    title: "Maison",
    links: [
      { label: "Our Heritage", to: "/about" },
      { label: "Craftsmanship", to: "/about" },
      { label: "Contact", to: "/contact" },
      { label: "Boutiques", to: "/contact" },
    ],
  },
  {
    title: "Client Care",
    links: [
      { label: "Order Tracking", to: "/account" },
      { label: "Shipping & Returns", to: "/contact" },
      { label: "Warranty", to: "/contact" },
      { label: "Authenticity", to: "/contact" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-border/60 bg-card">
      <div className="mx-auto max-w-[1400px] px-5 py-16 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <span className="font-serif text-3xl tracking-wide-2">
              VOR<span className="gold-text">TEX</span>
            </span>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted-foreground">
              Timepieces crafted for those who measure life in moments worth owning. Swiss
              precision, uncompromising artistry.
            </p>
            <div className="mt-6 flex gap-4 text-muted-foreground">
              {[Instagram, Facebook, Twitter, Youtube].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  aria-label="Social link"
                  className="grid size-9 place-items-center rounded-full border border-border transition-colors hover:border-gold hover:text-gold"
                >
                  <Icon className="size-4" />
                </a>
              ))}
            </div>
          </div>

          {cols.map((c) => (
            <div key={c.title}>
              <h4 className="font-sans text-[11px] uppercase tracking-wide-2 text-gold">
                {c.title}
              </h4>
              <ul className="mt-5 space-y-3">
                {c.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      to={l.to}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 gold-line" />
        <div className="mt-6 flex flex-col items-center justify-between gap-3 text-xs text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} Watches by M.S. All rights reserved.</p>
          <p className="tracking-wide-2 uppercase">Swiss Made · Est. 1924</p>
        </div>
      </div>
    </footer>
  );
}
