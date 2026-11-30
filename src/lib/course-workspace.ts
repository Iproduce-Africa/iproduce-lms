export type CourseWorkspace = "admin" | "creator";

export function getCourseWorkspacePath(workspace: CourseWorkspace) {
  return workspace === "creator" ? "/creator/courses" : "/admin/courses";
}

export function getCourseSharePath(courseId: string) {
  return `/courses/${courseId}`;
}
