import { NextResponse } from "next/server";
import {
  adminPermissionIds,
  type AdminPermissionId,
} from "@/lib/admin/permissions";
import {
  deleteUserAccount,
  setUserFlagged,
  setUserSuspended,
  updateUserPermissions,
} from "@/lib/admin/user-actions-server";
import { createClient } from "@/lib/supabase/server";

type RouteContext = {
  params: Promise<{ id: string }>;
};

function isPermissionId(value: unknown): value is AdminPermissionId {
  return (
    typeof value === "string" &&
    (adminPermissionIds as readonly string[]).includes(value)
  );
}

export async function PATCH(request: Request, context: RouteContext) {
  const { id: targetId } = await context.params;
  if (!targetId) {
    return NextResponse.json({ error: "User id is required." }, { status: 400 });
  }

  const supabase = await createClient();
  const body = await request.json().catch(() => null);

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  if ("permissions" in body) {
    if (!Array.isArray(body.permissions) || !body.permissions.every(isPermissionId)) {
      return NextResponse.json(
        { error: "permissions must be an array of permission ids." },
        { status: 400 },
      );
    }

    const result = await updateUserPermissions({
      supabase,
      targetId,
      permissions: body.permissions,
    });

    if (!result.ok) {
      const status = result.error.includes("Only super") ? 403 : 400;
      return NextResponse.json({ error: result.error }, { status });
    }

    return NextResponse.json({ ok: true, action: "permissions" });
  }

  if ("suspended" in body) {
    if (typeof body.suspended !== "boolean") {
      return NextResponse.json(
        { error: "suspended must be a boolean." },
        { status: 400 },
      );
    }

    const result = await setUserSuspended({
      supabase,
      targetId,
      suspended: body.suspended,
    });

    if (!result.ok) {
      const status = result.error.includes("Only super") ? 403 : 400;
      return NextResponse.json({ error: result.error }, { status });
    }

    return NextResponse.json({
      ok: true,
      action: body.suspended ? "suspended" : "unsuspended",
    });
  }

  if ("flagged" in body) {
    if (typeof body.flagged !== "boolean") {
      return NextResponse.json(
        { error: "flagged must be a boolean." },
        { status: 400 },
      );
    }

    const result = await setUserFlagged({
      supabase,
      targetId,
      flagged: body.flagged,
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({
      ok: true,
      action: body.flagged ? "flagged" : "unflagged",
    });
  }

  return NextResponse.json(
    { error: "Provide permissions, suspended, or flagged to update." },
    { status: 400 },
  );
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id: targetId } = await context.params;
  if (!targetId) {
    return NextResponse.json({ error: "User id is required." }, { status: 400 });
  }

  const supabase = await createClient();
  const result = await deleteUserAccount({ supabase, targetId });

  if (!result.ok) {
    const status = result.error.includes("Only super") ? 403 : 400;
    return NextResponse.json({ error: result.error }, { status });
  }

  return NextResponse.json({ ok: true });
}
