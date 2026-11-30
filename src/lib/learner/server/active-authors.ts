import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";

type VisibilityClient = Pick<SupabaseClient<Database>, "rpc">;

function isMissingCreatorRpc(error: { message: string; code?: string }) {
  return (
    error.code === "PGRST202" ||
    /inactive_course_owner_ids|course_owner_is_active|could not find the function/i.test(
      error.message,
    )
  );
}

/** True only when the moderation column exists and is set. */
export function isCourseAdminDisabled(row: {
  admin_disabled?: boolean | null;
}) {
  return row.admin_disabled === true;
}

/**
 * Drops courses whose author is currently suspended. Used when the query
 * client bypasses RLS (service role) so catalog/detail stay consistent
 * with learner-facing policies.
 *
 * If the creator-role RPCs are not installed yet, rows are returned as-is
 * so the public catalog still loads.
 */
export async function excludeSuspendedOwnerCourses<
  T extends { created_by: string | null },
>(client: VisibilityClient, rows: T[]): Promise<T[]> {
  const ownerIds = [
    ...new Set(
      rows
        .map((row) => row.created_by)
        .filter((id): id is string => Boolean(id)),
    ),
  ];
  if (ownerIds.length === 0) return rows;

  const { data, error } = await client.rpc("inactive_course_owner_ids", {
    owner_ids: ownerIds,
  });
  if (error) {
    if (isMissingCreatorRpc(error)) return rows;
    throw new Error(
      `Failed to check course authors: ${error.message}. ` +
        "Make sure supabase/migrations/20260819140100_creator_role.sql has been run.",
    );
  }

  const inactive = new Set(data ?? []);
  if (inactive.size === 0) return rows;
  return rows.filter(
    (row) => !row.created_by || !inactive.has(row.created_by),
  );
}

export async function isCourseOwnerActive(
  client: VisibilityClient,
  ownerId: string | null,
): Promise<boolean> {
  if (!ownerId) return true;
  const { data, error } = await client.rpc("course_owner_is_active", {
    owner_id: ownerId,
  });
  if (error) {
    if (isMissingCreatorRpc(error)) return true;
    throw new Error(
      `Failed to check course author: ${error.message}. ` +
        "Make sure supabase/migrations/20260819140100_creator_role.sql has been run.",
    );
  }
  return data !== false;
}

