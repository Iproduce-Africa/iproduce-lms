import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createServiceRoleClient } from "@/lib/supabase/admin";
import { getAppOrigin } from "@/lib/auth/app-origin";
import { safeNextPath } from "@/lib/auth/redirect";
import { parseSignupRole } from "@/lib/auth/signup-role";
import { getRoleHomePath } from "@/lib/auth/types";

function resolveOrigin(request: Request) {
  try {
    return getAppOrigin(request);
  } catch {
    return new URL(request.url).origin;
  }
}

/**
 * Google hands us its own `raw_user_meta_data`, so the signup trigger always
 * lands an OAuth user as `learner`. The `?as=creator` marker on the callback
 * URL is what promotes them.
 *
 * This runs with the service-role key: the RPC is not granted to
 * `authenticated`, so a learner cannot call it to promote themselves. Without
 * the key configured the user simply stays a learner and a superadmin can
 * change the role by hand.
 */
async function promoteToCreator(userId: string) {
  try {
    const admin = createServiceRoleClient();
    const { error } = await admin.rpc("apply_intended_signup_role", {
      target_id: userId,
      desired: "creator",
    });
    if (error) {
      console.error("Failed to apply creator signup role:", error.message);
    }
  } catch (error) {
    console.error(
      "Skipped creator signup role (service role key unavailable):",
      error instanceof Error ? error.message : error,
    );
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const origin = resolveOrigin(request);
  const code = searchParams.get("code");
  const nextParam = safeNextPath(searchParams.get("next"));
  const intendedRole = parseSignupRole(searchParams.get("as"));

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      const user = data.user ?? data.session?.user;

      if (intendedRole === "creator" && user) {
        await promoteToCreator(user.id);
      }

      if (nextParam) {
        return NextResponse.redirect(`${origin}${nextParam}`);
      }

      if (user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .maybeSingle();

        if (profile) {
          return NextResponse.redirect(
            `${origin}${getRoleHomePath(profile.role)}`,
          );
        }
      }

      return NextResponse.redirect(`${origin}/learner/dashboard`);
    }
  }

  return NextResponse.redirect(
    `${origin}/auth/login?error=${encodeURIComponent("Could not complete sign-in. Please try again.")}`,
  );
}
