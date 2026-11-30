"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import type { ManagedCreator } from "@/lib/admin/creators-data";

export function ReviewCreatorModal({
  creator,
  pending,
  onClose,
  onDecision,
}: {
  creator: ManagedCreator;
  pending: boolean;
  onClose: () => void;
  onDecision: (
    decision: "approved" | "rejected",
    reason: string,
  ) => Promise<void>;
}) {
  const [showReject, setShowReject] = useState(false);
  const [reason, setReason] = useState("");

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !pending) onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, pending]);

  const links = [
    ["Website", creator.websiteUrl],
    ["LinkedIn", creator.linkedinUrl],
    ["Facebook", creator.facebookUrl],
  ].filter((entry): entry is [string, string] => Boolean(entry[1]));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-inverse-surface/40 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-creator-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !pending) onClose();
      }}
    >
      <div className="my-auto w-full max-w-xl rounded-2xl bg-surface-container-lowest p-6 shadow-modal">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-wide text-secondary uppercase">
              Verification request
            </p>
            <h2
              id="review-creator-title"
              className="mt-1 text-xl font-bold text-primary"
            >
              {creator.name}
            </h2>
            <p className="text-sm text-outline">{creator.email}</p>
          </div>
          <button
            type="button"
            disabled={pending}
            onClick={onClose}
            className="text-xl text-outline hover:text-on-surface disabled:opacity-50"
            aria-label="Close"
          >
            ×
          </button>
        </div>

        <dl className="mt-6 grid gap-4 rounded-xl bg-surface-container-low p-4 sm:grid-cols-2">
          {[
            ["Organization", creator.organizationName],
            ["Category", creator.categoryName],
            ["Phone", creator.phone],
            ["Address", creator.address],
          ].map(([label, value]) => (
            <div key={label} className={label === "Address" ? "sm:col-span-2" : ""}>
              <dt className="text-xs font-semibold tracking-wide text-outline uppercase">
                {label}
              </dt>
              <dd className="mt-1 text-sm text-on-surface">
                {value || "Not provided"}
              </dd>
            </div>
          ))}
          {links.length > 0 && (
            <div className="sm:col-span-2">
              <dt className="text-xs font-semibold tracking-wide text-outline uppercase">
                Online profiles
              </dt>
              <dd className="mt-1 flex flex-wrap gap-3">
                {links.map(([label, href]) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm font-medium text-primary underline"
                  >
                    {label}
                  </a>
                ))}
              </dd>
            </div>
          )}
          {creator.documentUrl && (
            <div className="sm:col-span-2">
              <dt className="text-xs font-semibold tracking-wide text-outline uppercase">
                Supporting document
              </dt>
              <dd className="mt-1">
                <a
                  href={creator.documentUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-medium text-primary underline"
                >
                  View uploaded image or PDF
                </a>
              </dd>
            </div>
          )}
        </dl>

        {showReject && (
          <label className="mt-5 flex flex-col gap-2">
            <span className="text-sm font-semibold text-on-surface">
              Rejection reason
            </span>
            <textarea
              required
              rows={4}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="Explain what must be corrected before resubmission."
              className="rounded-lg border border-card-border bg-surface-container-lowest px-3 py-2 text-sm text-on-surface outline-none focus:border-secondary"
            />
          </label>
        )}

        <div className="mt-6 flex flex-wrap justify-end gap-3">
          {showReject ? (
            <>
              <Button
                variant="outline"
                disabled={pending}
                onClick={() => setShowReject(false)}
              >
                Back
              </Button>
              <Button
                disabled={pending || reason.trim().length < 3}
                onClick={() => void onDecision("rejected", reason.trim())}
                className="bg-error text-on-error hover:bg-error/90"
              >
                {pending ? "Rejecting..." : "Confirm rejection"}
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="outline"
                disabled={pending}
                onClick={() => setShowReject(true)}
              >
                Reject
              </Button>
              <Button
                disabled={pending}
                onClick={() => void onDecision("approved", "")}
              >
                {pending ? "Approving..." : "Approve creator"}
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
