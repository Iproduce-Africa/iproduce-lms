# Production setup (iProduce)

Canonical production host:

**https://iproducelms.netlify.app**

Do not use deploy-preview URLs (`https://{id}--iproducelms.netlify.app`) for Google login, invite emails, or password reset. Those hosts are temporary Netlify previews and break OAuth unless every preview origin is allow-listed.

---

## 1. Netlify environment variables

In **Netlify → Site configuration → Environment variables**, set these for the **Production** context (and ideally all contexts so previews still OAuth into production):

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://iproducelms.netlify.app` |
| `NEXT_PUBLIC_SUPABASE_URL` | your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role (server only) |
| `RESEND_API_KEY` | Resend API key for creator verification emails |
| `RESEND_FROM_EMAIL` | Verified sender, e.g. `iProduce <notifications@your-domain.com>` |
| `NEXT_PUBLIC_POSTHOG_KEY` | PostHog project token |
| `NEXT_PUBLIC_POSTHOG_HOST` | `https://us.i.posthog.com` |
| `POSTHOG_PERSONAL_API_KEY` | Server-only key with Query Read permission |
| `POSTHOG_PROJECT_ID` | PostHog project ID |
| `POSTHOG_API_HOST` | `https://us.posthog.com` |
| `NEXT_PUBLIC_CLOUDFLARE_TURNSTILE_SITE_KEY` | Turnstile site key |
| `CLOUDINARY_*` / `GEMINI_API_KEY` | as used locally |

`NEXT_PUBLIC_SITE_URL` is the important one for Google login. After changing it, **trigger a new production deploy** (Next inlines `NEXT_PUBLIC_*` at build time).

Local `.env.local` should keep:

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

---

## 2. Supabase → Authentication → URL configuration

| Setting | Value |
| --- | --- |
| **Site URL** | `https://iproducelms.netlify.app` |
| **Redirect URLs** | see list below |

Redirect URLs (one per line):

```
https://iproducelms.netlify.app/**
https://iproducelms.netlify.app/auth/callback
http://localhost:3000/**
http://localhost:3000/auth/callback
```

Optional (only if you truly need Google on deploy previews):

```
https://*--iproducelms.netlify.app/**
```

With `NEXT_PUBLIC_SITE_URL` set to production, previews already send OAuth back to production, so the optional preview wildcard is usually unnecessary.

---

## 3. Google Cloud Console (OAuth client used by Supabase)

In the Google Cloud OAuth client that Supabase uses:

**Authorized JavaScript origins**

- `https://<your-project-ref>.supabase.co` (from Supabase → Project Settings → API → Project URL)
- `https://iproducelms.netlify.app`
- `http://localhost:3000` (local)

**Authorized redirect URIs**

- `https://<your-project-ref>.supabase.co/auth/v1/callback`

Google redirects to **Supabase**, not directly to Netlify. Supabase then redirects to your app’s `/auth/callback`.

Also paste the same Client ID / Secret into **Supabase → Authentication → Providers → Google**.

---

## 4. Smoke test on production

1. Open **https://iproducelms.netlify.app/auth/login** (not a `*--iproducelms.netlify.app` preview).
2. Google sign-in → should land on `/admin/dashboard` or `/learner/dashboard`.
3. Email login, forgot-password, and invite links should also use `https://iproducelms.netlify.app/...`.

If Google returns you to login with an error, the callback failed — almost always Site URL / Redirect URLs / `NEXT_PUBLIC_SITE_URL` mismatch. Re-check sections 1–2 and redeploy.
