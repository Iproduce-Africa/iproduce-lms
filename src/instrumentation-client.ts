import posthog from "posthog-js";

const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;

if (key) {
  try {
    posthog.init(key, {
      api_host:
        process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://us.i.posthog.com",
      defaults: "2026-05-30",
      opt_out_capturing_by_default: true,
      capture_pageview: false,
      capture_pageleave: true,
      autocapture: true,
      disable_session_recording: true,
      mask_all_text: true,
      mask_all_element_attributes: true,
      person_profiles: "identified_only",
      // No PostHog cookie/local-storage identity exists before explicit consent.
      persistence: "memory",
    });
  } catch {
    // Analytics must never prevent the application from booting.
  }
}

export function onRouterTransitionStart(url: string) {
  if (posthog.__loaded && posthog.has_opted_in_capturing()) {
    posthog.capture("$pageview", { $current_url: url });
  }
}
