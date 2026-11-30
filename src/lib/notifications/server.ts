import { formatDistanceToNow } from "date-fns";
import type { AppNotification } from "@/lib/notifications/types";
import { createClient } from "@/lib/supabase/server";

/** Latest notifications for the signed-in user (empty when anonymous). */
export async function getUserNotifications(
  limit = 15,
): Promise<AppNotification[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return [];

  const { data } = await supabase
    .from("notifications")
    .select("id, title, message, href, read_at, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(limit);

  return (data ?? []).map((row) => ({
    id: row.id,
    title: row.title,
    message: row.message,
    href: row.href ?? undefined,
    time: formatDistanceToNow(new Date(row.created_at), { addSuffix: true }),
    read: row.read_at !== null,
  }));
}
