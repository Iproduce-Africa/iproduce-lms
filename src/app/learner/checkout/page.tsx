import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ChevronLeftIcon } from "@/components/icons/learner";
import { CheckoutPageContent } from "@/components/learner/checkout/CheckoutPageContent";

export const metadata: Metadata = {
  title: "Checkout | iProduce",
  description: "Complete your course purchase",
};

export default function CheckoutPage() {
  return (
    <div className="flex flex-col">
      <div className="border-b border-card-border px-4 py-3 lg:px-6">
        <Link
          href="/learner/cart"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-on-surface-variant transition-colors hover:text-primary"
        >
          <ChevronLeftIcon className="size-4" />
          Back to Cart
        </Link>
      </div>

      <div className="flex flex-col gap-6 p-4 lg:p-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold text-primary lg:text-3xl">
            Checkout
          </h1>
          <p className="text-sm text-on-surface-variant lg:text-base">
            Review your order and complete your purchase.
          </p>
        </div>
        <Suspense fallback={null}>
          <CheckoutPageContent />
        </Suspense>
      </div>
    </div>
  );
}
