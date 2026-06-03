import { createMiddleware } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/**
 * Server-fn middleware. Ensures the caller is authenticated AND has the
 * `admin` role. Composes on top of `requireSupabaseAuth` so handlers still
 * receive `{ supabase, userId, claims }` in context.
 *
 * NOTE: `client.server` is imported lazily inside the server-only callback
 * so this module stays safe to reach from client-bundled `.functions.ts`
 * files.
 */
export const requireAdmin = createMiddleware({ type: "function" })
  .middleware([requireSupabaseAuth])
  .server(async ({ next, context }) => {
    const { supabaseAdmin } = await import(
      "@/integrations/supabase/client.server"
    );
    const { data, error } = await supabaseAdmin
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId)
      .eq("role", "admin")
      .maybeSingle();

    if (error || !data) {
      throw new Error("Forbidden: admin role required");
    }

    return next({ context: { isAdmin: true as const } });
  });
