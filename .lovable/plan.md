# Admin hardening & dashboard upgrade

## Goals
1. Make sure the seeded admin credentials (`watchesbyMS@gmail.com` / `ajmer@mswatches1212`) are never shown again in chat replies, UI, server logs, or error messages.
2. Force the seeded admin to rotate the password on first login so the original value stops being a valid credential.
3. Tighten security around the admin surface.
4. Upgrade the admin dashboard with richer, more useful tooling.

---

## 1. Hide seeded credentials

- **Chat / docs**: from now on, never echo the seeded password. Refer to it as "the seeded password shared during setup". Add a `SECURITY.md` note (no values) describing where credentials live (Lovable Cloud Auth users list, not in code).
- **Codebase audit**: grep `src/`, `supabase/`, `.env*`, migrations and docs for the literal email/password — confirm none are hardcoded. (.env only holds public Supabase keys — fine.)
- **Logging hygiene**: in `src/start.ts` `errorMiddleware`, scrub any `password`, `access_token`, `refresh_token`, `authorization` keys before `console.error`. Add a tiny `redact()` helper used by all server-fn catches.
- **Auth UI**: remove autofill of email/password placeholders that could hint at the seeded account. The current `auth.tsx` placeholders are generic — keep as is, just verify.
- **Error messages**: replace raw Supabase error strings surfaced via `toast.error(err.message)` on auth/admin paths with generic messages ("Invalid email or password.", "Unable to sign in."). Keep detailed errors server-side only.

## 2. Force password rotation for seeded admin

- Add a `profiles.must_change_password boolean default false` column via migration; flip to `true` for the seeded admin user id.
- New server fn `rotateOwnPassword({ newPassword })` (auth-required) that:
  - Validates strength (≥12 chars, mixed classes).
  - Calls `supabase.auth.updateUser({ password })` server-side via `supabaseAdmin.auth.admin.updateUserById`.
  - Sets `must_change_password=false`.
- New `/account/security` route with a "Change password" form. On admin sign-in, if `must_change_password` is true, route guard redirects to it before `/admin` is accessible.
- Enable Supabase **leaked password protection** (`password_hibp_enabled: true`) and require min length 12 via `configure_auth`.

## 3. Security hardening

- **RLS / grants review**: confirm `user_roles` has no anon grant; admin-only insert/update/delete on `products` (already correct per schema).
- **Server fns**: add rate-limit-ish guard on `claimFirstAdmin` (already idempotent — keep). Re-confirm every admin server fn uses `requireSupabaseAuth` + `has_role` check (not just authenticated). Add a `requireAdmin` helper middleware that wraps `requireSupabaseAuth` and verifies `has_role(user, 'admin')` server-side; use it on every admin mutation.
- **Audit log table**: `admin_audit_log(id, actor_id, action, target, metadata jsonb, created_at)` with admin-only SELECT and insert-via-server-fn only. Log: sign-in to admin, product create/update/delete, featured toggles, role grants, password rotations.
- **Session UX**: add "Sign out everywhere" button (admin desk) → `supabaseAdmin.auth.admin.signOut(userId, 'global')`.
- **CSP / headers** (light): set `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Content-Type-Options: nosniff` via response headers in `errorMiddleware` / root route headers.
- **No email enumeration**: on failed sign-in, always show the same generic toast.

## 4. Admin dashboard upgrade

Redesigned `/admin` index with:
- **KPI cards** (existing) + revenue (sum of `orders` when present), 7-day new products, 30-day stock change.
- **Recent activity feed** from `admin_audit_log` (last 20 actions, who/when/what).
- **Low-stock table** (products with `stock < 5`) with inline "+10" restock button.
- **Featured curator preview** (drag-to-reorder strip — visual only, persists via existing server fn).
- **Quick add product** drawer (slide-over) reachable from anywhere in `/admin`.
- **Search**: global product search at top of admin layout.
- **Sidebar** with sections: Dashboard / Products / Featured / Orders (placeholder for Phase 2) / Security.
- **Security tab** (`/admin/security`):
  - List of admin users with last sign-in.
  - "Rotate my password" shortcut.
  - "Force password reset for user" (admin-only).
  - Audit log viewer with filters.

---

## Technical details

**Migrations**
- `add_must_change_password_to_profiles.sql` — column + flip flag for seeded admin id.
- `create_admin_audit_log.sql` — table, GRANTs, RLS (admins SELECT, no direct INSERT — server fn uses `supabaseAdmin`).

**New files**
- `src/lib/security.functions.ts` — `rotateOwnPassword`, `forcePasswordReset`, `signOutEverywhere`, `listAdmins`, `getAuditLog`, `logAdminAction` (internal).
- `src/lib/require-admin.ts` — middleware composing `requireSupabaseAuth` + `has_role` check.
- `src/lib/redact.ts` — strips sensitive keys from objects before logging.
- `src/routes/_authenticated/account.security.tsx` — change password form.
- `src/routes/admin.security.tsx` — security tab.
- `src/components/admin/QuickAddProduct.tsx`, `LowStockTable.tsx`, `ActivityFeed.tsx`, `KpiCard.tsx`.

**Edits**
- `src/routes/admin.tsx` — sidebar layout, search, force-rotate redirect, sign-out-everywhere.
- `src/routes/admin.index.tsx` — new dashboard composition.
- `src/lib/admin.functions.ts` — switch to `requireAdmin`, log actions, generic error messages.
- `src/routes/auth.tsx` — generic auth errors, post-login `must_change_password` redirect.
- `src/start.ts` — security headers, redacted error logging.
- `supabase` auth config — HIBP on, min length 12.

**Out of scope (Phase 2)**: 2FA/TOTP, IP allow-list, full order management UI.
