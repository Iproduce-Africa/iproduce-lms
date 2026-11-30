/**
 * Shared motion tokens for web (CSS) today and Reanimated on Expo later.
 * Keep durations/easing aligned when porting interactive cards to native.
 */
export const motion = {
  duration: {
    fast: 150,
    normal: 300,
    slow: 500,
  },
  easing: {
    standard: "cubic-bezier(0.4, 0, 0.2, 1)",
    emphasized: "cubic-bezier(0.2, 0, 0, 1)",
  },
} as const;

/** Lift + shadow on hover (web). Replace with Reanimated on Expo. */
export const cardInteractiveClass = "card-interactive";

/** Image zoom inside a `group` hover target (web). */
export const cardMediaZoomClass = "card-media-zoom";
