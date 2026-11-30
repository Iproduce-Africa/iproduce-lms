"use client";

import { useEffect, useState } from "react";
import { CatalogDesktop } from "@/components/learner/catalog/CatalogDesktop";
import { CatalogMobile } from "@/components/learner/catalog/CatalogMobile";

/**
 * Renders only one catalog layout so above-the-fold course images aren't
 * mounted twice (hidden desktop + mobile trees), which triggers Next.js LCP
 * warnings for thumbnails without a clear eager load winner.
 */
export function CatalogHome() {
  const [isDesktop, setIsDesktop] = useState<boolean | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const sync = () => setIsDesktop(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  // SSR + first paint: prefer mobile markup (smaller LCP image). Desktop
  // swaps in after hydration when the viewport matches.
  if (isDesktop === null || !isDesktop) {
    return <CatalogMobile />;
  }

  return <CatalogDesktop />;
}
