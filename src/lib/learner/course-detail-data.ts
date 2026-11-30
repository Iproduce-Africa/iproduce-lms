export interface CourseModule {
  id: string;
  number: string;
  title: string;
  locked?: boolean;
}

import type { SocialLinks } from "@/lib/social-links";

export interface CourseInstructor {
  name: string;
  title: string;
  bio: string;
  initials: string;
  /** Creator-provided profile links; icons render only for set platforms. */
  socials: SocialLinks;
}

export interface CourseDetail {
  id: string;
  title: string;
  badge?: string;
  image: string;
  rating: number;
  reviews: string;
  learners: string;
  totalContent: string;
  description: string[];
  moduleCount: number;
  lessonCount: number;
  modules: CourseModule[];
  price: string;
  originalPrice?: string;
  free?: boolean;
  includes: string[];
  instructor: CourseInstructor;
}
