import type { Metadata } from "next";
import { FavoritesPageContent } from "@/components/learner/favorites/FavoritesPageContent";

export const metadata: Metadata = {
  title: "Saved Courses | iProduce",
  description: "View your saved and wishlisted courses",
};

export default function FavoritesPage() {
  return (
    <div className="flex flex-col gap-6 p-4 lg:p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-primary lg:text-3xl">
          Saved Courses
        </h1>
        <p className="text-sm text-on-surface-variant lg:text-base">
          Courses you&apos;ve saved to your wishlist.
        </p>
      </div>
      <FavoritesPageContent />
    </div>
  );
}
