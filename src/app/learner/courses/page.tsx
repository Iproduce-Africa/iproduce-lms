import type { Metadata } from "next";
import { CatalogHome } from "@/components/learner/catalog/CatalogHome";

export const metadata: Metadata = {
  title: "Course Catalog | iProduce",
  description: "Browse and discover courses on iProduce",
};

export default function CourseCatalogPage() {
  return <CatalogHome />;
}
