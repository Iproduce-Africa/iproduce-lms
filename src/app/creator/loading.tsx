import { PageLoader } from "@/components/ui/PageLoader";

/** Instant fallback while a creator page segment streams in. */
export default function CreatorLoading() {
  return <PageLoader className="min-h-[20rem]" label="Loading page" />;
}
