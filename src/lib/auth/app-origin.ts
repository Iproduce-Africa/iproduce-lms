/**
 * Canonical public origin for auth emails / invite redirects / OAuth.
 *
 * Prefer `NEXT_PUBLIC_SITE_URL` (set to the production host on Netlify).
 * Fall back to Netlify's `URL` (primary site URL), never `DEPLOY_PRIME_URL`
 * (that is the `{id}--site.netlify.app` deploy-preview host and breaks OAuth).
 */
export function getAppOrigin(request?: Request): string {
  const fromEnv =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    process.env.URL?.trim(); // Netlify primary/production site URL

  if (fromEnv) {
    return fromEnv.replace(/\/$/, "");
  }

  if (request) {
    const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
    const forwardedProto =
      request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() || "https";
    if (forwardedHost) {
      // Reject Netlify deploy-preview hosts when we have no canonical env —
      // they look like `{deployId}--{site}.netlify.app`.
      const isDeployPreview = /^[a-f0-9]+--.+\.netlify\.app$/i.test(forwardedHost);
      if (!isDeployPreview) {
        return `${forwardedProto}://${forwardedHost}`;
      }
    }

    try {
      const { origin, hostname } = new URL(request.url);
      const isDeployPreview = /^[a-f0-9]+--.+\.netlify\.app$/i.test(hostname);
      if (!isDeployPreview) {
        return origin;
      }
    } catch {
      // fall through
    }
  }

  throw new Error(
    "Missing NEXT_PUBLIC_SITE_URL. Set it to your production URL (e.g. https://iproducelms.netlify.app).",
  );
}

/** Absolute auth redirect URL for server-side invites / emails. */
export function getServerAuthRedirectUrl(path: string, request?: Request) {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${getAppOrigin(request)}${normalized}`;
}
