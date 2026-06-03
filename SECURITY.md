# Security overview

This document describes the security posture of the storefront and admin
desk. It intentionally contains **no credentials, tokens, or secrets** —
those live only in Lovable Cloud (Auth users + Project Secrets) and are
never committed to source control.

## Admin accounts

- The first user who signs up and calls `claimFirstAdmin` is granted the
  `admin` role. Subsequent admins must be promoted by an existing admin
  (via `user_roles`).
- The initial admin account was provisioned out-of-band during setup. Its
  password is marked `must_change_password = true` so the owner is forced
  to choose a new password on first sign-in (see `/account/security`).
- Credentials are never echoed in logs, UI, error messages, or chat.

## Rotating the seeded password

1. Sign in at `/auth` with the seeded email + password.
2. You will be redirected to `/account/security`.
3. Enter a new password (min 12 chars, mixed case, number, symbol).
4. The seeded password is invalidated immediately; the audit log records
   the rotation.

## Hardening summary

- Row-Level Security on every public table; admin actions require
  `has_role(auth.uid(), 'admin')`.
- Admin server functions go through `requireAdmin` middleware (auth check
  + role check on the server, not the client).
- Sensitive payloads (`password`, `*_token`, `authorization`, etc.) are
  redacted before any `console.error` call (`src/lib/redact.ts`).
- Generic auth error messages prevent account enumeration.
- Response headers: `X-Frame-Options: DENY`, `X-Content-Type-Options:
  nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`,
  `Permissions-Policy`, `Strict-Transport-Security`.
- HIBP leaked-password check enabled on Supabase Auth.
- "Sign out everywhere" available from `/account/security` to revoke all
  sessions for the current user.
- `admin_audit_log` records sign-ins, password rotations, and other
  privileged actions; readable only by admins.

## Reporting a vulnerability

Email the maintainer privately. Do not open a public issue.
