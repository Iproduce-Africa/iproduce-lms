import { NextResponse } from "next/server";
import {
  getCallerRole,
  inviteUserAsAdmin,
} from "@/lib/admin/invite-server";
import { parseInviteCsv, type InviteRole } from "@/lib/admin/invite";
import { getServerAuthRedirectUrl } from "@/lib/auth/app-origin";
import { createClient } from "@/lib/supabase/server";

const MAX_BULK_ROWS = 100;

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
  const csvText = typeof body?.csv === "string" ? body.csv : "";
  const forceRole =
    body?.forceRole === "learner" ||
    body?.forceRole === "admin" ||
    body?.forceRole === "superadmin"
      ? (body.forceRole as InviteRole)
      : null;

  const { rows, errors: parseErrors } = parseInviteCsv(csvText);

  if (rows.length === 0) {
    return NextResponse.json(
      {
        error: parseErrors[0] ?? "No valid rows found in CSV.",
        parseErrors,
      },
      { status: 400 },
    );
  }

  if (rows.length > MAX_BULK_ROWS) {
    return NextResponse.json(
      {
        error: `CSV has too many rows (max ${MAX_BULK_ROWS}).`,
      },
      { status: 400 },
    );
  }

  const redirectTo = getServerAuthRedirectUrl(
    // Invitees have no password yet — send them to set one on first login
    // rather than a login form they can never complete.
    `/auth/callback?next=${encodeURIComponent("/auth/reset-password?type=invite")}`,
    request,
  );
  const results: {
    email: string;
    ok: boolean;
    action?: string;
    error?: string;
  }[] = [];

  for (const row of rows) {
    const input = forceRole ? { ...row, role: forceRole } : row;

    if (
      (input.role === "admin" || input.role === "superadmin") &&
      callerRole !== "superadmin"
    ) {
      results.push({
        email: input.email,
        ok: false,
        error: "Only super admins can invite administrators.",
      });
      continue;
    }

    const result = await inviteUserAsAdmin(input, {
      callerRole,
      redirectTo,
    });

    if (result.ok) {
      results.push({
        email: result.email,
        ok: true,
        action: result.action,
      });
    } else {
      results.push({
        email: result.email ?? input.email,
        ok: false,
        error: result.error,
      });
    }
  }

  const succeeded = results.filter((row) => row.ok).length;
  const failed = results.length - succeeded;

  return NextResponse.json({
    succeeded,
    failed,
    parseErrors,
    results,
  });
}
