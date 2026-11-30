"use client";

import { useId, useRef, type ChangeEvent } from "react";
import { CloudUploadIcon, UploadFileIcon } from "@/components/icons/admin";
import { cn } from "@/lib/cn";

interface CourseThumbnailUploadProps {
  previewUrl: string | null;
  onChange: (file: File | null, previewUrl: string | null) => void;
  variant?: "desktop" | "mobile";
}

export function CourseThumbnailUpload({
  previewUrl,
  onChange,
  variant = "desktop",
}: CourseThumbnailUploadProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const isMobile = variant === "mobile";

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    if (!file) {
      onChange(null, null);
      return;
    }

    const nextPreview = URL.createObjectURL(file);
    onChange(file, nextPreview);
  }

  return (
    <div className="flex flex-col gap-3">
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="sr-only"
        onChange={handleFileChange}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className={cn(
          "group relative flex w-full flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-outline-variant/70 bg-input-fill text-center transition-colors hover:border-secondary hover:bg-surface-container-low",
          isMobile ? "min-h-[10.5rem] px-4 py-6" : "min-h-[11.5rem] px-4 py-8",
        )}
      >
        {previewUrl ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt="Course thumbnail preview"
              className="absolute inset-0 size-full object-cover"
            />
            <span className="relative rounded-full bg-surface-container-lowest/90 px-3 py-1 text-xs font-medium text-on-surface shadow-sm">
              Change thumbnail
            </span>
          </>
        ) : (
          <>
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-[0.35]"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(135deg, #c2c9bb 0 1px, transparent 1px 14px)",
              }}
            />
            {isMobile ? (
              <CloudUploadIcon className="relative mb-3 size-8 text-outline" />
            ) : (
              <span className="relative mb-3 flex size-11 items-center justify-center rounded-xl bg-surface-container-lowest text-primary shadow-sm">
                <UploadFileIcon className="size-5" />
              </span>
            )}
            <span className="relative text-sm font-medium text-on-surface-variant">
              {isMobile ? "Tap to upload thumbnail" : "Click to upload thumbnail"}
            </span>
            <span
              className={cn(
                "relative mt-1 text-on-surface-variant",
                isMobile ? "text-xs italic" : "text-xs",
              )}
            >
              {isMobile
                ? "PNG, JPG up to 5MB (16:9 ratio)"
                : "Recommended size: 1280 x 720px"}
            </span>
          </>
        )}
      </button>
    </div>
  );
}
