export type AssignmentStatus = "pending" | "graded";

export interface Assignment {
  id: string;
  courseId: string;
  lessonId: string;
  title: string;
  course: string;
  moduleTitle: string;
  questionCount: number;
  status: AssignmentStatus;
  /** Best score across attempts, e.g. "92%". */
  grade?: string;
  attempts: number;
}

export const assignmentFilters = ["All", "Pending", "Graded"] as const;

export type AssignmentFilter = (typeof assignmentFilters)[number];

export interface LearnerAssignmentsData {
  assignments: Assignment[];
  averageGrade: number | null;
}

export function matchesAssignmentFilter(
  assignment: Assignment,
  filter: AssignmentFilter,
): boolean {
  if (filter === "All") return true;
  return assignment.status === filter.toLowerCase();
}
