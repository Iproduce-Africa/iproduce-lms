"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import {
  CartIcon,
  CircleCheckIcon,
  CreditCardIcon,
  ShieldCheckIcon,
} from "@/components/icons/learner";
import { CourseImage } from "@/components/learner/CourseImage";
import { LearnerCard } from "@/components/learner/LearnerCard";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  formatCoursePrice,
  parseCoursePrice,
  type CourseListingItem,
} from "@/lib/learner/library-data";
import { useLearnerLibrary } from "@/lib/learner/learner-library-context";

export function CheckoutPageContent() {
  const searchParams = useSearchParams();
  const { cartItems, checkout, getListing } = useLearnerLibrary();
  const [purchasedCount, setPurchasedCount] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const placed = purchasedCount > 0;

  const buyNowId = searchParams.get("course");
  const buyNowItem = buyNowId ? getListing(buyNowId) : undefined;

  const items: CourseListingItem[] = useMemo(
    () => (buyNowItem ? [buyNowItem] : cartItems),
    [buyNowItem, cartItems],
  );

  const total = items.reduce(
    (sum, item) => sum + parseCoursePrice(item.price),
    0,
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting || items.length === 0) return;

    setSubmitting(true);
    setError(null);
    const ok = await checkout(items.map((item) => item.id));
    setSubmitting(false);

    if (!ok) {
      setError("We couldn't complete your purchase. Please try again.");
      return;
    }
    setPurchasedCount(items.length);
  };

  if (placed) {
    return (
      <LearnerCard className="mx-auto flex w-full max-w-xl flex-col items-center gap-4 px-6 py-12 text-center">
        <div className="flex size-16 items-center justify-center rounded-full bg-secondary-container">
          <CircleCheckIcon className="size-8 text-on-secondary-container" />
        </div>
        <h2 className="text-xl font-bold text-on-surface">
          Payment successful!
        </h2>
        <p className="max-w-sm text-sm text-on-surface-variant">
          You&apos;re enrolled in {purchasedCount}{" "}
          {purchasedCount === 1 ? "course" : "courses"}. A receipt has been
          sent to your email.
        </p>
        <div className="mt-2 flex w-full max-w-xs flex-col gap-2">
          <Link
            href="/learner/my-courses"
            className="inline-flex min-h-12 items-center justify-center rounded-lg bg-primary px-5 text-base font-semibold text-on-primary transition-colors hover:bg-primary-container"
          >
            Start Learning
          </Link>
          <Link
            href="/learner/courses"
            className="inline-flex min-h-12 items-center justify-center rounded-lg border border-primary px-5 text-base font-semibold text-primary transition-colors hover:bg-primary/4"
          >
            Browse More Courses
          </Link>
        </div>
      </LearnerCard>
    );
  }

  if (items.length === 0) {
    return (
      <LearnerCard className="flex flex-col items-center gap-4 px-6 py-12 text-center">
        <CartIcon className="size-10 text-outline-variant" />
        <p className="text-lg font-semibold text-on-surface">
          Nothing to check out
        </p>
        <p className="max-w-sm text-sm text-on-surface-variant">
          Your cart is empty. Add courses from the catalog to purchase them
          here.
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
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-8"
    >
      <LearnerCard className="min-w-0 flex-1 p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-primary">Payment Details</h2>
        <p className="mt-1 text-sm text-on-surface-variant">
          All transactions are secure and encrypted.
        </p>
        <div className="mt-5 flex flex-col gap-4">
          <Input
            label="Cardholder Name"
            name="cardholder"
            placeholder="Alex Rivera"
            autoComplete="cc-name"
            required
          />
          <Input
            label="Card Number"
            name="card-number"
            placeholder="1234 5678 9012 3456"
            autoComplete="cc-number"
            inputMode="numeric"
            leadingIcon={<CreditCardIcon className="size-5" />}
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Expiry Date"
              name="expiry"
              placeholder="MM/YY"
              autoComplete="cc-exp"
              inputMode="numeric"
              required
            />
            <Input
              label="CVC"
              name="cvc"
              placeholder="123"
              autoComplete="cc-csc"
              inputMode="numeric"
              required
            />
          </div>
          <Input
            label="Billing Email"
            name="email"
            type="email"
            placeholder="alex.rivera@iproduce.com"
            autoComplete="email"
            required
          />
        </div>
        <p className="mt-5 flex items-center gap-2 text-xs text-on-surface-variant">
          <ShieldCheckIcon className="size-4 shrink-0 text-secondary" />
          Secured with 256-bit SSL encryption. We never store your card
          details.
        </p>
      </LearnerCard>

      <LearnerCard className="w-full shrink-0 p-5 lg:sticky lg:top-28 lg:w-96">
        <h2 className="text-lg font-semibold text-primary">Order Summary</h2>
        <div className="mt-4 flex flex-col gap-4">
          {items.map((item) => (
            <div key={item.id} className="flex items-center gap-3">
              <CourseImage
                src={item.image}
                alt={item.title}
                className="h-14 w-20 shrink-0 rounded-lg"
                sizes="80px"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-on-surface">
                  {item.title}
                </p>
                {item.category && (
                  <p className="text-[10px] font-bold tracking-wide text-secondary uppercase">
                    {item.category}
                  </p>
                )}
              </div>
              <span className="shrink-0 text-sm font-bold text-secondary">
                {item.price}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-5 flex flex-col gap-2 border-t border-card-border pt-4 text-sm">
          <div className="flex items-center justify-between text-on-surface-variant">
            <span>Subtotal</span>
            <span>{formatCoursePrice(total)}</span>
          </div>
          <div className="flex items-center justify-between text-on-surface-variant">
            <span>Taxes & Fees</span>
            <span>{formatCoursePrice(0)}</span>
          </div>
          <div className="flex items-center justify-between text-base font-bold text-on-surface">
            <span>Total</span>
            <span>{formatCoursePrice(total)}</span>
          </div>
        </div>
        {error && (
          <p className="mt-4 rounded-lg bg-error-container px-3 py-2 text-sm text-on-error-container">
            {error}
          </p>
        )}
        <Button type="submit" fullWidth className="mt-6" disabled={submitting}>
          {submitting ? "Processing..." : `Pay ${formatCoursePrice(total)}`}
        </Button>
        <p className="mt-3 text-center text-xs text-on-surface-variant">
          30-Day Money-Back Guarantee
        </p>
      </LearnerCard>
    </form>
  );
}
