import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { products as staticProducts, type Product } from "@/data/products";
import { getProducts } from "@/lib/products.functions";

export interface CartItem {
  id: string;
  size: string;
  qty: number;
}

interface ShopState {
  products: Product[];
  cart: CartItem[];
  wishlist: string[];
  addToCart: (id: string, size?: string, qty?: number) => void;
  removeFromCart: (id: string, size: string) => void;
  updateQty: (id: string, size: string, qty: number) => void;
  clearCart: () => void;
  toggleWishlist: (id: string) => void;
  isWishlisted: (id: string) => boolean;
  cartCount: number;
  cartTotal: number;
  cartDetailed: (CartItem & { product: Product })[];
}

const ShopContext = createContext<ShopState | null>(null);

const read = <T,>(key: string, fallback: T): T => {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

export function ShopProvider({ children }: { children: ReactNode }) {
  const [productsList, setProductsList] = useState<Product[]>(staticProducts);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setCart(read<CartItem[]>("vortex_cart", []));
    setWishlist(read<string[]>("vortex_wishlist", []));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem("vortex_cart", JSON.stringify(cart));
  }, [cart, hydrated]);

  useEffect(() => {
    if (hydrated) localStorage.setItem("vortex_wishlist", JSON.stringify(wishlist));
  }, [wishlist, hydrated]);

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const res = await getProducts();
        if (res.products && res.products.length > 0) {
          const mapped = res.products.map((p) => ({
            id: p.slug, // Keep slug as frontend ID for routes & links
            uuid: p.id,
            name: p.name,
            collection: p.collection ?? "",
            category: p.category as any,
            gender: p.gender as any,
            price: Number(p.price),
            oldPrice: p.old_price ? Number(p.old_price) : undefined,
            rating: Number(p.rating),
            reviews: p.reviews,
            image: p.image_url,
            gallery: Array.isArray(p.gallery) ? p.gallery : [],
            badge: p.badge ?? undefined,
            bestSeller: !!p.is_best_seller,
            newArrival: !!p.is_new_arrival,
            isActive: p.is_active ?? true,
            description: p.description,
            movement: p.movement ?? "",
            caseSize: Array.isArray(p.case_sizes) ? p.case_sizes : [],
            material: p.material ?? "",
            waterResistance: p.water_resistance ?? "",
            specs: Array.isArray(p.specs) ? p.specs : [],
          }));
          setProductsList(mapped);
        }
      } catch (err) {
        console.error("Failed to load products from database:", err);
      }
    };
    loadProducts();
  }, []);

  const value = useMemo<ShopState>(() => {
    const addToCart = (id: string, size = "One Size", qty = 1) =>
      setCart((prev) => {
        const found = prev.find((i) => i.id === id && i.size === size);
        if (found)
          return prev.map((i) =>
            i.id === id && i.size === size ? { ...i, qty: i.qty + qty } : i,
          );
        return [...prev, { id, size, qty }];
      });

    const removeFromCart = (id: string, size: string) =>
      setCart((prev) => prev.filter((i) => !(i.id === id && i.size === size)));

    const updateQty = (id: string, size: string, qty: number) =>
      setCart((prev) =>
        prev
          .map((i) => (i.id === id && i.size === size ? { ...i, qty } : i))
          .filter((i) => i.qty > 0),
      );

    const toggleWishlist = (id: string) =>
      setWishlist((prev) =>
        prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
      );

    const cartDetailed = cart
      .map((i) => {
        const product = productsList.find((p) => p.id === i.id);
        return product ? { ...i, product } : null;
      })
      .filter(Boolean) as (CartItem & { product: Product })[];

    return {
      products: productsList,
      cart,
      wishlist,
      addToCart,
      removeFromCart,
      updateQty,
      clearCart: () => setCart([]),
      toggleWishlist,
      isWishlisted: (id: string) => wishlist.includes(id),
      cartCount: cart.reduce((s, i) => s + i.qty, 0),
      cartTotal: cartDetailed.reduce((s, i) => s + i.product.price * i.qty, 0),
      cartDetailed,
    };
  }, [cart, wishlist, productsList]);

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error("useShop must be used within ShopProvider");
  return ctx;
}

export const formatPrice = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
