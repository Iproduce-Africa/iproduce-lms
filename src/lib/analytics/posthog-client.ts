"use client";

import posthog from "posthog-js";

export type ProductAnalyticsEvent =
  | "auth_login_completed"
  | "auth_signup_completed"
  | "course_viewed"
  | "course_added_to_cart"
  | "course_enrolled"
  | "checkout_started"
  | "purchase_completed"
  | "lesson_completed"
  | "course_completed"
  | "creator_verification_submitted"
  | "creator_verification_decided"
  | "course_created"
  | "course_published";

type SafeProperties = Record<
  string,
  string | number | boolean | null | string[]
>;

export function captureProductEvent(
  event: ProductAnalyticsEvent,
  properties: SafeProperties = {},
) {
  if (
    typeof window === "undefined" ||
    !posthog.__loaded ||
    !posthog.has_opted_in_capturing()
  ) {
    return;
  }
  posthog.capture(event, properties);
}

export function capturePageView(url = window.location.href) {
  if (!posthog.__loaded || !posthog.has_opted_in_capturing()) return;
  posthog.capture("$pageview", { $current_url: url });
}

export { posthog };
