import type { Metadata } from "next";
import { AssignmentsPageContent } from "@/components/learner/assignments/AssignmentsPageContent";
import { getLearnerAssignments } from "@/lib/learner/server/assignments-server";

export const metadata: Metadata = {
  title: "Quizzes | iProduce",
  description: "Track and complete your course quizzes",
};

export default async function AssignmentsPage() {
  const data = await getLearnerAssignments();

  return (
    <div className="flex flex-col gap-6 p-4 lg:p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-primary lg:text-3xl">
          Quizzes
        </h1>
        <p className="text-sm text-on-surface-variant lg:text-base">
          Knowledge checks from your enrolled courses — graded instantly.
        </p>
      </div>
      <AssignmentsPageContent data={data} />
    </div>
  );
}
