"use client";

import { createContext, useContext, type ReactNode } from "react";
import {
  getCourseWorkspacePath,
  type CourseWorkspace,
} from "@/lib/course-workspace";

interface CourseWorkspaceValue {
  workspace: CourseWorkspace;
  coursesPath: string;
}

const CourseWorkspaceContext = createContext<CourseWorkspaceValue>({
  workspace: "admin",
  coursesPath: getCourseWorkspacePath("admin"),
});

export function CourseWorkspaceProvider({
  workspace,
  children,
}: {
  workspace: CourseWorkspace;
  children: ReactNode;
}) {
  return (
    <CourseWorkspaceContext.Provider
      value={{
        workspace,
        coursesPath: getCourseWorkspacePath(workspace),
      }}
    >
      {children}
    </CourseWorkspaceContext.Provider>
  );
}

export function useCourseWorkspace() {
  return useContext(CourseWorkspaceContext);
}
