"use client";

import { LessonFileUpload } from "@/components/admin/course-builder/LessonFileUpload";

interface PdfLessonUploadProps {
  fileName: string;
  fileSizeLabel: string;
  onChange: (file: File | null) => void;
}

export function PdfLessonUpload({
  fileName,
  fileSizeLabel,
  onChange,
}: PdfLessonUploadProps) {
  return (
    <LessonFileUpload
      fileName={fileName}
      fileSizeLabel={fileSizeLabel}
      accept="application/pdf,.pdf"
      emptyLabel="Click to upload PDF"
      emptyHint="PDF up to 25MB"
      replaceLabel="Replace PDF"
      variant="file"
      onChange={onChange}
    />
  );
}
