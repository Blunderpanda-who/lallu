-- Add performance indexes for product queries on the storefront and admin panels
CREATE INDEX IF NOT EXISTS products_active_created_idx 
  ON public.products(is_active, created_at DESC);

CREATE INDEX IF NOT EXISTS products_featured_active_idx 
  ON public.products(is_featured, is_active);
