"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { XIcon } from "@/components/icons/learner";
import { Button } from "@/components/ui/Button";

export function ImportCsvModal({
  open,
  onClose,
  onSuccess,
}: {
  open: boolean;
  onClose: () => void;
  onSuccess: (message: string) => void;
}) {
  if (!open) return null;

  return <ImportCsvModalContent onClose={onClose} onSuccess={onSuccess} />;
}

function ImportCsvModalContent({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess: (message: string) => void;
}) {
  const [csv, setCsv] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !pending) onClose();
    };

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [onClose, pending]);

  async function handleFile(file: File | null) {
    if (!file) return;
    const text = await file.text();
    setCsv(text);
  }

  async function handleSubmit() {
    setPending(true);
    setError(null);

    try {
      const response = await fetch("/api/admin/invite/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ csv, forceRole: "learner" }),
      });

      const payload = (await response.json().catch(() => null)) as {
        error?: string;
        succeeded?: number;
        failed?: number;
        results?: { email: string; ok: boolean; error?: string }[];
      } | null;

      if (!response.ok) {
        setError(payload?.error ?? "Import failed.");
        setPending(false);
        return;
      }

      const failedDetails =
        payload?.results
          ?.filter((row) => !row.ok)
          .slice(0, 3)
          .map((row) => `${row.email}: ${row.error ?? "failed"}`)
          .join("; ") ?? "";

      const message = `Imported ${payload?.succeeded ?? 0} learner${
        (payload?.succeeded ?? 0) === 1 ? "" : "s"
      }${
        payload?.failed
          ? `, ${payload.failed} failed${failedDetails ? ` (${failedDetails})` : ""}`
          : ""
      }.`;

      onSuccess(message);
      onClose();
    } catch {
      setError("Network error. Try again.");
      setPending(false);
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close dialog"
        onClick={() => {
          if (!pending) onClose();
        }}
        className="absolute inset-0 cursor-default bg-inverse-surface/40 backdrop-blur-[2px]"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="import-csv-title"
        className="relative flex max-h-[85vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-surface-container-lowest shadow-modal"
      >
        <div className="flex items-start justify-between gap-4 border-b border-card-border p-5 sm:px-6">
          <div className="flex flex-col gap-1">
            <h2
              id="import-csv-title"
              className="text-lg font-bold text-on-surface sm:text-xl"
            >
              Import learners (CSV)
            </h2>
            <p className="text-sm text-on-surface-variant">
              Columns: email, name (or full_name), optional department. Each row
              receives a learner invite.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={pending}
            className="flex size-9 shrink-0 items-center justify-center rounded-lg text-outline hover:bg-surface-container-low"
            aria-label="Close"
          >
            <XIcon className="size-5" />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-5 sm:p-6">
          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-on-surface-variant">
              Upload file
            </span>
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={(event) => handleFile(event.target.files?.[0] ?? null)}
              className="text-sm text-on-surface-variant file:mr-3 file:rounded-lg file:border-0 file:bg-secondary-container file:px-3 file:py-2 file:text-sm file:font-semibold file:text-on-secondary-container"
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-on-surface-variant">
              Or paste CSV
            </span>
            <textarea
              value={csv}
              onChange={(event) => setCsv(event.target.value)}
              rows={8}
              placeholder={"email,name,department\nlearner@example.com,Jane Doe,Engineering"}
              className="min-h-[10rem] w-full resize-y rounded-xl border border-card-border bg-input-fill px-4 py-3 text-sm text-on-surface placeholder:text-outline focus:border-secondary focus:outline-none"
            />
          </label>

          {error ? (
            <p role="alert" className="text-sm text-error">
              {error}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-2 border-t border-card-border p-5 sm:flex-row sm:justify-end sm:px-6">
          <Button
            variant="outline"
            className="w-full sm:w-auto"
            onClick={onClose}
            disabled={pending}
          >
            Cancel
          </Button>
          <Button
            className="w-full sm:w-auto"
            onClick={handleSubmit}
            disabled={pending || !csv.trim()}
          >
            {pending ? "Importing…" : "Import & invite"}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
