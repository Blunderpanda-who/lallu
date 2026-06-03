import { createFileRoute, Link } from "@tanstack/react-router";
import { Package, Heart, User, MapPin } from "lucide-react";
import { useShop } from "@/store/shop";

export const Route = createFileRoute("/account")({
  head: () => ({ meta: [{ title: "My Account — Watches by M.S" }] }),
  component: Account,
});

const orders = [
  { id: "VX-100482", date: "May 2026", item: "Celestia Tourbillon", status: "In Transit" },
  { id: "VX-099217", date: "Feb 2026", item: "Obsidian Noir", status: "Delivered" },
];

function Account() {
  const { wishlist } = useShop();
  return (
    <div className="mx-auto max-w-[1100px] px-5 pb-28 pt-32 lg:px-10 lg:pt-40">
      <div className="flex items-center gap-4">
        <div className="grid size-14 place-items-center rounded-full border border-gold/40 text-gold"><User className="size-7" /></div>
        <div>
          <h1 className="font-serif text-4xl">Welcome back</h1>
          <p className="text-muted-foreground">Member since 2024 · Watches by M.S Circle</p>
        </div>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-3">
        {[
          { i: Package, n: orders.length, l: "Orders" },
          { i: Heart, n: wishlist.length, l: "Wishlist" },
          { i: MapPin, n: 1, l: "Addresses" },
        ].map((x) => (
          <div key={x.l} className="rounded-sm border border-border/60 bg-card p-6">
            <x.i className="size-6 text-gold" />
            <p className="mt-4 font-serif text-3xl">{x.n}</p>
            <p className="text-[11px] uppercase tracking-wide-2 text-muted-foreground">{x.l}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-14 font-serif text-2xl">Order Tracking</h2>
      <div className="mt-5 divide-y divide-border/60 rounded-sm border border-border/60">
        {orders.map((o) => (
          <div key={o.id} className="flex items-center justify-between gap-4 p-5">
            <div>
              <p className="font-serif text-lg">{o.item}</p>
              <p className="text-xs uppercase tracking-wide-2 text-muted-foreground">{o.id} · {o.date}</p>
            </div>
            <span className={`rounded-full border px-4 py-1.5 text-[10px] uppercase tracking-wide-2 ${o.status === "Delivered" ? "border-border text-muted-foreground" : "border-gold/40 text-gold"}`}>{o.status}</span>
          </div>
        ))}
      </div>

      <Link to="/collections" className="mt-10 inline-block rounded-sm bg-gold px-8 py-4 text-[11px] uppercase tracking-wide-2 text-primary-foreground">Continue Shopping</Link>
    </div>
  );
}
