"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { XIcon } from "@/components/icons/learner";
import { Button } from "@/components/ui/Button";
import { settingsInputClassName } from "@/components/admin/settings/settings-ui";
import { cn } from "@/lib/cn";

export function EmailLearnersModal({
  open,
  recipients,
  onClose,
  onStatus,
}: {
  open: boolean;
  recipients: { name: string; email: string }[];
  onClose: () => void;
  onStatus: (message: string) => void;
}) {
  if (!open) return null;

  return (
    <EmailLearnersModalContent
      recipients={recipients}
      onClose={onClose}
      onStatus={onStatus}
    />
  );
}

function EmailLearnersModalContent({
  recipients,
  onClose,
  onStatus,
}: {
  recipients: { name: string; email: string }[];
  onClose: () => void;
  onStatus: (message: string) => void;
}) {
  const [subject, setSubject] = useState("Update from iProduce");
  const [body, setBody] = useState("");

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const emails = recipients.map((recipient) => recipient.email);

  async function copyEmails() {
    await navigator.clipboard.writeText(emails.join(", "));
    onStatus(`Copied ${emails.length} email address${emails.length === 1 ? "" : "es"}.`);
  }

  function openMailClient() {
    // Keep BCC lists within common client limits.
    const bcc = emails.slice(0, 40).join(",");
    const mailto = `mailto:?bcc=${encodeURIComponent(bcc)}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailto;
    onStatus(
      emails.length > 40
        ? "Opened your email client with the first 40 recipients in BCC. Copy the full list for the rest."
        : "Opened your email client with active learners in BCC.",
    );
    onClose();
  }

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-inverse-surface/40 backdrop-blur-[2px]"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="email-learners-title"
        className="relative flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-surface-container-lowest shadow-modal"
      >
        <div className="flex items-start justify-between gap-4 border-b border-card-border p-5 sm:px-6">
          <div className="flex flex-col gap-1">
            <h2
              id="email-learners-title"
              className="text-lg font-bold text-on-surface sm:text-xl"
            >
              Email active learners
            </h2>
            <p className="text-sm text-on-surface-variant">
              {recipients.length} active learner
              {recipients.length === 1 ? "" : "s"} will be included.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex size-9 shrink-0 items-center justify-center rounded-lg text-outline hover:bg-surface-container-low"
            aria-label="Close"
          >
            <XIcon className="size-5" />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-5 sm:p-6">
          {recipients.length === 0 ? (
            <p className="text-sm text-on-surface-variant">
              No active learners match the current filters.
            </p>
          ) : (
            <>
              <label className="flex flex-col gap-2">
                <span className="text-sm font-medium text-on-surface-variant">
                  Subject
                </span>
                <input
                  value={subject}
                  onChange={(event) => setSubject(event.target.value)}
                  className={cn(
                    settingsInputClassName,
                    "h-11 border border-card-border",
                  )}
                />
              </label>
              <label className="flex flex-col gap-2">
                <span className="text-sm font-medium text-on-surface-variant">
                  Message
                </span>
                <textarea
                  value={body}
                  onChange={(event) => setBody(event.target.value)}
                  rows={6}
                  className="min-h-[8rem] w-full resize-y rounded-xl border border-card-border bg-input-fill px-4 py-3 text-sm text-on-surface focus:border-secondary focus:outline-none"
                  placeholder="Write your message…"
                />
              </label>
            </>
          )}
        </div>

        <div className="flex flex-col gap-2 border-t border-card-border p-5 sm:flex-row sm:justify-end sm:px-6">
          <Button variant="outline" className="w-full sm:w-auto" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="outline"
            className="w-full sm:w-auto"
            onClick={copyEmails}
            disabled={recipients.length === 0}
          >
            Copy emails
          </Button>
          <Button
            className="w-full sm:w-auto"
            onClick={openMailClient}
            disabled={recipients.length === 0 || !subject.trim()}
          >
            Open email client
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
