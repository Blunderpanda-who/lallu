import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { MapPin, Phone, Mail, Check } from "lucide-react";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Watches by M.S" },
      { name: "description", content: "Reach the Watches by M.S concierge. Boutiques, support, warranty and authenticity enquiries." },
    ],
    links: [{ rel: "canonical", href: "/contact" }],
  }),
  component: Contact,
});

function Contact() {
  const [sent, setSent] = useState(false);
  return (
    <div className="mx-auto max-w-[1400px] px-5 pb-28 pt-32 lg:px-10 lg:pt-40">
      <div className="text-center">
        <p className="text-[11px] uppercase tracking-luxe text-gold">We're Listening</p>
        <h1 className="mt-4 font-serif text-5xl lg:text-6xl">Concierge</h1>
        <div className="mx-auto mt-6 h-px w-16 bg-gold" />
      </div>

      <div className="mt-16 grid gap-12 lg:grid-cols-2">
        <div className="grid gap-8">
          {[
            { i: MapPin, t: "Flagship Boutique", d: "12 Rue du Rhône, Geneva, Switzerland" },
            { i: Phone, t: "Private Line", d: "+41 22 000 19 24" },
            { i: Mail, t: "Email", d: "concierge@vortexgeneve.com" },
          ].map((x) => (
            <div key={x.t} className="flex items-start gap-4">
              <div className="grid size-11 place-items-center rounded-full border border-gold/40 text-gold"><x.i className="size-5" /></div>
              <div>
                <p className="text-sm uppercase tracking-wide-2 text-muted-foreground">{x.t}</p>
                <p className="mt-1 font-serif text-xl">{x.d}</p>
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => { e.preventDefault(); setSent(true); }}
          className="rounded-sm border border-border/60 bg-card p-8"
        >
          {sent ? (
            <div className="grid h-full place-items-center text-center">
              <div>
                <div className="mx-auto grid size-14 place-items-center rounded-full border border-gold/40 text-gold"><Check className="size-7" /></div>
                <p className="mt-5 font-serif text-2xl">Message received</p>
                <p className="mt-2 text-muted-foreground">A concierge will respond within 24 hours.</p>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {["Full Name", "Email Address"].map((l) => (
                <div key={l}>
                  <label className="text-[11px] uppercase tracking-wide-2 text-muted-foreground">{l}</label>
                  <input required type={l.includes("Email") ? "email" : "text"} className="mt-2 w-full rounded-sm border border-border bg-background px-4 py-3 text-sm focus:border-gold focus:outline-none" />
                </div>
              ))}
              <div>
                <label className="text-[11px] uppercase tracking-wide-2 text-muted-foreground">Message</label>
                <textarea required rows={4} className="mt-2 w-full rounded-sm border border-border bg-background px-4 py-3 text-sm focus:border-gold focus:outline-none" />
              </div>
              <button className="w-full rounded-sm bg-gold py-4 text-[11px] uppercase tracking-wide-2 text-primary-foreground transition hover:brightness-110">Send Message</button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
