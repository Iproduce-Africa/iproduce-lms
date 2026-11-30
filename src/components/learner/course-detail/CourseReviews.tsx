"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { StarIcon } from "@/components/icons/learner";
import { LearnerCard } from "@/components/learner/LearnerCard";
import { Button } from "@/components/ui/Button";
import { submitReviewAction } from "@/app/learner/actions";
import type { CourseReviewsData } from "@/lib/learner/server/reviews-server";
import { cn } from "@/lib/cn";

interface CourseReviewsProps {
  courseId: string;
  data: CourseReviewsData;
}

function StarPicker({
  value,
  onChange,
}: {
  value: number;
  onChange: (rating: number) => void;
}) {
  return (
    <div className="flex gap-1" role="radiogroup" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          role="radio"
          aria-checked={value === star}
          aria-label={`${star} ${star === 1 ? "star" : "stars"}`}
          onClick={() => onChange(star)}
          className="p-0.5 transition-transform hover:scale-110"
        >
          <StarIcon
            className={cn(
              "size-6",
              star <= value ? "text-tertiary-container" : "text-outline-variant",
            )}
          />
        </button>
      ))}
    </div>
  );
}

export function CourseReviews({ courseId, data }: CourseReviewsProps) {
  const router = useRouter();
  const [formOpen, setFormOpen] = useState(false);
  const [rating, setRating] = useState(data.myReview?.rating ?? 0);
  const [comment, setComment] = useState(data.myReview?.comment ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (rating === 0) {
      setError("Pick a star rating first.");
      return;
    }
    setSubmitting(true);
    setError(null);
    const result = await submitReviewAction(courseId, rating, comment);
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }
    setFormOpen(false);
    router.refresh();
  };

  return (
    <LearnerCard className="p-5 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-primary">Learner Reviews</h2>
        {data.canReview && !formOpen && (
          <Button
            variant="secondary"
            onClick={() => setFormOpen(true)}
            className="min-h-10 px-4 text-sm"
          >
            {data.myReview ? "Edit Your Review" : "Write a Review"}
          </Button>
        )}
      </div>

      {formOpen && (
        <div className="mb-5 flex flex-col gap-4 rounded-xl border border-card-border p-4">
          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium text-on-surface-variant">
              Your rating
            </span>
            <StarPicker value={rating} onChange={setRating} />
          </div>
          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-on-surface-variant">
              Your review (optional)
            </span>
            <textarea
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              rows={3}
              placeholder="What did you think of this course?"
              className="w-full resize-none rounded-lg border border-card-border bg-surface-container-lowest px-3 py-2 text-sm leading-relaxed text-on-surface placeholder:text-outline focus:border-secondary focus:outline-none"
            />
          </label>
          {error && (
            <p className="rounded-lg bg-error-container px-3 py-2 text-sm text-on-error-container">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="min-h-10 px-4 text-sm font-semibold text-on-surface-variant hover:text-on-surface"
            >
              Cancel
            </button>
            <Button
              disabled={submitting}
              onClick={handleSubmit}
              className="min-h-10 px-5 text-sm"
            >
              {submitting ? "Submitting..." : "Submit Review"}
            </Button>
          </div>
        </div>
      )}

      {data.reviews.length === 0 ? (
        <p className="text-sm text-on-surface-variant">
          No reviews yet.{" "}
          {data.canReview
            ? "Be the first to share what you think."
            : "Enroll and complete lessons to leave the first review."}
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {data.reviews.map((review) => (
            <div
              key={review.id}
              className="flex gap-3 border-b border-card-border pb-4 last:border-b-0 last:pb-0"
            >
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-container text-sm font-bold text-on-primary-container">
                {review.authorInitials}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-on-surface">
                    {review.authorName}
                    {review.isMine && (
                      <span className="ml-2 rounded-full bg-secondary-container px-2 py-0.5 text-[10px] font-bold text-on-secondary-container uppercase">
                        You
                      </span>
                    )}
                  </p>
                  <span className="text-xs text-on-surface-variant">
                    {review.time}
                  </span>
                </div>
                <div className="mt-1 flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <StarIcon
                      key={star}
                      className={cn(
                        "size-3.5",
                        star <= review.rating
                          ? "text-tertiary-container"
                          : "text-outline-variant",
                      )}
                    />
                  ))}
                </div>
                {review.comment && (
                  <p className="mt-2 text-sm leading-relaxed text-on-surface-variant">
                    {review.comment}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </LearnerCard>
  );
}
