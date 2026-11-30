import type { SupabaseClient } from "@supabase/supabase-js";
import {
  normalizeAdminPermissions,
  type AdminPermissionId,
} from "@/lib/admin/permissions";
import { createServiceRoleClient } from "@/lib/supabase/admin";
import type { Database, UserRole } from "@/lib/supabase/database.types";

type StaffClient = SupabaseClient<Database>;

export async function getCallerContext(supabase: StaffClient): Promise<{
  userId: string;
  role: UserRole;
} | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: isStaff } = await supabase.rpc("is_staff");
  if (!isStaff) return null;

  const { data: role } = await supabase.rpc("current_user_role");
  if (!role) return null;

  return { userId: user.id, role };
}

async function loadTargetProfile(targetId: string) {
  const admin = createServiceRoleClient();
  const { data, error } = await admin
    .from("profiles")
    .select("id, email, full_name, role, suspended, flagged, admin_permissions")
    .eq("id", targetId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function updateUserPermissions(options: {
  supabase: StaffClient;
  targetId: string;
  permissions: AdminPermissionId[];
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const caller = await getCallerContext(options.supabase);
  if (!caller) {
    return { ok: false, error: "Admin access required." };
  }
  if (caller.role !== "superadmin") {
    return { ok: false, error: "Only super admins can edit permissions." };
  }
  if (caller.userId === options.targetId) {
    return { ok: false, error: "You cannot edit your own permissions here." };
  }

  const target = await loadTargetProfile(options.targetId);
  if (!target) {
    return { ok: false, error: "User not found." };
  }
  if (target.role !== "admin" && target.role !== "superadmin") {
    return { ok: false, error: "Permissions can only be set for administrators." };
  }

  const normalized = normalizeAdminPermissions(options.permissions, target.role);
  const { error } = await options.supabase.rpc("admin_set_user_permissions", {
    target_id: options.targetId,
    new_permissions: normalized,
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  return { ok: true };
}

export async function setUserSuspended(options: {
  supabase: StaffClient;
  targetId: string;
  suspended: boolean;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const caller = await getCallerContext(options.supabase);
  if (!caller) {
    return { ok: false, error: "Admin access required." };
  }
  if (caller.userId === options.targetId) {
    return { ok: false, error: "You cannot suspend your own account." };
  }

  const target = await loadTargetProfile(options.targetId);
  if (!target) {
    return { ok: false, error: "User not found." };
  }

  if (
    (target.role === "admin" || target.role === "superadmin") &&
    caller.role !== "superadmin"
  ) {
    return {
      ok: false,
      error: "Only super admins can suspend administrators.",
    };
  }

  const { error } = await options.supabase.rpc("admin_set_user_suspended", {
    target_id: options.targetId,
    is_suspended: options.suspended,
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  try {
    const admin = createServiceRoleClient();
    const { error: banError } = await admin.auth.admin.updateUserById(
      options.targetId,
      {
        ban_duration: options.suspended ? "876000h" : "none",
      },
    );
    if (banError) {
      // Roll profile flag back if Auth ban fails.
      await options.supabase.rpc("admin_set_user_suspended", {
        target_id: options.targetId,
        is_suspended: !options.suspended,
      });
      return { ok: false, error: banError.message };
    }
  } catch (error) {
    await options.supabase.rpc("admin_set_user_suspended", {
      target_id: options.targetId,
      is_suspended: !options.suspended,
    });
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "Could not update auth ban status.",
    };
  }

  return { ok: true };
}

export async function setUserFlagged(options: {
  supabase: StaffClient;
  targetId: string;
  flagged: boolean;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const caller = await getCallerContext(options.supabase);
  if (!caller) {
    return { ok: false, error: "Admin access required." };
  }
  if (caller.userId === options.targetId) {
    return { ok: false, error: "You cannot flag your own account." };
  }

  const { error } = await options.supabase.rpc("admin_set_user_flagged", {
    target_id: options.targetId,
    is_flagged: options.flagged,
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  return { ok: true };
}

export async function deleteUserAccount(options: {
  supabase: StaffClient;
  targetId: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const caller = await getCallerContext(options.supabase);
  if (!caller) {
    return { ok: false, error: "Admin access required." };
  }
  if (caller.userId === options.targetId) {
    return { ok: false, error: "You cannot delete your own account." };
  }

  const target = await loadTargetProfile(options.targetId);
  if (!target) {
    return { ok: false, error: "User not found." };
  }

  if (
    (target.role === "admin" || target.role === "superadmin") &&
    caller.role !== "superadmin"
  ) {
    return {
      ok: false,
      error: "Only super admins can delete administrators.",
    };
  }

  if (target.role === "superadmin") {
    const admin = createServiceRoleClient();
    const { count, error: countError } = await admin
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("role", "superadmin")
      .eq("suspended", false)
      .neq("id", options.targetId);

    if (countError) {
      return { ok: false, error: countError.message };
    }
    if ((count ?? 0) < 1) {
      return {
        ok: false,
        error: "Cannot delete the last active super admin.",
      };
    }
  }

  try {
    const admin = createServiceRoleClient();
    const { error } = await admin.auth.admin.deleteUser(options.targetId);
    if (error) {
      return { ok: false, error: error.message };
    }
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error ? error.message : "Could not delete user.",
    };
  }

  return { ok: true };
}
