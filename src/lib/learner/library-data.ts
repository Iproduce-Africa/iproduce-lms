export interface CourseListingItem {
  id: string;
  title: string;
  image: string;
  price: string;
  originalPrice?: string;
  category?: string;
  duration?: string;
  free?: boolean;
}

export interface LearnerNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  href?: string;
}

export function parseCoursePrice(price: string): number {
  return Number.parseFloat(price.replace(/[^0-9.]/g, "")) || 0;
}

export function formatCoursePrice(amount: number): string {
  return `$${amount.toFixed(2)}`;
}
