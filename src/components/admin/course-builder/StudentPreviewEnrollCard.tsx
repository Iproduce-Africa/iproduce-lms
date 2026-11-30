import { CheckIcon, PlayIcon } from "@/components/icons/learner";
import { LearnerCard } from "@/components/learner/LearnerCard";
import { Button } from "@/components/ui/Button";
import type { StudentPreviewCourse } from "@/lib/admin/course-builder-to-student-preview";

export function StudentPreviewEnrollCard({
  course,
}: {
  course: StudentPreviewCourse;
}) {
  return (
    <LearnerCard className="p-5 sm:p-6">
      <div className="mb-5 flex items-baseline gap-2">
        <span className="text-3xl font-bold text-secondary">{course.price}</span>
        {course.originalPrice && (
          <span className="text-sm text-on-surface-variant line-through">
            {course.originalPrice}
          </span>
        )}
      </div>

      <div className="flex flex-col gap-3">
        {course.free ? (
          <Button fullWidth className="gap-2" disabled>
            <PlayIcon className="size-5" />
            Enroll Now
          </Button>
        ) : (
          <>
            <Button fullWidth className="gap-2" disabled>
              Buy Now
            </Button>
            <Button variant="secondary" fullWidth className="gap-2 border-primary" disabled>
              Add to Cart
            </Button>
          </>
        )}
        <Button variant="secondary" fullWidth className="gap-2 border-primary" disabled>
          Save to Wishlist
        </Button>
      </div>

      <div className="mt-6 flex flex-col gap-3">
        <p className="text-sm font-semibold text-on-surface">What&apos;s included</p>
        <ul className="flex flex-col gap-2.5">
          {course.includes.map((item) => (
            <li
              key={item}
              className="flex items-start gap-2 text-sm text-on-surface-variant"
            >
              <CheckIcon className="mt-0.5 size-4 shrink-0 text-secondary" />
              {item}
            </li>
          ))}
        </ul>
      </div>

      {!course.free && (
        <p className="mt-6 text-center text-xs text-on-surface-variant">
          30-Day Money-Back Guarantee
        </p>
      )}
    </LearnerCard>
  );
}
