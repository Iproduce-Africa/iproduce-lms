"use client";

import Link from "next/link";
import { TrashIcon } from "@/components/icons/learner";
import { CourseImage } from "@/components/learner/CourseImage";
import { LearnerCard } from "@/components/learner/LearnerCard";
import {
  formatCoursePrice,
  parseCoursePrice,
} from "@/lib/learner/library-data";
import { useLearnerLibrary } from "@/lib/learner/learner-library-context";
import { cn } from "@/lib/cn";

export function CartPageContent() {
  const { cartItems, removeFromCart } = useLearnerLibrary();

  const subtotal = cartItems.reduce(
    (total, item) => total + parseCoursePrice(item.price),
    0,
  );

  if (cartItems.length === 0) {
    return (
      <LearnerCard className="flex flex-col items-center gap-4 px-6 py-12 text-center">
        <p className="text-lg font-semibold text-on-surface">Your cart is empty</p>
        <p className="max-w-sm text-sm text-on-surface-variant">
          Browse the catalog and add courses you want to purchase.
        </p>
        <Link
          href="/learner/courses"
          className="inline-flex min-h-12 items-center justify-center rounded-lg bg-primary px-5 text-base font-semibold text-on-primary transition-colors hover:bg-primary-container"
        >
          Browse Courses
        </Link>
      </LearnerCard>
    );
  }

  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-8">
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        {cartItems.map((item) => (
          <LearnerCard key={item.id} className="overflow-hidden">
            <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
              <Link
                href={`/learner/courses/${item.id}`}
                className="block shrink-0 overflow-hidden rounded-xl sm:w-40"
              >
                <CourseImage src={item.image} alt={item.title} className="h-32 sm:h-24" />
              </Link>
              <div className="min-w-0 flex-1">
                {item.category && (
                  <p className="text-[10px] font-bold tracking-wide text-secondary uppercase">
                    {item.category}
                  </p>
                )}
                <Link
                  href={`/learner/courses/${item.id}`}
                  className="mt-1 block font-semibold text-on-surface hover:text-primary"
                >
                  {item.title}
                </Link>
                {item.duration && (
                  <p className="mt-1 text-xs text-on-surface-variant">{item.duration}</p>
                )}
                <p className="mt-3 text-lg font-bold text-secondary">{item.price}</p>
              </div>
              <button
                type="button"
                onClick={() => removeFromCart(item.id)}
                className="flex size-10 shrink-0 items-center justify-center self-start rounded-lg text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-error sm:self-center"
                aria-label={`Remove ${item.title} from cart`}
              >
                <TrashIcon className="size-5" />
              </button>
            </div>
          </LearnerCard>
        ))}
      </div>

      <LearnerCard className={cn("w-full shrink-0 p-5 lg:sticky lg:top-28 lg:w-80")}>
        <h2 className="text-lg font-semibold text-primary">Order Summary</h2>
        <div className="mt-4 flex items-center justify-between text-sm text-on-surface-variant">
          <span>{cartItems.length} course{cartItems.length === 1 ? "" : "s"}</span>
          <span className="font-semibold text-on-surface">
            {formatCoursePrice(subtotal)}
          </span>
        </div>
        <Link
          href="/learner/checkout"
          className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 text-base font-semibold text-on-primary transition-colors hover:bg-primary-container"
        >
          Proceed to Checkout
        </Link>
        <Link
          href="/learner/courses"
          className="mt-3 block text-center text-sm font-medium text-primary hover:text-primary-container"
        >
          Continue Shopping
        </Link>
      </LearnerCard>
    </div>
  );
}
