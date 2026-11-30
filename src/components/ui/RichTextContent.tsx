"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import {
  isEmptyRichTextHtml,
  normalizeRichTextHtml,
  richTextContentClassName,
} from "@/lib/rich-text-content";

interface RichTextContentProps {
  html: string;
  className?: string;
}

interface ZoomedImage {
  src: string;
  alt: string;
}

/** Reads the image a click or key press landed on, if any. */
function zoomTarget(target: EventTarget | null): ZoomedImage | null {
  if (!(target instanceof HTMLImageElement)) return null;
  return {
    // The optimizer's largest variant, falling back to whatever is rendered.
    src: target.dataset.zoomSrc || target.currentSrc || target.src,
    alt: target.alt,
  };
}

/**
 * Renders staff-authored TipTap HTML with the shared image/table/list styles.
 * Images open full size on click, since lesson diagrams are capped in height
 * to keep the reading flow intact.
 *
 * Lesson HTML is only as safe as its source: pass it through
 * `sanitizeRichTextHtml` on the server before rendering anything a learner
 * did not author themselves.
 */
export function RichTextContent({ html, className }: RichTextContentProps) {
  const [zoomed, setZoomed] = useState<ZoomedImage | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  if (isEmptyRichTextHtml(html)) return null;

  function openZoom(target: EventTarget | null) {
    const image = zoomTarget(target);
    if (!image) return false;
    openerRef.current = target as HTMLElement;
    setZoomed(image);
    return true;
  }

  function closeZoom() {
    const opener = openerRef.current;
    setZoomed(null);
    // After the overlay leaves the DOM, or the browser drops focus to <body>.
    requestAnimationFrame(() => opener?.focus());
  }

  function handleClick(event: MouseEvent<HTMLDivElement>) {
    openZoom(event.target);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Enter" && event.key !== " ") return;
    if (openZoom(event.target)) event.preventDefault();
  }

  return (
    <>
      <div
        className={cn(
          richTextContentClassName,
          "[&_img]:cursor-zoom-in",
          className,
        )}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        // Authored by staff in the course builder rich text editor, then passed
        // through normalizeRichTextHtml before it reaches the DOM.
        dangerouslySetInnerHTML={{ __html: normalizeRichTextHtml(html) }}
      />
      {zoomed && <ImageZoomOverlay image={zoomed} onClose={closeZoom} />}
    </>
  );
}

function ImageZoomOverlay({
  image,
  onClose,
}: {
  image: ZoomedImage;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={image.alt || "Expanded image"}
      className="fixed inset-0 z-[90] flex items-center justify-center bg-inverse-surface/80 p-4 backdrop-blur-[2px]"
    >
      <button
        type="button"
        aria-label="Close image"
        autoFocus
        onClick={onClose}
        className="absolute inset-0 cursor-zoom-out"
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- already an optimizer URL from normalizeRichTextHtml */}
      <img
        src={image.src}
        alt={image.alt}
        className="pointer-events-none relative max-h-[90vh] max-w-[95vw] rounded-xl object-contain shadow-modal"
      />
    </div>,
    document.body,
  );
}
