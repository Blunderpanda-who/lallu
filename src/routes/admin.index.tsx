import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  Package,
  Sparkles,
  Boxes,
  AlertCircle,
  ArrowRight,
  Activity,
  TrendingUp,
  Loader2,
  BarChart3,
} from "lucide-react";
import { getAdminDashboard } from "@/lib/security.functions";

export const Route = createFileRoute("/admin/")({
  errorComponent: ({ error }) => (
    <div className="rounded-md border border-destructive/40 bg-destructive/10 p-6 text-sm">
      Could not load the dashboard right now. {error?.message ?? ""}
    </div>
  ),
  component: AdminDashboard,
});

type Dashboard = Awaited<ReturnType<typeof getAdminDashboard>>;

function SalesChart({
  data,
}: {
  data: { date: string; count: number; value: number }[];
}) {
  if (!data || data.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-muted-foreground">
        No catalog activity in the last 14 days.
      </p>
    );
  }
  const w = 720;
  const h = 220;
  const pad = { l: 36, r: 16, t: 16, b: 28 };
  const innerW = w - pad.l - pad.r;
  const innerH = h - pad.t - pad.b;
  const maxV = Math.max(1, ...data.map((d) => d.value));
  const barW = innerW / data.length - 6;
  const fmt = (n: number) =>
    n >= 100000 ? `${(n / 100000).toFixed(1)}L` : n >= 1000 ? `${(n / 1000).toFixed(1)}k` : `${n}`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label="Catalog value added per day">
      {[0, 0.5, 1].map((t, i) => {
        const y = pad.t + innerH * (1 - t);
        return (
          <g key={i}>
            <line x1={pad.l} x2={w - pad.r} y1={y} y2={y} stroke="currentColor" className="text-border" strokeDasharray="2 4" />
            <text x={pad.l - 6} y={y + 4} textAnchor="end" className="fill-muted-foreground text-[10px]">
              ₹{fmt(maxV * t)}
            </text>
          </g>
        );
      })}
      {data.map((d, i) => {
        const bh = (d.value / maxV) * innerH;
        const x = pad.l + i * (innerW / data.length) + 3;
        const y = pad.t + innerH - bh;
        return (
          <g key={d.date}>
            <rect
              x={x}
              y={y}
              width={barW}
              height={Math.max(1, bh)}
              rx={2}
              className="fill-gold/70 transition hover:fill-gold"
            >
              <title>
                {d.date} · {d.count} items · ₹{d.value.toLocaleString("en-IN")}
              </title>
            </rect>
            {i % 2 === 0 && (
              <text
                x={x + barW / 2}
                y={h - 8}
                textAnchor="middle"
                className="fill-muted-foreground text-[9px]"
              >
                {d.date.slice(5)}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

function AdminDashboard() {
  const fetchDashboard = useServerFn(getAdminDashboard);
  const [data, setData] = useState<Dashboard | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboard()
      .then((d) => setData(d as Dashboard))
      .catch((e: unknown) =>
        setErr(e instanceof Error ? e.message : "Could not load dashboard."),
      );
  }, [fetchDashboard]);

  if (err) {
    return (
      <div className="rounded-md border border-destructive/40 bg-destructive/10 p-6 text-sm">
        {err}
      </div>
    );
  }
  if (!data) {
    return (
      <div className="grid place-items-center py-20">
        <Loader2 className="size-6 animate-spin text-gold" />
      </div>
    );
  }

  const { kpis, recentProducts, lowStockProducts, auditEntries, timeseries } = data;
  const total14 = (timeseries ?? []).reduce((a, d) => a + d.value, 0);
  const items14 = (timeseries ?? []).reduce((a, d) => a + d.count, 0);

  const cards = [
    { i: Boxes, n: kpis.total, l: "Total products", to: "/admin/products" },
    { i: Package, n: kpis.active, l: "Active in store", to: "/admin/products" },
    { i: Sparkles, n: kpis.featured, l: "On featured page", to: "/admin/featured" },
    { i: TrendingUp, n: kpis.newThisWeek, l: "New this week", to: "/admin/products" },
    { i: AlertCircle, n: kpis.lowStock, l: "Low stock (<5)", to: "/admin/products" },
  ];

  return (
    <div className="space-y-10">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map((c) => (
          <Link
            key={c.l}
            to={c.to}
            className="group rounded-md border border-border/60 bg-card p-6 transition hover:border-gold/70"
          >
            <c.i className="size-6 text-gold" />
            <p className="mt-6 font-serif text-4xl tabular-nums">{c.n}</p>
            <p className="mt-1 text-[11px] uppercase tracking-wide-2 text-muted-foreground">
              {c.l}
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-[10px] uppercase tracking-wide-2 text-gold opacity-0 transition group-hover:opacity-100">
              Manage <ArrowRight className="size-3" />
            </span>
          </Link>
        ))}
      </div>

      <div className="rounded-md border border-border/60 bg-card/50 p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-gold">
              <BarChart3 className="size-4" />
              <p className="text-[10px] uppercase tracking-wide-2">
                Catalog value · last 14 days
              </p>
            </div>
            <h2 className="mt-2 font-serif text-2xl">Sales pipeline</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Daily value of pieces added to the catalogue. A live orders chart will
              appear here once checkout is wired in.
            </p>
          </div>
          <div className="flex gap-6 text-right">
            <div>
              <p className="font-serif text-2xl tabular-nums">
                ₹{total14.toLocaleString("en-IN")}
              </p>
              <p className="text-[10px] uppercase tracking-wide-2 text-muted-foreground">
                Value added
              </p>
            </div>
            <div>
              <p className="font-serif text-2xl tabular-nums">{items14}</p>
              <p className="text-[10px] uppercase tracking-wide-2 text-muted-foreground">
                Pieces added
              </p>
            </div>
          </div>
        </div>
        <div className="mt-6">
          <SalesChart data={timeseries ?? []} />
        </div>
      </div>



      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-md border border-border/60 bg-card/50 p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl">Low stock</h2>
            <Link
              to="/admin/products"
              className="text-[10px] uppercase tracking-wide-2 text-gold hover:underline"
            >
              Manage all
            </Link>
          </div>
          {lowStockProducts.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              Every piece is well stocked. ✨
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-border/60">
              {lowStockProducts.map((p) => (
                <li key={p.id} className="flex items-center gap-4 py-3">
                  {p.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.image_url}
                      alt={p.name}
                      className="size-12 rounded object-cover"
                    />
                  ) : (
                    <div className="size-12 rounded bg-secondary" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-serif">{p.name}</p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] uppercase tracking-wide-2 ${
                      p.stock === 0
                        ? "bg-destructive/20 text-destructive"
                        : "bg-gold/15 text-gold"
                    }`}
                  >
                    {p.stock} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-md border border-border/60 bg-card/50 p-6">
          <div className="mb-3 flex items-center gap-2 text-gold">
            <Activity className="size-4" />
            <p className="text-[10px] uppercase tracking-wide-2">
              Recent activity
            </p>
          </div>
          {auditEntries.length === 0 ? (
            <p className="text-sm text-muted-foreground">No activity yet.</p>
          ) : (
            <ul className="space-y-3">
              {auditEntries.map((e) => (
                <li key={e.id} className="text-xs">
                  <p className="font-mono uppercase tracking-wide-2 text-gold">
                    {e.action}
                  </p>
                  <p className="mt-0.5 text-muted-foreground">
                    {e.actor_email ?? "system"} ·{" "}
                    {new Date(e.created_at).toLocaleString()}
                  </p>
                </li>
              ))}
            </ul>
          )}
          <Link
            to="/admin/security"
            className="mt-4 inline-flex items-center gap-1 text-[10px] uppercase tracking-wide-2 text-gold hover:underline"
          >
            Full log <ArrowRight className="size-3" />
          </Link>
        </div>
      </div>

      <div className="rounded-md border border-border/60 bg-card/50 p-6">
        <h2 className="font-serif text-xl">Recently added</h2>
        {recentProducts.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">
            No products yet — add your first piece from the products tab.
          </p>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {recentProducts.map((p) => (
              <div
                key={p.id}
                className="rounded-md border border-border/60 bg-card p-3"
              >
                {p.image_url ? (
                  <img
                    src={p.image_url}
                    alt={p.name}
                    className="aspect-square w-full rounded object-cover"
                  />
                ) : (
                  <div className="aspect-square w-full rounded bg-secondary" />
                )}
                <p className="mt-2 truncate font-serif text-sm">{p.name}</p>
                <p className="text-[10px] uppercase tracking-wide-2 text-muted-foreground">
                  ₹{Number(p.price).toLocaleString("en-IN")} · {p.stock} in stock
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-md border border-border/60 bg-card/50 p-7">
        <h2 className="font-serif text-2xl">Quick actions</h2>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/admin/products"
            className="rounded-sm bg-gold px-5 py-2.5 text-[11px] uppercase tracking-wide-2 text-primary-foreground transition hover:brightness-110"
          >
            + Add product
          </Link>
          <Link
            to="/admin/featured"
            className="rounded-sm border border-border/60 px-5 py-2.5 text-[11px] uppercase tracking-wide-2 text-muted-foreground transition hover:border-gold hover:text-gold"
          >
            Curate featured page
          </Link>
          <Link
            to="/admin/security"
            className="rounded-sm border border-border/60 px-5 py-2.5 text-[11px] uppercase tracking-wide-2 text-muted-foreground transition hover:border-gold hover:text-gold"
          >
            Security center
          </Link>
        </div>
      </div>
    </div>
  );
}
