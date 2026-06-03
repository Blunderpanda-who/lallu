import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { requireAdmin } from "./require-admin";
import { redact } from "./redact";

const STRONG_PASSWORD =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{12,128}$/;

// Lazy admin client loader — keeps `client.server` out of client bundles.
async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

async function logAction(args: {
  actorId: string;
  actorEmail?: string | null;
  action: string;
  target?: string | null;
  metadata?: Record<string, unknown>;
}) {
  try {
    const sb = await admin();
    await sb.from("admin_audit_log").insert({
      actor_id: args.actorId,
      actor_email: args.actorEmail ?? null,
      action: args.action,
      target: args.target ?? null,
      metadata: redact(args.metadata ?? {}) as never,
    });
  } catch (err) {
    console.error("[audit-log] failed", redact(err));
  }
}

export const getSecurityStatus = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    try {
      const sb = await admin();
      const { data: profile } = await sb
        .from("profiles")
        .select("must_change_password")
        .eq("id", context.userId)
        .maybeSingle();

      const { data: role } = await sb
        .from("user_roles")
        .select("role")
        .eq("user_id", context.userId)
        .eq("role", "admin")
        .maybeSingle();

      return {
        mustChangePassword: !!profile?.must_change_password,
        isAdmin: !!role,
      };
    } catch (err) {
      console.error("[security-status]", redact(err));
      return { mustChangePassword: false, isAdmin: false };
    }
  });

export const rotateOwnPassword = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z
      .object({
        newPassword: z
          .string()
          .min(12, "Password must be at least 12 characters")
          .max(128)
          .regex(
            STRONG_PASSWORD,
            "Use upper, lower, number and symbol (min 12 chars)",
          ),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const sb = await admin();
    const { error } = await sb.auth.admin.updateUserById(context.userId, {
      password: data.newPassword,
    });
    if (error) {
      console.error("[rotate-password]", redact(error));
      throw new Error("Could not update password.");
    }
    await sb
      .from("profiles")
      .update({ must_change_password: false })
      .eq("id", context.userId);

    await logAction({
      actorId: context.userId,
      actorEmail: (context.claims.email as string | undefined) ?? null,
      action: "password.rotate",
    });

    return { ok: true as const };
  });

export const signOutEverywhere = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const sb = await admin();
    const { error } = await sb.auth.admin.signOut(context.userId, "global");
    if (error) {
      console.error("[signout-global]", redact(error));
      throw new Error("Could not sign out other sessions.");
    }
    await logAction({
      actorId: context.userId,
      actorEmail: (context.claims.email as string | undefined) ?? null,
      action: "session.signout_global",
    });
    return { ok: true as const };
  });

export const listAdmins = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async () => {
    const sb = await admin();
    const { data: roles, error } = await sb
      .from("user_roles")
      .select("user_id, created_at")
      .eq("role", "admin");
    if (error) throw new Error("Could not list admins.");

    const ids = (roles ?? []).map((r) => r.user_id);
    if (!ids.length) return { admins: [] };

    // Fetch profiles and auth metadata in parallel (2 queries, not N+1)
    const [{ data: profiles }, { data: authUsers }] = await Promise.all([
      sb
        .from("profiles")
        .select("id, display_name, must_change_password")
        .in("id", ids),
      sb.auth.admin.listUsers(),
    ]);

    const profileMap = new Map(
      (profiles ?? []).map((p) => [p.id as string, p]),
    );
    const authMap = new Map(
      (authUsers?.users ?? []).map((u) => [u.id, u]),
    );

    const enriched = roles.map((r) => {
      const u = authMap.get(r.user_id);
      const p = profileMap.get(r.user_id);
      return {
        userId: r.user_id,
        email: u?.email ?? null,
        displayName: p?.display_name ?? null,
        mustChangePassword: !!p?.must_change_password,
        lastSignInAt: u?.last_sign_in_at ?? null,
        adminSince: r.created_at,
      };
    });
    return { admins: enriched };
  });

export const getAuditLog = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .inputValidator((input) =>
    z
      .object({ 
        page: z.number().min(0).default(0),
        pageSize: z.number().min(1).max(200).default(50),
      })
      .parse(input ?? {}),
  )
  .handler(async ({ data }) => {
    const sb = await admin();
    const offset = data.page * data.pageSize;

    const [logResult, countResult] = await Promise.all([
      sb
        .from("admin_audit_log")
        .select("id, actor_id, actor_email, action, target, metadata, created_at", { count: "exact" })
        .order("created_at", { ascending: false })
        .range(offset, offset + data.pageSize - 1),
      sb
        .from("admin_audit_log")
        .select("id", { count: "exact", head: true }),
    ]);

    if (logResult.error) throw logResult.error;
    if (countResult.error) throw countResult.error;

    return {
      entries: logResult.data ?? [],
      total: countResult.count ?? 0,
      page: data.page,
      pageSize: data.pageSize,
    };
  });

export const recordAdminSignIn = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .handler(async ({ context }) => {
    await logAction({
      actorId: context.userId,
      actorEmail: (context.claims.email as string | undefined) ?? null,
      action: "admin.signin",
    });
    return { ok: true as const };
  });

export const getAdminDashboard = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async () => {
    try {
      const sb = await admin();
      const since14 = new Date(Date.now() - 14 * 86400_000).toISOString();
      const since7 = new Date(Date.now() - 7 * 86400_000).toISOString();

      // Reduced from 9 queries to 4 (avoid count-only queries)
      const [allProducts, recentProducts, lowStockProducts, audit] = await Promise.all([
        // Fetch all products with needed fields for KPI calculations
        sb
          .from("products")
          .select("id, is_active, is_featured, stock, created_at, price")
          .gte("created_at", since14),
        // Recent 5 active products
        sb
          .from("products")
          .select("id, name, price, stock, created_at, image_url")
          .eq("is_active", true)
          .order("created_at", { ascending: false })
          .limit(5),
        // Low stock products
        sb
          .from("products")
          .select("id, name, stock, image_url")
          .lt("stock", 5)
          .order("stock", { ascending: true })
          .limit(8),
        // Audit log
        sb
          .from("admin_audit_log")
          .select("id, action, actor_email, target, created_at")
          .order("created_at", { ascending: false })
          .limit(10),
      ]);

      const allProductsData = allProducts.data ?? [];
      
      // Calculate KPIs from fetched data
      const allProductsTotal = allProductsData.length;
      const activeCounts = allProductsData.filter((p) => p.is_active).length;
      const featuredCounts = allProductsData.filter((p) => p.is_featured).length;
      const lowStockCounts = allProductsData.filter((p) => p.stock < 5).length;
      const newThisWeekCounts = allProductsData.filter(
        (p) => p.created_at >= since7
      ).length;

      // Build a 14-day timeseries of catalog activity (additions + value added)
      const days: { date: string; count: number; value: number }[] = [];
      for (let i = 13; i >= 0; i--) {
        const d = new Date(Date.now() - i * 86400_000);
        const key = d.toISOString().slice(0, 10);
        days.push({ date: key, count: 0, value: 0 });
      }
      const idx = new Map(days.map((d, i) => [d.date, i]));
      for (const row of allProductsData) {
        const key = String(row.created_at).slice(0, 10);
        const i = idx.get(key);
        if (i !== undefined) {
          days[i].count += 1;
          days[i].value += Number(row.price) || 0;
        }
      }

      return {
        kpis: {
          total: allProductsTotal,
          active: activeCounts,
          featured: featuredCounts,
          lowStock: lowStockCounts,
          newThisWeek: newThisWeekCounts,
        },
        recentProducts: recentProducts.data ?? [],
        lowStockProducts: lowStockProducts.data ?? [],
        auditEntries: audit.data ?? [],
        timeseries: days,
      };
    } catch (err) {
      console.error("[admin-dashboard]", redact(err));
      return {
        kpis: { total: 0, active: 0, featured: 0, lowStock: 0, newThisWeek: 0 },
        recentProducts: [],
        lowStockProducts: [],
        auditEntries: [],
        timeseries: [] as { date: string; count: number; value: number }[],
        error: "Could not load dashboard.",
      };
    }
  });
