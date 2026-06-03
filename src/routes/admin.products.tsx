import { useEffect, useState, useCallback, useMemo, memo } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Pencil, Trash2, Plus, Loader2, X, Star, StarOff, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { listAdminProducts, updateProductField, deleteAdminProduct } from "@/lib/admin.functions";

export const Route = createFileRoute("/admin/products")({
  component: AdminProducts,
});

interface ProductRow {
  id: string;
  slug: string;
  name: string;
  category: string;
  gender: string;
  collection: string | null;
  description?: string;
  price: number;
  old_price: number | null;
  stock: number;
  image_url: string;
  gallery?: string[];
  is_featured: boolean;
  is_active: boolean;
  is_best_seller: boolean;
  badge: string | null;
  material?: string | null;
  movement?: string | null;
  water_resistance?: string | null;
  case_sizes?: string[];
  specs?: { label: string; value: string }[];
  created_at?: string;
}

const PAGE_SIZE = 25;

interface AdminProductsState {
  products: ProductRow[];
  total: number;
  page: number;
  loading: boolean;
  editing: Partial<ProductRow> | null;
  optimisticUpdates: Record<string, Partial<ProductRow>>;
}

function AdminProducts() {
  const [state, setState] = useState<AdminProductsState>({
    products: [],
    total: 0,
    page: 0,
    loading: true,
    editing: null,
    optimisticUpdates: {},
  });

  const loadPage = useCallback(async (page: number) => {
    setState((s) => ({ ...s, loading: true }));
    try {
      const result = await listAdminProducts({ page, pageSize: PAGE_SIZE });
      setState((s) => ({
        ...s,
        products: result.products,
        total: result.total,
        page,
        loading: false,
        optimisticUpdates: {},
      }));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load products");
      setState((s) => ({ ...s, loading: false }));
    }
  }, []);

  useEffect(() => {
    loadPage(0);
  }, [loadPage]);

  const handleToggleField = useCallback(
    async (
      id: string,
      field: "is_featured" | "is_active" | "is_best_seller",
      value: boolean,
    ) => {
      // Optimistic update
      setState((s) => ({
        ...s,
        optimisticUpdates: {
          ...s.optimisticUpdates,
          [id]: {
            ...s.optimisticUpdates[id],
            [field]: value,
          },
        },
      }));

      try {
        await updateProductField({ id, field, value });
        setState((s) => {
          const { [id]: _, ...rest } = s.optimisticUpdates;
          return { ...s, optimisticUpdates: rest };
        });
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to update product");
        // Revert optimistic update
        setState((s) => {
          const { [id]: _, ...rest } = s.optimisticUpdates;
          return { ...s, optimisticUpdates: rest };
        });
      }
    },
    [],
  );

  const handleDelete = useCallback(async (id: string) => {
    if (!confirm("Delete this product permanently?")) return;

    // Optimistic removal
    setState((s) => ({
      ...s,
      products: s.products.filter((p) => p.id !== id),
      total: s.total - 1,
    }));

    try {
      await deleteAdminProduct({ id });
      toast.success("Product removed");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete product");
      // Reload page on delete error
      await loadPage(state.page);
    }
  }, [loadPage, state.page]);

  const handleSaved = useCallback(async () => {
    setState((s) => ({ ...s, editing: null }));
    // Reload current page to show new product or updates
    await loadPage(state.page);
  }, [loadPage, state.page]);

  const totalPages = Math.ceil(state.total / PAGE_SIZE);
  const hasNextPage = state.page < totalPages - 1;
  const hasPrevPage = state.page > 0;

  // Merge optimistic updates with products
  const displayProducts = useMemo(() => {
    return state.products.map((p) => ({
      ...p,
      ...state.optimisticUpdates[p.id],
    }));
  }, [state.products, state.optimisticUpdates]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl">Catalog</h2>
          <p className="text-sm text-muted-foreground">
            {state.total} pieces in the database • Page {state.page + 1} of {Math.max(1, totalPages)}
          </p>
        </div>
        <button
          onClick={() => setState((s) => ({ ...s, editing: { ...empty } }))}
          className="inline-flex items-center gap-2 rounded-sm bg-gold px-5 py-2.5 text-[11px] uppercase tracking-wide-2 text-primary-foreground transition hover:brightness-110"
        >
          <Plus className="size-3.5" /> Add product
        </button>
      </div>

      <div className="overflow-x-auto rounded-md border border-border/60">
        <table className="min-w-full text-sm">
          <thead className="bg-secondary/40 text-[10px] uppercase tracking-wide-2 text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left">Product</th>
              <th className="px-4 py-3 text-left">Category</th>
              <th className="px-4 py-3 text-right">Price</th>
              <th className="px-4 py-3 text-right">Stock</th>
              <th className="px-4 py-3 text-center">Active</th>
              <th className="px-4 py-3 text-center">Featured</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {state.loading && (
              <tr>
                <td colSpan={7} className="p-10 text-center">
                  <Loader2 className="mx-auto size-5 animate-spin text-gold" />
                </td>
              </tr>
            )}
            {!state.loading && displayProducts.length === 0 && (
              <tr>
                <td colSpan={7} className="p-10 text-center text-muted-foreground">
                  No products yet. Click <b>Add product</b> to create the first piece.
                </td>
              </tr>
            )}
            {displayProducts.map((product) => (
              <ProductRow
                key={product.id}
                product={product}
                onToggleField={handleToggleField}
                onEdit={() => setState((s) => ({ ...s, editing: product }))}
                onDelete={() => handleDelete(product.id)}
              />
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <button
            disabled={!hasPrevPage}
            onClick={() => loadPage(state.page - 1)}
            className="inline-flex items-center gap-2 rounded-sm border border-border/60 px-4 py-2 text-[11px] uppercase tracking-wide-2 text-muted-foreground hover:text-foreground disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="size-3.5" /> Previous
          </button>
          <span className="text-sm text-muted-foreground">
            Page {state.page + 1} of {totalPages}
          </span>
          <button
            disabled={!hasNextPage}
            onClick={() => loadPage(state.page + 1)}
            className="inline-flex items-center gap-2 rounded-sm border border-border/60 px-4 py-2 text-[11px] uppercase tracking-wide-2 text-muted-foreground hover:text-foreground disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next <ChevronRight className="size-3.5" />
          </button>
        </div>
      )}

      {state.editing && (
        <ProductEditor
          initial={state.editing}
          onClose={() => setState((s) => ({ ...s, editing: null }))}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}

// Memoized product row to prevent unnecessary re-renders
const ProductRow = memo(function ProductRow({
  product,
  onToggleField,
  onEdit,
  onDelete,
}: {
  product: ProductRow;
  onToggleField: (id: string, field: "is_featured" | "is_active" | "is_best_seller", value: boolean) => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <tr className="hover:bg-secondary/30">
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          {product.image_url ? (
            <img src={product.image_url} alt={product.name} className="size-12 rounded object-cover" />
          ) : (
            <div className="size-12 rounded bg-secondary" />
          )}
          <div>
            <p className="font-serif text-base">{product.name}</p>
            <p className="text-[10px] uppercase tracking-wide-2 text-muted-foreground">{product.slug}</p>
          </div>
        </div>
      </td>
      <td className="px-4 py-3 text-muted-foreground">{product.category}</td>
      <td className="px-4 py-3 text-right tabular-nums">
        ₹{Number(product.price).toLocaleString("en-IN")}
      </td>
      <td className={`px-4 py-3 text-right tabular-nums ${product.stock < 5 ? "text-destructive" : ""}`}>
        {product.stock}
      </td>
      <td className="px-4 py-3 text-center">
        <input
          type="checkbox"
          checked={product.is_active}
          onChange={(e) => onToggleField(product.id, "is_active", e.target.checked)}
          className="accent-[oklch(0.78_0.1_85)]"
        />
      </td>
      <td className="px-4 py-3 text-center">
        <button
          onClick={() => onToggleField(product.id, "is_featured", !product.is_featured)}
          aria-label="Toggle featured"
        >
          {product.is_featured ? (
            <Star className="size-4 fill-gold text-gold" />
          ) : (
            <StarOff className="size-4 text-muted-foreground" />
          )}
        </button>
      </td>
      <td className="px-4 py-3 text-right">
        <div className="flex justify-end gap-1">
          <button
            onClick={onEdit}
            className="grid size-8 place-items-center rounded border border-border/60 text-muted-foreground hover:border-gold hover:text-gold"
            aria-label="Edit"
          >
            <Pencil className="size-3.5" />
          </button>
          <button
            onClick={onDelete}
            className="grid size-8 place-items-center rounded border border-border/60 text-muted-foreground hover:border-destructive hover:text-destructive"
            aria-label="Delete"
          >
            <Trash2 className="size-3.5" />
          </button>
        </div>
      </td>
    </tr>
  );
});

function ProductEditor({
  initial,
  onClose,
  onSaved,
}: {
  initial: Partial<ProductRow>;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState<Partial<ProductRow>>(initial);
  const [busy, setBusy] = useState(false);
  const [specsText, setSpecsText] = useState(
    JSON.stringify(initial.specs ?? [], null, 2)
  );
  const [specsError, setSpecsError] = useState<string | null>(null);

  const isNew = !initial.id;

  const set = <K extends keyof ProductRow>(k: K, v: ProductRow[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const save = async () => {
    if (specsError) {
      toast.error("Please fix specifications format before saving");
      return;
    }
    setBusy(true);
    try {
      const name = (form.name ?? "").trim();
      const slug = (form.slug ?? name).toLowerCase().trim().replace(/\s+/g, "-");
      if (!name || !slug) {
        toast.error("Name and slug are required");
        setBusy(false);
        return;
      }
      
      const payload = {
        slug,
        name,
        collection: form.collection || null,
        category: form.category || "Luxury",
        gender: form.gender || "Unisex",
        description: form.description ?? "",
        price: Number(form.price ?? 0),
        old_price: form.old_price ? Number(form.old_price) : null,
        stock: Number(form.stock ?? 0),
        image_url: form.image_url ?? "",
        gallery: form.gallery ?? [],
        is_featured: !!form.is_featured,
        is_active: form.is_active ?? true,
        is_best_seller: !!form.is_best_seller,
        badge: form.badge || null,
        material: form.material || null,
        movement: form.movement || null,
        water_resistance: form.water_resistance || null,
        case_sizes: form.case_sizes ?? [],
        specs: form.specs ?? [],
      };
      
      const { error } = isNew
        ? await supabase.from("products").insert(payload)
        : await supabase.from("products").update(payload).eq("id", initial.id!);
      if (error) throw error;
      toast.success(isNew ? "Product created" : "Product saved");
      onSaved();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Save failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-background/80 backdrop-blur" onClick={onClose} />
      <div className="relative max-h-[90svh] w-full max-w-2xl overflow-y-auto rounded-md border border-border/60 bg-card p-8">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 grid size-8 place-items-center rounded-sm border border-border/60 text-muted-foreground hover:text-foreground"
        >
          <X className="size-4" />
        </button>
        <h3 className="font-serif text-2xl">{isNew ? "Add product" : "Edit product"}</h3>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Field label="Name">
            <input className="input-field" value={form.name ?? ""} onChange={(e) => set("name", e.target.value)} />
          </Field>
          <Field label="Slug (URL)">
            <input
              className="input-field"
              value={form.slug ?? ""}
              onChange={(e) => set("slug", e.target.value)}
              placeholder="celestia-tourbillon"
            />
          </Field>
          <Field label="Category">
            <select
              className="input-field"
              value={form.category ?? "Luxury"}
              onChange={(e) => set("category", e.target.value)}
            >
              {["Luxury", "Sports", "Smart", "Classic", "Limited"].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field label="Gender">
            <select
              className="input-field"
              value={form.gender ?? "Unisex"}
              onChange={(e) => set("gender", e.target.value)}
            >
              {["Men", "Women", "Unisex"].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field label="Collection">
            <input
              className="input-field"
              value={form.collection ?? ""}
              onChange={(e) => set("collection", e.target.value)}
            />
          </Field>
          <Field label="Badge">
            <input
              className="input-field"
              value={form.badge ?? ""}
              placeholder="New · Best Seller"
              onChange={(e) => set("badge", e.target.value)}
            />
          </Field>
          <Field label="Price (₹)">
            <input
              type="number"
              className="input-field"
              value={form.price ?? 0}
              onChange={(e) => set("price", Number(e.target.value))}
            />
          </Field>
          <Field label="Old price (₹)">
            <input
              type="number"
              className="input-field"
              value={form.old_price ?? ""}
              onChange={(e) => set("old_price", e.target.value ? Number(e.target.value) : (null as unknown as number))}
            />
          </Field>
          <Field label="Stock">
            <input
              type="number"
              className="input-field"
              value={form.stock ?? 0}
              onChange={(e) => set("stock", Number(e.target.value))}
            />
          </Field>
          <Field label="Hero image URL">
            <input
              className="input-field"
              value={form.image_url ?? ""}
              onChange={(e) => set("image_url", e.target.value)}
              placeholder="https://..."
            />
          </Field>

          {/* New columns */}
          <Field label="Material">
            <input
              className="input-field"
              value={form.material ?? ""}
              onChange={(e) => set("material", e.target.value)}
              placeholder="18k Rose Gold"
            />
          </Field>
          <Field label="Movement">
            <input
              className="input-field"
              value={form.movement ?? ""}
              onChange={(e) => set("movement", e.target.value)}
              placeholder="Manual Flying Tourbillon"
            />
          </Field>
          <Field label="Water Resistance">
            <input
              className="input-field"
              value={form.water_resistance ?? ""}
              onChange={(e) => set("water_resistance", e.target.value)}
              placeholder="50m"
            />
          </Field>
          <Field label="Case Sizes (comma-separated)">
            <input
              className="input-field"
              value={(form.case_sizes ?? []).join(", ")}
              onChange={(e) =>
                set(
                  "case_sizes",
                  e.target.value
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean)
                )
              }
              placeholder="39mm, 41mm"
            />
          </Field>

          <Field label="Gallery URLs (comma-separated)" full>
            <input
              className="input-field"
              value={(form.gallery ?? []).join(", ")}
              onChange={(e) =>
                set("gallery", e.target.value.split(",").map((s) => s.trim()).filter(Boolean))
              }
              placeholder="https://..., https://..."
            />
          </Field>

          <Field label="Specifications (JSON Array format)" full>
            <textarea
              className={`input-field font-mono text-xs min-h-[90px] ${
                specsError ? "border-destructive focus:border-destructive" : ""
              }`}
              value={specsText}
              onChange={(e) => {
                const text = e.target.value;
                setSpecsText(text);
                if (!text.trim()) {
                  set("specs", []);
                  setSpecsError(null);
                  return;
                }
                try {
                  const parsed = JSON.parse(text);
                  if (Array.isArray(parsed)) {
                    // Check if elements are object shaped like {label, value}
                    const ok = parsed.every(
                      (item) =>
                        typeof item === "object" &&
                        item !== null &&
                        "label" in item &&
                        "value" in item
                    );
                    if (ok) {
                      set("specs", parsed);
                      setSpecsError(null);
                    } else {
                      setSpecsError(
                        "Array entries must be objects with 'label' and 'value' fields"
                      );
                    }
                  } else {
                    setSpecsError("Must be a JSON Array (e.g. [...])");
                  }
                } catch (err) {
                  setSpecsError((err as Error).message);
                }
              }}
              placeholder='[ { "label": "Edition", "value": "100 Numbered Pieces" } ]'
            />
            {specsError && (
              <p className="mt-1 text-xs text-destructive">{specsError}</p>
            )}
          </Field>

          <Field label="Description" full>
            <textarea
              className="input-field min-h-[110px]"
              value={form.description ?? ""}
              onChange={(e) => set("description", e.target.value)}
            />
          </Field>

          <div className="sm:col-span-2 flex flex-wrap gap-5 pt-1">
            <Toggle label="Active in store" checked={form.is_active ?? true} onChange={(v) => set("is_active", v)} />
            <Toggle label="Featured page" checked={!!form.is_featured} onChange={(v) => set("is_featured", v)} />
            <Toggle label="Best seller" checked={!!form.is_best_seller} onChange={(v) => set("is_best_seller", v)} />
          </div>
        </div>

        <div className="mt-8 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-sm border border-border/60 px-5 py-2.5 text-[11px] uppercase tracking-wide-2 text-muted-foreground hover:text-foreground"
          >
            Cancel
          </button>
          <button
            disabled={busy}
            onClick={save}
            className="inline-flex items-center gap-2 rounded-sm bg-gold px-5 py-2.5 text-[11px] uppercase tracking-wide-2 text-primary-foreground transition hover:brightness-110 disabled:opacity-50"
          >
            {busy && <Loader2 className="size-4 animate-spin" />}
            {isNew ? "Create product" : "Save changes"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children, full }: { label: string; children: React.ReactNode; full?: boolean }) {
  return (
    <label className={`block ${full ? "sm:col-span-2" : ""}`}>
      <span className="mb-1.5 block text-[10px] uppercase tracking-wide-2 text-muted-foreground">
        {label}
      </span>
      {children}
    </label>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="inline-flex items-center gap-2 text-sm text-muted-foreground">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="accent-[oklch(0.78_0.1_85)]" />
      {label}
    </label>
  );
}
