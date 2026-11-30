import type { Metadata } from "next";
import { CartPageContent } from "@/components/learner/cart/CartPageContent";

export const metadata: Metadata = {
  title: "Cart | iProduce",
  description: "Review courses in your cart",
};

export default function CartPage() {
  return (
    <div className="flex flex-col gap-6 p-4 lg:p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-primary lg:text-3xl">Cart</h1>
        <p className="text-sm text-on-surface-variant lg:text-base">
          Review your selected courses before checkout.
        </p>
      </div>
      <CartPageContent />
    </div>
  );
}
