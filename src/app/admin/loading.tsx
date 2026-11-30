import { PageLoader } from "@/components/ui/PageLoader";

/** Instant fallback while an admin page segment streams in. */
export default function AdminLoading() {
  return <PageLoader className="min-h-[20rem]" label="Loading page" />;
}
