import type { CourseCategorySlug } from "@/lib/learner/catalog-data";
import type { SocialLinks } from "@/lib/social-links";

export type CoursePricingType = "free" | "paid";

export interface CourseBuilderPaidPricing {
  price: string;
  discountEnabled: boolean;
  discountPrice: string;
  discountStartDate: string;
  discountStartTime: string;
  discountEndDate: string;
  discountEndTime: string;
}

export const emptyCourseBuilderPaidPricing: CourseBuilderPaidPricing = {
  price: "",
  discountEnabled: false,
  discountPrice: "",
  discountStartDate: "",
  discountStartTime: "",
  discountEndDate: "",
  discountEndTime: "",
};

export interface CourseBuilderBasicInfo {
  title: string;
  description: string;
  categorySlug: CourseCategorySlug | "";
  pricing: CoursePricingType;
  thumbnailFile: File | null;
  thumbnailPreview: string | null;
  /** Creator profile shown on the course page. Name falls back to the staff profile. */
  instructorName: string;
  instructorProfession: string;
  instructorSocials: SocialLinks;
  price: string;
  discountEnabled: boolean;
  discountPrice: string;
  discountStartDate: string;
  discountStartTime: string;
  discountEndDate: string;
  discountEndTime: string;
}

export const initialCourseBuilderBasicInfo: CourseBuilderBasicInfo = {
  title: "",
  description: "",
  categorySlug: "",
  pricing: "paid",
  thumbnailFile: null,
  thumbnailPreview: null,
  instructorName: "",
  instructorProfession: "",
  instructorSocials: {},
  price: "",
  discountEnabled: false,
  discountPrice: "",
  discountStartDate: "",
  discountStartTime: "",
  discountEndDate: "",
  discountEndTime: "",
};

export const courseBuilderSteps = [
  { id: 1, label: "Basic Information" },
  { id: 2, label: "Curriculum" },
  { id: 3, label: "Preview" },
  { id: 4, label: "Publish" },
] as const;

export type CourseBuilderStepId = (typeof courseBuilderSteps)[number]["id"];
