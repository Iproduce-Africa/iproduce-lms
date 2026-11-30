/**
 * Cloudflare Turnstile for login / signup / password-reset bot protection.
 *
 * Enforcement happens in Supabase Auth, not in this app: enable CAPTCHA
 * protection in Supabase Dashboard → Authentication → Attack Protection
 * (provider: Turnstile, paste the Turnstile secret key there). The forms
 * render the widget and pass the token as `captchaToken` on auth calls;
 * Supabase verifies it server-side, so bots can't skip the check by
 * calling the auth API directly.
 *
 * Tokens are single-use — widgets must reset after every submit attempt.
 * When the site key is unset the widget is hidden and auth calls send no
 * token, which works as long as CAPTCHA is also disabled in Supabase.
 */
export function getTurnstileSiteKey() {
  return process.env.NEXT_PUBLIC_CLOUDFLARE_TURNSTILE_SITE_KEY?.trim() || null;
}
