import type { Metadata } from "next";
import { CreatorLearnersPageContent } from "@/components/creator/CreatorLearnersPageContent";
import { getCreatorLearners } from "@/lib/creator/learners-server";

export const metadata: Metadata = {
  title: "Learners | iProduce Creator",
};

export default async function CreatorLearnersPage() {
  const learners = await getCreatorLearners();
  return <CreatorLearnersPageContent learners={learners} />;
}
