import type { Metadata } from "next";
import { Suspense } from "react";
import { StudentPreviewPageContent } from "@/components/admin/course-builder/StudentPreviewPageContent";

export const metadata: Metadata = {
  title: "Student Preview | iProduce Admin",
  description: "Preview how your course will look to learners",
};

export default function StudentPreviewPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[20rem] items-center justify-center text-sm text-on-surface-variant">
          Loading student preview...
        </div>
      }
    >
      <StudentPreviewPageContent />
    </Suspense>
  );
}
