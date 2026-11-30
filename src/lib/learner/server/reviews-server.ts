import { formatDistanceToNow } from "date-fns";
import { createServiceRoleClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

function createReviewsClient() {
  try {
    return createServiceRoleClient();
  } catch {
    return null;
  }
}

export interface CourseReview {
  id: string;
  rating: number;
  comment: string;
  authorName: string;
  authorInitials: string;
  time: string;
  isMine: boolean;
}

export interface CourseReviewsData {
  reviews: CourseReview[];
  myReview: { rating: number; comment: string } | null;
  canReview: boolean;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "IP";
  return parts
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");
}

interface ReviewRow {
  id: string;
  user_id: string;
  rating: number;
  comment: string;
  created_at: string;
  profiles: { full_name: string; email: string } | null;
}

export async function getCourseReviews(
  courseId: string,
  enrolled: boolean,
): Promise<CourseReviewsData> {
  const userClient = await createClient();
  const {
    data: { user },
  } = await userClient.auth.getUser();

  const reviewsClient = createReviewsClient() ?? userClient;
  const { data } = await reviewsClient
    .from("reviews")
    .select("id, user_id, rating, comment, created_at, profiles(full_name, email)")
    .eq("course_id", courseId)
    .order("created_at", { ascending: false })
    .limit(10);

  const rows = (data ?? []) as unknown as ReviewRow[];

  const reviews = rows.map((row) => {
    const name =
      row.profiles?.full_name.trim() ||
      row.profiles?.email.split("@")[0] ||
      "Learner";
    return {
      id: row.id,
      rating: row.rating,
      comment: row.comment,
      authorName: name,
      authorInitials: getInitials(name),
      time: formatDistanceToNow(new Date(row.created_at), { addSuffix: true }),
      isMine: row.user_id === user?.id,
    };
  });

  const mine = rows.find((row) => row.user_id === user?.id);

  return {
    reviews,
    myReview: mine ? { rating: mine.rating, comment: mine.comment } : null,
    canReview: enrolled,
  };
}
