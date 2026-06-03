import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const getProducts = createServerFn({ method: "GET" })
  .handler(async () => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    try {
      // Check if products exist in database
      const { count, error: countErr } = await supabaseAdmin
        .from("products")
        .select("id", { count: "exact", head: true });

      if (countErr) {
        console.error("Error checking product count:", countErr);
      }

      if (count === null || count === 0) {
        console.log("Database is empty. Seeding products...");
        const { products: staticProducts } = await import("@/data/products");

        const rows = staticProducts.map((p) => ({
          slug: p.id,
          name: p.name,
          collection: p.collection || "",
          category: p.category,
          gender: p.gender,
          price: p.price,
          old_price: p.oldPrice || null,
          rating: p.rating,
          reviews: p.reviews,
          image_url: p.image,
          gallery: p.gallery,
          badge: p.badge || null,
          is_best_seller: !!p.bestSeller,
          is_new_arrival: !!p.newArrival,
          is_featured: !!p.bestSeller || p.id === "celestia-tourbillon",
          description: p.description,
          movement: p.movement,
          case_sizes: p.caseSize,
          material: p.material,
          water_resistance: p.waterResistance,
          specs: p.specs,
          is_active: true,
        }));

        const { error: seedErr } = await supabaseAdmin
          .from("products")
          .insert(rows);

        if (seedErr) {
          console.error("Error seeding products:", seedErr);
        } else {
          console.log("Successfully seeded products into Supabase!");
        }
      }
    } catch (e) {
      console.error("Failed to seed products:", e);
    }

    // Fetch all products
    const { data, error } = await supabaseAdmin
      .from("products")
      .select("*")
      .order("created_at", { ascending: true });

    if (error) {
      throw new Error(error.message);
    }

    return { products: data ?? [] };
  });

export const getProductByIdOrSlug = createServerFn({ method: "GET" })
  .inputValidator(z.string())
  .handler(async ({ data: idOrSlug }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrSlug);

    let query = supabaseAdmin.from("products").select("*");
    if (isUuid) {
      query = query.eq("id", idOrSlug);
    } else {
      query = query.eq("slug", idOrSlug);
    }

    const { data, error } = await query.maybeSingle();
    if (error) {
      console.error("Error fetching product:", error);
    }

    if (data) {
      return { product: data };
    }

    // Fall back to static products if not in DB
    const { getProduct: getStaticProduct } = await import("@/data/products");
    const staticProduct = getStaticProduct(idOrSlug);
    if (staticProduct) {
      return {
        product: {
          id: staticProduct.id,
          slug: staticProduct.id,
          name: staticProduct.name,
          collection: staticProduct.collection,
          category: staticProduct.category,
          gender: staticProduct.gender,
          price: staticProduct.price,
          old_price: staticProduct.oldPrice || null,
          rating: staticProduct.rating,
          reviews: staticProduct.reviews,
          image_url: staticProduct.image,
          gallery: staticProduct.gallery,
          badge: staticProduct.badge || null,
          is_best_seller: !!staticProduct.bestSeller,
          is_new_arrival: !!staticProduct.newArrival,
          is_featured: !!staticProduct.bestSeller,
          description: staticProduct.description,
          movement: staticProduct.movement,
          case_sizes: staticProduct.caseSize,
          material: staticProduct.material,
          water_resistance: staticProduct.waterResistance,
          specs: staticProduct.specs,
          is_active: true,
        },
      };
    }

    return { product: null };
  });
