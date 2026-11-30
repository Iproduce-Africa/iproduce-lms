import type { Metadata } from "next";
import { PublicCatalogNavbar } from "@/components/catalog/PublicCatalogNavbar";
import { CatalogHome } from "@/components/learner/catalog/CatalogHome";
import { LearnerLibraryProvider } from "@/lib/learner/learner-library-context";
import { getLearnerLibrarySnapshot } from "@/lib/learner/server/library-server";

export const metadata: Metadata = {
  title: "Course Catalog | iProduce",
  description: "Browse and discover courses on iProduce",
};

export default async function Home() {
  const library = await getLearnerLibrarySnapshot();

  return (
    <LearnerLibraryProvider initial={library}>
      <div className="flex min-h-screen flex-col bg-background">
        <PublicCatalogNavbar />
        <main className="mx-auto w-full max-w-7xl flex-1">
          <CatalogHome />
        </main>
      </div>
    </LearnerLibraryProvider>
  );
}
