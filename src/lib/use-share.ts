"use client";

import { useEffect, useRef, useState } from "react";

export interface SharePayload {
  title: string;
  text?: string;
  /** Absolute URL; defaults to the current page. */
  url?: string;
}

/**
 * Sharing with sensible fallbacks: the native share sheet where available
 * (mobile, some desktop browsers), otherwise copy the link to the clipboard.
 * `copied` flips true for a moment after a clipboard fallback so the UI can
 * confirm ("Link copied").
 */
export function useShare() {
  const [copied, setCopied] = useState(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
    },
    [],
  );

  async function share({ title, text, url }: SharePayload): Promise<void> {
    const shareUrl = url ?? window.location.href;

    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text, url: shareUrl });
        return;
      } catch (error) {
        // Dismissing the native sheet is not a failure — stop there.
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        // Anything else (e.g. permission denied): fall through to clipboard.
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      if (resetTimer.current) clearTimeout(resetTimer.current);
      resetTimer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked (unlikely) — final fallback: a prompt the user
      // can copy from manually.
      window.prompt("Copy this link:", shareUrl);
    }
  }

  return { share, copied };
}
