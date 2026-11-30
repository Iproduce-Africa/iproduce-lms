import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  InviteRole,
  InviteUserFailure,
  InviteUserInput,
  InviteUserResult,
} from "@/lib/admin/invite";
import { createServiceRoleClient } from "@/lib/supabase/admin";
import type { Database, UserRole } from "@/lib/supabase/database.types";

type StaffClient = SupabaseClient<Database>;

export async function getCallerRole(
  supabase: StaffClient,
): Promise<UserRole | null> {
  const { data, error } = await supabase.rpc("current_user_role");
  if (error || !data) return null;
  return data;
}

/**
 * Invites a user via Supabase Auth Admin API, then sets profile fields/role.
 * Call only after verifying the requestor is staff (and superadmin for staff roles).
 */
export async function inviteUserAsAdmin(
  input: InviteUserInput,
  options: { redirectTo: string; callerRole: UserRole },
): Promise<InviteUserResult | InviteUserFailure> {
  if (
    (input.role === "admin" || input.role === "superadmin") &&
    options.callerRole !== "superadmin"
  ) {
    return {
      ok: false,
      error: "Only super admins can invite administrators.",
      email: input.email,
    };
  }

  if (input.role === "superadmin" && options.callerRole !== "superadmin") {
    return {
      ok: false,
      error: "Only super admins can invite other super admins.",
      email: input.email,
    };
  }

  let admin;
  try {
    admin = createServiceRoleClient();
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "Server is missing SUPABASE_SERVICE_ROLE_KEY.",
      email: input.email,
    };
  }

  const { data: existingProfile } = await admin
    .from("profiles")
    .select("id, role, email")
    .eq("email", input.email)
    .maybeSingle();

  if (existingProfile) {
    return promoteOrUpdateExistingUser(admin, existingProfile, input);
  }

  const { data: invited, error: inviteError } =
    await admin.auth.admin.inviteUserByEmail(input.email, {
      data: {
        full_name: input.fullName,
        department: input.department ?? "",
      },
      redirectTo: options.redirectTo,
    });

  if (inviteError) {
    const lower = inviteError.message.toLowerCase();
    if (
      lower.includes("already") ||
      lower.includes("registered") ||
      lower.includes("exists")
    ) {
      const { data: profileByEmail } = await admin
        .from("profiles")
        .select("id, role, email")
        .ilike("email", input.email)
        .maybeSingle();

      if (profileByEmail) {
        return promoteOrUpdateExistingUser(admin, profileByEmail, input);
      }
    }

    return {
      ok: false,
      error: inviteError.message,
      email: input.email,
    };
  }

  const userId = invited.user?.id;
  if (!userId) {
    return {
      ok: false,
      error: "Invite succeeded but no user id was returned.",
      email: input.email,
    };
  }

  // Profile trigger creates learner; service role can update role (auth.uid() is null).
  const profileUpdate: {
    full_name: string;
    role: InviteRole;
    department?: string;
    admin_permissions: InviteUserInput["permissions"];
  } = {
    full_name: input.fullName,
    role: input.role,
    admin_permissions: input.permissions ?? [],
  };
  if (input.department) {
    profileUpdate.department = input.department;
  }

  const { error: profileError } = await admin
    .from("profiles")
    .update(profileUpdate)
    .eq("id", userId);

  if (profileError) {
    return {
      ok: false,
      error: `User invited but profile update failed: ${profileError.message}`,
      email: input.email,
    };
  }

  return {
    ok: true,
    action: "invited",
    userId,
    email: input.email,
    role: input.role,
  };
}

async function promoteOrUpdateExistingUser(
  admin: ReturnType<typeof createServiceRoleClient>,
  existing: { id: string; role: UserRole; email: string },
  input: InviteUserInput,
): Promise<InviteUserResult | InviteUserFailure> {
  if (existing.role === input.role) {
    const { error } = await admin
      .from("profiles")
      .update({
        full_name: input.fullName,
        admin_permissions: input.permissions ?? [],
        ...(input.department ? { department: input.department } : {}),
      })
      .eq("id", existing.id);

    if (error) {
      return { ok: false, error: error.message, email: input.email };
    }

    return {
      ok: true,
      action: "updated",
      userId: existing.id,
      email: input.email,
      role: input.role,
    };
  }

  if (input.role === "learner" && existing.role !== "learner") {
    return {
      ok: false,
      error:
        "This email already belongs to a staff account. Change their role in Settings → Role Management.",
      email: input.email,
    };
  }

  const { error } = await admin
    .from("profiles")
    .update({
      full_name: input.fullName,
      role: input.role,
      admin_permissions: input.permissions ?? [],
      ...(input.department ? { department: input.department } : {}),
    })
    .eq("id", existing.id);

  if (error) {
    return { ok: false, error: error.message, email: input.email };
  }

  return {
    ok: true,
    action: "promoted",
    userId: existing.id,
    email: input.email,
    role: input.role,
  };
}
