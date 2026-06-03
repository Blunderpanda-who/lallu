import { useEffect, useState } from "react";
import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  Loader2,
  LogOut,
  ShieldCheck,
  LayoutDashboard,
  Package,
  Sparkles,
  Crown,
  Lock,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { claimFirstAdmin, checkIsAdmin } from "@/lib/admin.functions";
import { getSecurityStatus, recordAdminSignIn } from "@/lib/security.functions";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin Desk · Watches by M.S" },
      { name: "description", content: "Manage products, featured pieces and the storefront." },
      { name: "robots", content: "noindex,nofollow" },
      { name: "referrer", content: "no-referrer" },
    ],
  }),
  component: AdminLayout,
});

function AdminLayout() {
  const [state, setState] = useState<"loading" | "anon" | "not-admin" | "admin">(
    "loading",
  );
  const [claiming, setClaiming] = useState(false);
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const checkAdmin = useServerFn(checkIsAdmin);
  const claim = useServerFn(claimFirstAdmin);
  const status = useServerFn(getSecurityStatus);
  const recordSignIn = useServerFn(recordAdminSignIn);

  const refresh = async () => {
    const { data } = await supabase.auth.getSession();
    if (!data.session) {
      setState("anon");
      return;
    }
    try {
      const { isAdmin } = await checkAdmin();
      if (!isAdmin) {
        setState("not-admin");
        return;
      }
      // Enforce password rotation before granting admin desk access
      try {
        const s = await status();
        if (s.mustChangePassword) {
          toast.message("Please rotate your password before continuing.");
          navigate({ to: "/account/security" });
          return;
        }
      } catch {
        /* ignore — fall through */
      }
      // Fire-and-forget audit entry for this admin session
      recordSignIn().catch(() => {});
      setState("admin");
    } catch {
      setState("not-admin");
    }
  };

  useEffect(() => {
    refresh();
    const { data: sub } = supabase.auth.onAuthStateChange(() => refresh());
    return () => sub.subscription.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (state === "loading") {
    return (
      <div className="grid min-h-[60svh] place-items-center pt-32">
        <Loader2 className="size-6 animate-spin text-gold" />
      </div>
    );
  }

  if (state === "anon") {
    return (
      <div className="grid min-h-[60svh] place-items-center px-5 pt-32 text-center">
        <div className="max-w-md">
          <ShieldCheck className="mx-auto size-10 text-gold" />
          <h1 className="mt-6 font-serif text-3xl">Admin desk</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Sign in with the maison account to manage the storefront.
          </p>
          <Link
            to="/auth"
            className="mt-8 inline-block rounded-sm bg-gold px-7 py-3 text-[11px] uppercase tracking-wide-2 text-primary-foreground transition hover:brightness-110"
          >
            Sign in
          </Link>
        </div>
      </div>
    );
  }

  if (state === "not-admin") {
    return (
      <div className="grid min-h-[60svh] place-items-center px-5 pt-32 text-center">
        <div className="max-w-md">
          <Crown className="mx-auto size-10 text-gold" />
          <h1 className="mt-6 font-serif text-3xl">Become the boutique admin</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            No admin exists yet for this maison. Claim the first admin role to
            unlock the desk. Once claimed, only existing admins can grant the
            role to others.
          </p>
          <button
            disabled={claiming}
            onClick={async () => {
              setClaiming(true);
              try {
                const res = await claim();
                if (res.claimed) {
                  toast.success("Admin access granted.");
                  await refresh();
                } else {
                  toast.error(res.reason);
                }
              } catch {
                toast.error("Could not claim admin role.");
              } finally {
                setClaiming(false);
              }
            }}
            className="mt-8 inline-flex items-center gap-2 rounded-sm bg-gold px-7 py-3 text-[11px] uppercase tracking-wide-2 text-primary-foreground transition hover:brightness-110 disabled:opacity-50"
          >
            {claiming && <Loader2 className="size-4 animate-spin" />}
            Claim first-admin role
          </button>
          <p className="mt-6 text-xs text-muted-foreground">
            If an admin already exists, ask them to grant you the role.
          </p>
        </div>
      </div>
    );
  }

  const links = [
    { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
    { to: "/admin/products", label: "Products", icon: Package, exact: false },
    { to: "/admin/featured", label: "Featured", icon: Sparkles, exact: false },
    { to: "/admin/security", label: "Security", icon: Lock, exact: false },
  ];

  return (
    <div className="mx-auto max-w-[1400px] px-5 pb-28 pt-32 lg:px-10 lg:pt-36">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/60 pb-6">
        <div>
          <p className="text-[10px] uppercase tracking-luxe text-gold">Maison Desk</p>
          <h1 className="mt-1 font-serif text-3xl">Admin</h1>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/account/security"
            className="inline-flex items-center gap-2 rounded-sm border border-border/60 px-4 py-2 text-[11px] uppercase tracking-wide-2 text-muted-foreground transition hover:border-gold hover:text-gold"
          >
            <Lock className="size-3.5" /> My security
          </Link>
          <button
            onClick={async () => {
              await supabase.auth.signOut();
              toast.message("Signed out");
              navigate({ to: "/" });
            }}
            className="inline-flex items-center gap-2 rounded-sm border border-border/60 px-4 py-2 text-[11px] uppercase tracking-wide-2 text-muted-foreground transition hover:border-gold hover:text-gold"
          >
            <LogOut className="size-3.5" /> Sign out
          </button>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-1 border-b border-border/60">
        {links.map((l) => {
          const active = l.exact ? pathname === l.to : pathname.startsWith(l.to);
          return (
            <Link
              key={l.to}
              to={l.to}
              className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-[11px] uppercase tracking-wide-2 transition ${
                active
                  ? "border-gold text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <l.icon className="size-3.5" /> {l.label}
            </Link>
          );
        })}
      </div>

      <div className="mt-8">
        <Outlet />
      </div>
    </div>
  );
}
