// Strip sensitive values before logging or surfacing to users.
const SENSITIVE_KEYS = [
  "password",
  "newpassword",
  "currentpassword",
  "access_token",
  "refresh_token",
  "id_token",
  "authorization",
  "apikey",
  "api_key",
  "secret",
  "service_role_key",
  "cookie",
  "set-cookie",
];

export function redact<T>(value: T, depth = 0): T {
  if (depth > 6 || value == null) return value;
  if (Array.isArray(value)) {
    return value.map((v) => redact(v, depth + 1)) as unknown as T;
  }
  if (typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (SENSITIVE_KEYS.includes(k.toLowerCase())) {
        out[k] = "[REDACTED]";
      } else {
        out[k] = redact(v, depth + 1);
      }
    }
    return out as T;
  }
  if (typeof value === "string") {
    // Bearer tokens
    return value.replace(/Bearer\s+[A-Za-z0-9._-]+/gi, "Bearer [REDACTED]") as unknown as T;
  }
  return value;
}

/** Generic public-facing error message. Logs full detail server-side. */
export function safeErrorMessage(err: unknown, fallback = "Something went wrong."): string {
  if (typeof process !== "undefined" && process.env) {
    // Server: log redacted detail but return a generic message
    try {
      console.error("[server-error]", redact(err));
    } catch {
      console.error("[server-error] (unserializable)");
    }
  }
  return fallback;
}
