import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { requireAdmin } from "./require-admin";
import { redact } from "./redact";

/**
 * One-shot bootstrap: if there is no admin in the system yet, grants the
 * calling authenticated user the `admin` role. Safe to call repeatedly —
 * once any admin exists this becomes a no-op.
 */
export const claimFirstAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import(
      "@/integrations/supabase/client.server"
    );
    const { userId } = context;

    const { count } = await supabaseAdmin
      .from("user_roles")
      .select("user_id", { count: "exact", head: true })
      .eq("role", "admin");

    if ((count ?? 0) > 0) {
      return { claimed: false, reason: "An admin already exists." as const };
    }

    const { error } = await supabaseAdmin
      .from("user_roles")
      .upsert({ user_id: userId, role: "admin" }, { onConflict: "user_id,role" });
    if (error) throw new Error(error.message);

    return { claimed: true };
  });

export const checkIsAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import(
      "@/integrations/supabase/client.server"
    );
    const { data, error } = await supabaseAdmin
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId)
      .eq("role", "admin")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return { isAdmin: !!data };
  });

// Product listing with pagination (optimized for admin panel)
export const listAdminProducts = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .inputValidator((input) =>
    z
      .object({
        page: z.number().min(0).default(0),
        pageSize: z.number().min(1).max(100).default(25),
      })
      .parse(input ?? {}),
  )
  .handler(async ({ data }) => {
    try {
      const { supabaseAdmin } = await import(
        "@/integrations/supabase/client.server"
      );
      const offset = data.page * data.pageSize;

      const [products, countResult] = await Promise.all([
        supabaseAdmin
          .from("products")
          .select(
            "id, slug, name, category, gender, collection, price, old_price, stock, image_url, is_featured, is_active, is_best_seller, badge, created_at",
            { count: "exact" }
          )
          .order("created_at", { ascending: false })
          .range(offset, offset + data.pageSize - 1),
        supabaseAdmin
          .from("products")
          .select("id", { count: "exact", head: true }),
      ]);

      if (products.error) throw products.error;
      if (countResult.error) throw countResult.error;

      return {
        products: products.data ?? [],
        total: countResult.count ?? 0,
        page: data.page,
        pageSize: data.pageSize,
      };
    } catch (err) {
      console.error("[list-admin-products]", redact(err));
      throw new Error("Could not load products.");
    }
  });

// Update product field
export const updateProductField = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((input) =>
    z
      .object({
        id: z.string(),
        field: z.enum([
          "is_featured",
          "is_active",
          "is_best_seller",
          "name",
          "price",
          "stock",
        ]),
        value: z.unknown(),
      })
      .parse(input ?? {}),
  )
  .handler(async ({ data }) => {
    try {
      const { supabaseAdmin } = await import(
        "@/integrations/supabase/client.server"
      );

      const update: Record<string, unknown> = {};
      update[data.field] = data.value;

      const { error } = await supabaseAdmin
        .from("products")
        .update(update)
        .eq("id", data.id);

      if (error) throw error;
      return { ok: true as const };
    } catch (err) {
      console.error("[update-product-field]", redact(err));
      throw new Error("Could not update product.");
    }
  });

// Delete product
export const deleteAdminProduct = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((input) =>
    z.object({ id: z.string() }).parse(input ?? {}),
  )
  .handler(async ({ data }) => {
    try {
      const { supabaseAdmin } = await import(
        "@/integrations/supabase/client.server"
      );

      const { error } = await supabaseAdmin
        .from("products")
        .delete()
        .eq("id", data.id);

      if (error) throw error;
      return { ok: true as const };
    } catch (err) {
      console.error("[delete-admin-product]", redact(err));
      throw new Error("Could not delete product.");
    }
  });

// List featured products for admin curation
export const listFeaturedProducts = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async () => {
    try {
      const { supabaseAdmin } = await import(
        "@/integrations/supabase/client.server"
      );

      const { data: products, error } = await supabaseAdmin
        .from("products")
        .select("id, name, category, image_url, price, is_featured")
        .order("is_featured", { ascending: false })
        .order("name", { ascending: true });

      if (error) throw error;
      return { products: products ?? [] };
    } catch (err) {
      console.error("[list-featured-products]", redact(err));
      throw new Error("Could not load featured products.");
    }
  });
