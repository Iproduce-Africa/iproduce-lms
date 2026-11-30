import { PageLoader } from "@/components/ui/PageLoader";

/** Instant fallback while a learner page segment streams in. */
export default function LearnerLoading() {
  return <PageLoader className="min-h-[20rem]" label="Loading page" />;
}
