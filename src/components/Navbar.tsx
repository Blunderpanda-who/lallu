import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "motion/react";
import { Menu, X, Search, Heart, ShoppingBag, User } from "lucide-react";
import { useShop } from "@/store/shop";
import { collections } from "@/data/products";

const navLinks = [
  { label: "Home", to: "/" },
  { label: "Collections", to: "/collections" },
  { label: "Featured", to: "/featured" },
  { label: "Men", to: "/collections", search: { gender: "Men" } },
  { label: "Women", to: "/collections", search: { gender: "Women" } },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [mega, setMega] = useState(false);
  const { cartCount, wishlist } = useShop();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled ? "glass border-b border-border/60 py-3" : "bg-transparent py-5"
      }`}
    >
      <nav className="mx-auto flex max-w-[1400px] items-center justify-between px-5 lg:px-10">
        <button
          aria-label="Open menu"
          className="lg:hidden text-foreground"
          onClick={() => setOpen(true)}
        >
          <Menu className="size-6" />
        </button>

        <Link to="/" className="select-none">
          <span className="font-serif text-2xl tracking-wide-2 text-foreground">
            VOR<span className="gold-text">TEX</span>
          </span>
        </Link>

        <ul className="hidden items-center gap-7 lg:flex">
          {navLinks.slice(0, 6).map((l) => (
            <li
              key={l.label}
              onMouseEnter={() => l.label === "Collections" && setMega(true)}
              onMouseLeave={() => setMega(false)}
            >
              <Link
                to={l.to}
                search={l.search as never}
                className="group relative text-[11px] uppercase tracking-wide-2 text-muted-foreground transition-colors hover:text-foreground"
              >
                {l.label}
                <span className="absolute -bottom-1.5 left-0 h-px w-0 bg-gold transition-all duration-300 group-hover:w-full" />
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-4 text-foreground">
          <button aria-label="Search" className="hidden sm:block transition-colors hover:text-gold">
            <Search className="size-[18px]" />
          </button>
          <Link to="/wishlist" aria-label="Wishlist" className="relative transition-colors hover:text-gold">
            <Heart className="size-[18px]" />
            {wishlist.length > 0 && (
              <span className="absolute -right-2 -top-2 grid size-4 place-items-center rounded-full bg-gold text-[9px] font-medium text-primary-foreground">
                {wishlist.length}
              </span>
            )}
          </Link>
          <Link to="/account" aria-label="Account" className="hidden sm:block transition-colors hover:text-gold">
            <User className="size-[18px]" />
          </Link>
          <Link to="/auth" className="hidden lg:inline text-[10px] uppercase tracking-wide-2 text-muted-foreground hover:text-gold">
            Sign in
          </Link>
          <Link to="/cart" aria-label="Cart" className="relative transition-colors hover:text-gold">
            <ShoppingBag className="size-[18px]" />
            {cartCount > 0 && (
              <span className="absolute -right-2 -top-2 grid size-4 place-items-center rounded-full bg-gold text-[9px] font-medium text-primary-foreground">
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </nav>

      {/* Mega menu */}
      <AnimatePresence>
        {mega && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            onMouseEnter={() => setMega(true)}
            onMouseLeave={() => setMega(false)}
            className="absolute inset-x-0 top-full hidden lg:block"
          >
            <div className="glass border-y border-border/60">
              <div className="mx-auto grid max-w-[1400px] grid-cols-5 gap-6 px-10 py-8">
                {collections.map((c) => (
                  <Link
                    key={c.category}
                    to="/collections"
                    search={{ category: c.category } as never}
                    className="group"
                  >
                    <div className="overflow-hidden rounded-sm border border-border/60">
                      <img
                        src={c.image}
                        alt={c.name}
                        loading="lazy"
                        className="aspect-square w-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                    </div>
                    <p className="mt-3 text-xs uppercase tracking-wide-2 text-muted-foreground transition-colors group-hover:text-gold">
                      {c.name}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] lg:hidden"
          >
            <div className="absolute inset-0 bg-background/80" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 240 }}
              className="absolute inset-y-0 left-0 w-[82%] max-w-sm bg-card p-7"
            >
              <div className="flex items-center justify-between">
                <span className="font-serif text-xl">VOR<span className="gold-text">TEX</span></span>
                <button aria-label="Close menu" onClick={() => setOpen(false)}>
                  <X className="size-6" />
                </button>
              </div>
              <ul className="mt-10 space-y-1">
                {navLinks.map((l) => (
                  <li key={l.label}>
                    <Link
                      to={l.to}
                      search={l.search as never}
                      onClick={() => setOpen(false)}
                      className="block border-b border-border/50 py-4 font-serif text-2xl text-foreground"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
