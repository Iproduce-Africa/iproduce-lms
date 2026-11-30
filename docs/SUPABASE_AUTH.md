# Supabase auth setup

This project uses **Supabase Auth** (email/password + Google) with cookie-based sessions via `@supabase/ssr`.

---

## 1. Environment variables

Copy `.env.example` → `.env.local` and fill:

| Variable | Required | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | `anon` / public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only | Required for admin invite APIs (`/api/admin/invite`). Never expose to the browser. |
| `NEXT_PUBLIC_SITE_URL` | Prod required | Canonical app URL. Production: `https://iproducelms.netlify.app`. Used for invite/auth/Google redirects. See [PRODUCTION.md](./PRODUCTION.md). |
| `NEXT_PUBLIC_CLOUDFLARE_TURNSTILE_SITE_KEY` | Prod recommended | Public site key for the Turnstile widget on login/signup/forgot-password |

The Turnstile **secret key** goes in **Supabase → Authentication → Attack Protection** (see below), not in `.env.local` — Supabase verifies the tokens, not this app.

Google Client ID/Secret go in **Supabase → Authentication → Providers → Google**, not in `.env.local`.

### Cloudflare Turnstile (robot check)

Login, signup, and forgot-password forms render a [Cloudflare Turnstile](https://developers.cloudflare.com/turnstile/) widget when the site key is set, and pass the token to Supabase Auth as `captchaToken`. **Enforcement happens inside Supabase Auth** — with CAPTCHA protection enabled there, the auth server rejects any sign-in/sign-up/reset request without a valid token, so bots can't bypass the widget by calling the auth API directly.

1. In [Cloudflare Dashboard → Turnstile](https://dash.cloudflare.com/), create a widget (Managed / non-interactive recommended).
2. Add the **site key** to `.env.local` (and Netlify/production env) as `NEXT_PUBLIC_CLOUDFLARE_TURNSTILE_SITE_KEY`.
3. In **Supabase Dashboard → Authentication → Attack Protection**, enable **CAPTCHA protection**, choose **Turnstile**, and paste the **secret key**.
4. Restart the Next.js dev server after changing env vars.

⚠️ Keep the two sides in sync: if Supabase CAPTCHA is enabled but the site key is missing from the app env, all email auth fails (no token is sent). If the site key is set but Supabase CAPTCHA is disabled, the widget shows but nothing enforces it.

For always-pass local testing, Cloudflare's dummy keys are:

- Site: `1x00000000000000000000AA`
- Secret: `1x0000000000000000000000000000000AA`

---

## 2. Run the profiles migration

1. Open Supabase Dashboard → **SQL** → New query  
2. Paste and run: [`supabase/migrations/20260326120000_profiles.sql`](../supabase/migrations/20260326120000_profiles.sql)

This creates:

- `public.profiles` (`id`, `email`, `full_name`, `role`, …)
- RLS so users read/update their own row (cannot change their own `role`)
- Trigger: new `auth.users` row → profile with `role = learner`

### Promote an admin or superadmin

After signing up (or creating a user in Auth):

```sql
-- Regular admin (staff access)
update public.profiles
set role = 'admin'
where email = 'you@example.com';

-- Superadmin (highest privilege)
update public.profiles
set role = 'superadmin'
where email = 'you@example.com';
```

Role hierarchy: `learner` < `admin` < `superadmin`. Both `admin` and `superadmin` can open the admin app; use `RequireAuth role="superadmin"` for superadmin-only screens later.
---

## 3. Auth URL settings (Supabase)

**Authentication → URL configuration**

Use the production host (full checklist in [PRODUCTION.md](./PRODUCTION.md)):

- **Site URL**: `https://iproducelms.netlify.app`
- **Redirect URLs**:
  - `https://iproducelms.netlify.app/**`
  - `https://iproducelms.netlify.app/auth/callback`
  - `http://localhost:3000/**`
  - `http://localhost:3000/auth/callback`

Also set **`NEXT_PUBLIC_SITE_URL=https://iproducelms.netlify.app`** in Netlify env vars, then redeploy. Invite emails, password-reset links, signup confirmation, and OAuth callbacks use this for `redirectTo` / `emailRedirectTo`. Do not use deploy-preview URLs (`{id}--iproducelms.netlify.app`) for testing Google login.

**Authentication → Providers**

- Email enabled
- Google enabled (with Client ID + Secret from Google Cloud)

### Use your own reset-password page (not Supabase’s UI)

The app already owns the UI:

1. `/auth/forgot-password` — request the email  
2. Email link → Supabase verifies the token (brief `*.supabase.co` hop is normal)  
3. Redirect → `/auth/callback?next=/auth/reset-password`  
4. `/auth/reset-password` — your page where they set a new password  

The app sends:

`redirectTo = {NEXT_PUBLIC_SITE_URL}/auth/callback?next=/auth/reset-password`

For that to work in the Supabase dashboard:

1. **URL configuration → Redirect URLs** include your app origins (wildcards above are enough).  
2. **Site URL** is your Netlify URL (not localhost) for production.  
3. **Authentication → Email Templates → Reset password** must use the default confirmation link variable:

```html
<a href="{{ .ConfirmationURL }}">Reset password</a>
```

Do **not** hardcode a Supabase dashboard URL or `{{ .SiteURL }}` alone — that skips your `/auth/reset-password` page.

4. Set `NEXT_PUBLIC_SITE_URL` in Netlify and redeploy, then request a **new** reset email (old emails keep the old redirect).

### Invited admins / learners set a password on first login

Invites have **no password** — Supabase sends a one-time link, not a temporary
password. The app sends:

`redirectTo = {NEXT_PUBLIC_SITE_URL}/auth/callback?next=/auth/reset-password?type=invite`

When the invitee opens the link, `/auth/callback` exchanges the token (creating
a session) and forwards them to `/auth/reset-password?type=invite`, where they
**set their own password** before landing on their dashboard. They then log in
normally with email + that password.

Supabase only validates the `redirectTo` (the `/auth/callback` URL), so no extra
Redirect URL entry is needed for `/auth/reset-password` — the wildcards above
already cover the callback. For the invite email itself:

**Authentication → Email Templates → Invite user** must use the default link:

```html
<a href="{{ .ConfirmationURL }}">Accept the invite</a>
```

As with the reset template, do **not** hardcode a URL or use `{{ .SiteURL }}`
alone — that would skip the callback and the set-password step. Send a **new**
invite after changing this (old invite emails keep the old redirect).

---

## 4. What the app implements

| Flow | Path / action |
| --- | --- |
| Login | `/auth/login` → `signInWithPassword` (+ `captchaToken`) |
| Signup | `/auth/signup` → `signUp` (+ `captchaToken`, + profile trigger) |
| Turnstile | Widget on login/signup/forgot-password → token passed as `captchaToken` → verified by Supabase Auth (Attack Protection) |
| Google | Social button → `signInWithOAuth` → `/auth/callback` |
| Forgot password | `/auth/forgot-password` → `resetPasswordForEmail` (+ `captchaToken`) |
| Reset password | email link → `/auth/callback?next=/auth/reset-password` → `updateUser` |
| Logout | `signOut` + redirect to login |
| Invite admin / learner | Admin UI → `POST /api/admin/invite` → Auth Admin `inviteUserByEmail` + profile role |
| Accept invite (first login) | invite link → `/auth/callback?next=/auth/reset-password?type=invite` → set password → dashboard |
| Session refresh | `src/proxy.ts` (Next.js 16 Proxy; skipped for anonymous requests) |
| Route guards | Server: `requireUser()` in `/admin` + `/learner` layouts. Client: `RequireAuth` |

---

## 5. Key files

| File | Role |
| --- | --- |
| `src/lib/supabase/client.ts` | Browser Supabase client |
| `src/lib/supabase/server.ts` | Server Components / Route Handlers |
| `src/lib/supabase/proxy.ts` | Session cookie refresh |
| `src/proxy.ts` | Next.js Proxy entry |
| `src/app/auth/callback/route.ts` | OAuth / magic-link code exchange |
| `src/lib/auth/auth-context.tsx` | App auth API for UI |
| `src/lib/auth/guards-server.ts` | Server-side route gate (`requireUser`) |
| `src/lib/auth/redirect.ts` | Auth redirect URL seam (swap for deep links in the Expo app) |

### Expo portability notes

- `src/lib/auth/` (context, profile mapping, types) has no Next.js imports; the mobile app can reuse it.
- Platform seams to swap on mobile: `src/lib/supabase/client.ts` (use plain `supabase-js` + SecureStore), `src/lib/auth/redirect.ts` (deep links), and the Google flow in `signInWithGoogle` (expo-web-browser or `signInWithIdToken`).

---

## 6. Local smoke test

1. `npm run dev`
2. Sign up a learner → land on `/learner/dashboard`
3. Promote that user (or another) to `admin` in SQL → log in → `/admin/dashboard`
4. Try Google sign-in
5. Try forgot → reset password from email link
