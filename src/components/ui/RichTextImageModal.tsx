"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  lessonImageAccept,
  lessonImageHint,
  uploadLessonImage,
} from "@/lib/uploads/lesson-images";

interface RichTextImageModalProps {
  onClose: () => void;
  onInsert: (image: { src: string; alt: string }) => void;
}

type ImageTab = "url" | "upload";

function isHttpUrl(value: string) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Mounted only while open, so each visit starts from a clean form and no
 * effect has to reset state.
 */
export function RichTextImageModal({
  onClose,
  onInsert,
}: RichTextImageModalProps) {
  const titleId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [tab, setTab] = useState<ImageTab>("url");
  const [url, setUrl] = useState("https://");
  const [alt, setAlt] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !uploading) onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [uploading, onClose]);

  // Send focus back to the toolbar button the dialog was opened from.
  useEffect(() => {
    const opener = document.activeElement;
    return () => {
      if (opener instanceof HTMLElement) opener.focus();
    };
  }, []);

  if (typeof document === "undefined") return null;

  function handleUrlSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = url.trim();
    if (!isHttpUrl(trimmed)) {
      setError("Enter a valid image URL starting with http:// or https://");
      return;
    }
    onInsert({ src: trimmed, alt: alt.trim() });
    onClose();
  }

  async function handleFileChange(file: File | null) {
    if (!file) return;

    setError(null);
    setUploading(true);
    const result = await uploadLessonImage(file);
    setUploading(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    onInsert({ src: result.url, alt: alt.trim() });
    onClose();
  }

  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close dialog"
        disabled={uploading}
        onClick={() => {
          if (!uploading) onClose();
        }}
        className="absolute inset-0 cursor-default bg-inverse-surface/40 backdrop-blur-[2px]"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(event) => event.stopPropagation()}
        className="relative w-full max-w-md overflow-hidden rounded-2xl bg-surface-container-lowest shadow-modal"
      >
        <div className="border-b border-card-border px-5 py-4">
          <h2 id={titleId} className="text-lg font-semibold text-on-surface">
            Insert image
          </h2>
          <p className="mt-1 text-sm text-on-surface-variant">
            Paste an image URL or upload a file from your device.
          </p>
        </div>

        <div className="flex gap-1 border-b border-card-border px-3 pt-3">
          {(
            [
              { id: "url", label: "Image URL" },
              { id: "upload", label: "Upload" },
            ] as const
          ).map((option) => (
            <button
              key={option.id}
              type="button"
              disabled={uploading}
              onClick={() => {
                setTab(option.id);
                setError(null);
              }}
              className={
                tab === option.id
                  ? "rounded-t-lg bg-surface-container-low px-3 py-2 text-sm font-semibold text-primary"
                  : "rounded-t-lg px-3 py-2 text-sm font-medium text-on-surface-variant hover:text-on-surface"
              }
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-4 p-5">
          {tab === "url" ? (
            <form className="flex flex-col gap-4" onSubmit={handleUrlSubmit}>
              <Input
                label="Image URL"
                type="url"
                name="imageUrl"
                value={url}
                onChange={(event) => setUrl(event.target.value)}
                placeholder="https://example.com/image.jpg"
                autoFocus
                required
              />
              <AltTextField value={alt} onChange={setAlt} />
              {error && (
                <p className="text-sm text-error" role="alert">
                  {error}
                </p>
              )}
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={onClose}>
                  Cancel
                </Button>
                <Button type="submit">Insert</Button>
              </div>
            </form>
          ) : (
            <div className="flex flex-col gap-4">
              <AltTextField value={alt} onChange={setAlt} disabled={uploading} />
              <input
                ref={fileInputRef}
                type="file"
                accept={lessonImageAccept}
                className="sr-only"
                onChange={(event) => {
                  void handleFileChange(event.target.files?.[0] ?? null);
                  event.target.value = "";
                }}
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                className="flex min-h-28 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-outline-variant bg-surface-container-low/60 px-4 py-6 text-center transition-colors hover:border-primary hover:bg-surface-container-low disabled:opacity-60"
              >
                <span className="text-sm font-semibold text-on-surface">
                  {uploading ? "Uploading…" : "Choose an image"}
                </span>
                <span className="text-xs text-on-surface-variant">
                  {lessonImageHint}
                </span>
              </button>
              {error && (
                <p className="text-sm text-error" role="alert">
                  {error}
                </p>
              )}
              <div className="flex justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  disabled={uploading}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

function AltTextField({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1">
      <Input
        label="Alt text"
        name="imageAlt"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Describe the image for screen readers"
        disabled={disabled}
      />
      <p className="text-xs text-on-surface-variant">
        Leave blank if the image is decorative.
      </p>
    </div>
  );
}
