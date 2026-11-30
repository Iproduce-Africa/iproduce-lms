import {
  courseRowToAdminCourse,
  type AdminCourse,
} from "@/lib/admin/courses-data";
import type { Category } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";

async function getCategoriesById(): Promise<Map<string, Category>> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("categories").select("*");

  if (error) {
    throw new Error(`Failed to load categories: ${error.message}`);
  }

  return new Map((data ?? []).map((category) => [category.id, category]));
}

/** All courses for the admin catalog, newest changes first. */
export async function getAdminCourses(): Promise<AdminCourse[]> {
  const supabase = await createClient();

  const [coursesRes, categoriesById] = await Promise.all([
    supabase
      .from("courses")
      .select("*")
      .order("updated_at", { ascending: false }),
    getCategoriesById(),
  ]);

  if (coursesRes.error) {
    throw new Error(
      `Failed to load courses: ${coursesRes.error.message}. ` +
        "Make sure the content migration (supabase/migrations/20260712090000_content.sql) has been run.",
    );
  }

  return (coursesRes.data ?? []).map((row) =>
    courseRowToAdminCourse(row, categoriesById),
  );
}

/** Courses owned by the signed-in creator. */
export async function getCreatorCourses(): Promise<AdminCourse[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const [coursesRes, categoriesById] = await Promise.all([
    supabase
      .from("courses")
      .select("*")
      .eq("created_by", user.id)
      .order("updated_at", { ascending: false }),
    getCategoriesById(),
  ]);

  if (coursesRes.error) {
    throw new Error(
      `Failed to load courses: ${coursesRes.error.message}. ` +
        "Make sure the creator-role migration has been run.",
    );
  }

  return (coursesRes.data ?? []).map((row) =>
    courseRowToAdminCourse(row, categoriesById),
  );
}

/** Single course by id; returns null when missing or the id is malformed. */
export async function getAdminCourseById(
  id: string,
): Promise<AdminCourse | null> {
  const supabase = await createClient();

  const [courseRes, categoriesById] = await Promise.all([
    supabase.from("courses").select("*").eq("id", id).maybeSingle(),
    getCategoriesById(),
  ]);

  // An invalid UUID surfaces as a query error; treat it as not found.
  if (courseRes.error || !courseRes.data) {
    return null;
  }

  return courseRowToAdminCourse(courseRes.data, categoriesById);
}
