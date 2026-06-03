import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Minus, Plus, X, ShoppingBag, ShieldCheck, Check } from "lucide-react";
import { useShop, formatPrice } from "@/store/shop";

export const Route = createFileRoute("/cart")({
  head: () => ({ meta: [{ title: "Your Cart — Watches by M.S" }] }),
  component: Cart,
});

function Cart() {
  const { cartDetailed, updateQty, removeFromCart, cartTotal, clearCart } = useShop();
  const [placed, setPlaced] = useState(false);
  const shipping = 0;

  if (placed)
    return (
      <div className="grid min-h-[70vh] place-items-center px-5 pt-24 text-center">
        <div>
          <div className="mx-auto grid size-16 place-items-center rounded-full border border-gold/40 text-gold">
            <Check className="size-8" />
          </div>
          <h1 className="mt-6 font-serif text-4xl">Order Confirmed</h1>
          <p className="mt-3 max-w-md text-muted-foreground">
            Thank you. A Watches by M.S concierge will contact you shortly to arrange your insured delivery.
          </p>
          <Link to="/collections" className="mt-8 inline-block rounded-sm bg-gold px-8 py-4 text-[11px] uppercase tracking-wide-2 text-primary-foreground">
            Continue Browsing
          </Link>
        </div>
      </div>
    );

  if (cartDetailed.length === 0)
    return (
      <div className="grid min-h-[70vh] place-items-center px-5 pt-24 text-center">
        <div>
          <ShoppingBag className="mx-auto size-10 text-muted-foreground" />
          <h1 className="mt-6 font-serif text-4xl">Your cart is empty</h1>
          <p className="mt-3 text-muted-foreground">Discover a timepiece worthy of your moments.</p>
          <Link to="/collections" className="mt-8 inline-block rounded-sm bg-gold px-8 py-4 text-[11px] uppercase tracking-wide-2 text-primary-foreground">
            Explore Collection
          </Link>
        </div>
      </div>
    );

  return (
    <div className="mx-auto max-w-[1400px] px-5 pb-28 pt-32 lg:px-10 lg:pt-40">
      <h1 className="font-serif text-5xl">Your Selection</h1>
      <div className="mt-12 grid gap-12 lg:grid-cols-[1.6fr_1fr]">
        <div className="divide-y divide-border/60">
          {cartDetailed.map((item) => (
            <div key={item.id + item.size} className="flex gap-5 py-6">
              <img src={item.product.image} alt={item.product.name} className="size-28 rounded-sm border border-border/60 object-cover" />
              <div className="flex flex-1 flex-col justify-between">
                <div className="flex justify-between">
                  <div>
                    <Link to="/products/$id" params={{ id: item.id }} className="font-serif text-xl hover:text-gold">{item.product.name}</Link>
                    <p className="text-xs uppercase tracking-wide-2 text-muted-foreground">Case {item.size}</p>
                  </div>
                  <button onClick={() => removeFromCart(item.id, item.size)} aria-label="Remove">
                    <X className="size-5 text-muted-foreground hover:text-foreground" />
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 rounded-sm border border-border px-3 py-1.5">
                    <button onClick={() => updateQty(item.id, item.size, item.qty - 1)} aria-label="Decrease"><Minus className="size-3.5" /></button>
                    <span className="w-5 text-center text-sm tabular-nums">{item.qty}</span>
                    <button onClick={() => updateQty(item.id, item.size, item.qty + 1)} aria-label="Increase"><Plus className="size-3.5" /></button>
                  </div>
                  <p className="font-serif text-lg">{formatPrice(item.product.price * item.qty)}</p>
                </div>
              </div>
            </div>
          ))}
          <button onClick={clearCart} className="pt-6 text-xs uppercase tracking-wide-2 text-muted-foreground hover:text-foreground">Clear cart</button>
        </div>

        <div className="h-fit rounded-sm border border-border/60 bg-card p-7">
          <h2 className="font-serif text-2xl">Order Summary</h2>
          <div className="mt-6 space-y-3 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatPrice(cartTotal)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Insured Shipping</span><span className="text-gold">Complimentary</span></div>
            <div className="gold-line my-4" />
            <div className="flex justify-between font-serif text-xl"><span>Total</span><span>{formatPrice(cartTotal + shipping)}</span></div>
          </div>
          <button onClick={() => setPlaced(true)} className="mt-7 w-full rounded-sm bg-gold py-4 text-[11px] uppercase tracking-wide-2 text-primary-foreground transition hover:brightness-110">
            Secure Checkout
          </button>
          <p className="mt-4 flex items-center justify-center gap-2 text-[11px] text-muted-foreground"><ShieldCheck className="size-4 text-gold" /> 256-bit encrypted payment</p>
        </div>
      </div>
    </div>
  );
}
