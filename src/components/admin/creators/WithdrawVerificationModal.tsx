"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import type { ManagedCreator } from "@/lib/admin/creators-data";

/**
 * Withdraws an approved creator's verification.
 *
 * This is the middle lever between disabling a single course and suspending
 * the whole account: the creator keeps their login and their published
 * catalog stays live, but every creator write is closed until they apply
 * again and pass a second review.
 */
export function WithdrawVerificationModal({
  creator,
  pending,
  onClose,
  onConfirm,
}: {
  creator: ManagedCreator;
  pending: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => Promise<void>;
}) {
  const [reason, setReason] = useState("");

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !pending) onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, pending]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-inverse-surface/40 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="withdraw-verification-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !pending) onClose();
      }}
    >
      <div className="my-auto w-full max-w-lg rounded-2xl bg-surface-container-lowest p-6 shadow-modal">
        <p className="text-xs font-bold tracking-wide text-secondary uppercase">
          Withdraw verification
        </p>
        <h2
          id="withdraw-verification-title"
          className="mt-1 text-xl font-bold text-primary"
        >
          {creator.name}
        </h2>
        <p className="text-sm text-outline">{creator.email}</p>

        <p className="mt-4 text-sm leading-6 text-on-surface-variant">
          {creator.name} will keep their account and their{" "}
          {creator.publishedCount} published{" "}
          {creator.publishedCount === 1 ? "course" : "courses"} stay live, but
          they cannot create or edit course content, upload media, or use the
          AI tools until they reapply and are approved again. They are emailed
          and notified in-app with the reason below.
        </p>

        <label className="mt-5 flex flex-col gap-2">
          <span className="text-sm font-semibold text-on-surface">Reason</span>
          <textarea
            required
            rows={4}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="Explain why verification is being withdrawn."
            className="rounded-lg border border-card-border bg-surface-container-lowest px-3 py-2 text-sm text-on-surface outline-none focus:border-secondary"
          />
        </label>

        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <Button variant="outline" disabled={pending} onClick={onClose}>
            Cancel
          </Button>
          <Button
            disabled={pending || reason.trim().length < 3}
            onClick={() => void onConfirm(reason.trim())}
            className="bg-error text-on-error hover:bg-error/90"
          >
            {pending ? "Withdrawing..." : "Withdraw verification"}
          </Button>
        </div>
      </div>
    </div>
  );
}
