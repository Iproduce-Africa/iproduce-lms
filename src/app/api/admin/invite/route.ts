import { NextResponse } from "next/server";
import {
  getCallerRole,
  inviteUserAsAdmin,
} from "@/lib/admin/invite-server";
import { validateInviteInput, type InviteRole } from "@/lib/admin/invite";
import { getServerAuthRedirectUrl } from "@/lib/auth/app-origin";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const { data: isStaff } = await supabase.rpc("is_staff");
  if (!isStaff) {
    return NextResponse.json(
      { error: "Admin access required." },
      { status: 403 },
    );
  }

  const callerRole = await getCallerRole(supabase);
  if (!callerRole) {
    return NextResponse.json(
      { error: "Could not determine your role." },
      { status: 403 },
    );
  }

  const body = await request.json().catch(() => null);
  const validated = validateInviteInput({
    email: typeof body?.email === "string" ? body.email : "",
    fullName: typeof body?.fullName === "string" ? body.fullName : "",
    role: body?.role as InviteRole | undefined,
    department:
      typeof body?.department === "string" ? body.department : undefined,
    permissions: Array.isArray(body?.permissions)
      ? body.permissions
      : undefined,
  });

  if (typeof validated === "string") {
    return NextResponse.json({ error: validated }, { status: 400 });
  }

  const result = await inviteUserAsAdmin(validated, {
    callerRole,
    redirectTo: getServerAuthRedirectUrl(
      // Invitees have no password yet — send them to set one on first login
      // rather than a login form they can never complete.
      `/auth/callback?next=${encodeURIComponent("/auth/reset-password?type=invite")}`,
      request,
    ),
  });

  if (!result.ok) {
    const status = result.error.includes("Only super admins") ? 403 : 400;
    return NextResponse.json({ error: result.error }, { status });
  }

  return NextResponse.json(result);
}
