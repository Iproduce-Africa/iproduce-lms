import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { safeNextPath } from "@/lib/auth/redirect";
import { getRoleHomePath } from "@/lib/auth/types";

/**
 * Post-login landing: honors a same-origin `next` query, otherwise sends
 * staff to `/admin/dashboard`, creators to `/creator/dashboard`, and
 * learners to `/learner/dashboard`.
 */
export default async function AuthContinuePage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const { next } = await searchParams;
  const safeNext = safeNextPath(next);
  if (safeNext) {
    redirect(safeNext);
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  redirect(getRoleHomePath(profile?.role ?? "learner"));
}
