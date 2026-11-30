"use client";

import { useId, useRef, type ChangeEvent } from "react";
import { FileIcon, ImageLessonIcon, UploadFileIcon } from "@/components/icons/admin";
import { cn } from "@/lib/cn";

interface LessonFileUploadProps {
  fileName: string;
  fileSizeLabel: string;
  accept: string;
  emptyLabel: string;
  emptyHint: string;
  replaceLabel: string;
  variant?: "file" | "image";
  onChange: (file: File | null) => void;
}

export function LessonFileUpload({
  fileName,
  fileSizeLabel,
  accept,
  emptyLabel,
  emptyHint,
  replaceLabel,
  variant = "file",
  onChange,
}: LessonFileUploadProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const hasFile = fileName.length > 0;
  const PreviewIcon = variant === "image" ? ImageLessonIcon : FileIcon;

  return (
    <div className="flex flex-col gap-2">
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={accept}
        className="sr-only"
        onChange={(event: ChangeEvent<HTMLInputElement>) => {
          onChange(event.target.files?.[0] ?? null);
        }}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className={cn(
          "flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-outline-variant/70 bg-input-fill px-4 py-6 text-center transition-colors hover:border-secondary hover:bg-surface-container-low",
          hasFile && "min-h-[7.5rem]",
        )}
      >
        {hasFile ? (
          <div className="flex flex-col items-center gap-2">
            <span className="flex size-11 items-center justify-center rounded-xl bg-tertiary-fixed/40 text-tertiary">
              <PreviewIcon className="size-5" />
            </span>
            <span className="max-w-full truncate text-sm font-medium text-on-surface">
              {fileName}
            </span>
            <span className="text-xs text-on-surface-variant">{fileSizeLabel}</span>
            <span className="text-xs font-medium text-primary">{replaceLabel}</span>
          </div>
        ) : (
          <>
            <span className="mb-3 flex size-11 items-center justify-center rounded-xl bg-surface-container-lowest text-primary shadow-sm">
              <UploadFileIcon className="size-5" />
            </span>
            <span className="text-sm font-medium text-on-surface-variant">
              {emptyLabel}
            </span>
            <span className="mt-1 text-xs text-on-surface-variant">{emptyHint}</span>
          </>
        )}
      </button>
      {hasFile ? (
        <button
          type="button"
          onClick={() => {
            onChange(null);
            if (inputRef.current) inputRef.current.value = "";
          }}
          className="self-start text-xs font-medium text-error hover:text-error/80"
        >
          Remove file
        </button>
      ) : null}
    </div>
  );
}
