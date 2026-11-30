/**
 * Platform seam for auth redirect URLs (signup confirm, password reset, OAuth).
 *
 * Always prefer `NEXT_PUBLIC_SITE_URL` so production builds never send Google /
 * email callbacks to a Netlify deploy-preview host
 * (`{id}--iproducelms.netlify.app`). Locally, when that env is unset, uses
 * `window.location.origin`.
 */
export function getAuthRedirectUrl(path: string) {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "");

  if (fromEnv) {
    return `${fromEnv}${normalized}`;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "NEXT_PUBLIC_SITE_URL is required in production (e.g. https://iproducelms.netlify.app).",
    );
  }

  return `${window.location.origin}${normalized}`;
}

/** Same-origin relative path only. Rejects protocol-relative and external URLs. */
export function safeNextPath(next: string | null | undefined) {
  if (
    !next ||
    !next.startsWith("/") ||
    next.startsWith("//") ||
    next.startsWith("/\\")
  ) {
    return null;
  }
  return next;
}

export function authContinueHref(next?: string | null) {
  const safe = safeNextPath(next);
  if (!safe) return "/auth/continue";
  return `/auth/continue?next=${encodeURIComponent(safe)}`;
}

/** Auth callback path, optionally carrying intended signup role and `next`. */
export function authCallbackPath(options?: {
  as?: "learner" | "creator";
  next?: string | null;
}) {
  const params = new URLSearchParams();
  if (options?.as === "creator") params.set("as", "creator");
  const next = safeNextPath(options?.next);
  if (next) params.set("next", next);
  const query = params.toString();
  return query ? `/auth/callback?${query}` : "/auth/callback";
}

export function authPageHref(
  path: "/auth/login" | "/auth/signup",
  options?: { next?: string | null; as?: string | null },
) {
  const params = new URLSearchParams();
  const next = safeNextPath(options?.next);
  if (next) params.set("next", next);
  if (path === "/auth/signup" && options?.as === "creator") {
    params.set("as", "creator");
  }
  const query = params.toString();
  return query ? `${path}?${query}` : path;
}
