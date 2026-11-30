"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { DropdownSelect } from "@/components/ui/DropdownSelect";
import { UploadFileIcon } from "@/components/icons/admin";
import { submitCreatorVerificationAction } from "@/app/creator/actions";
import { useAuth } from "@/lib/auth/auth-context";
import {
  creatorVerificationDocumentMaxBytes,
  creatorVerificationDocumentTypes,
  uploadCreatorVerificationDocument,
} from "@/lib/uploads/cloudinary";
import { captureProductEvent } from "@/lib/analytics/posthog-client";
import type {
  CreatorVerificationApplication,
  CreatorVerificationState,
} from "@/lib/creator/verification";

const inputClassName =
  "h-10 w-full rounded-lg border border-card-border bg-surface-container-lowest px-3 text-sm text-on-surface outline-none transition-colors placeholder:text-outline focus:border-secondary";

export function CreatorVerificationBanner({
  checking,
  onCheck,
}: {
  checking: boolean;
  onCheck: () => void;
}) {
  return (
    <div className="flex items-center gap-2.5 border-b border-[#ead9a1] bg-[#fff8e8] px-4 py-2 text-[#6f5200] lg:px-6">
      <span
        className="size-2 shrink-0 animate-pulse rounded-full bg-[#d69e00]"
        aria-hidden="true"
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs leading-5 sm:text-sm">
          <span className="font-semibold">Verification under review...</span>
          <span className="hidden sm:inline">
            {" "}
            Creator tools are read-only while we review your application.
          </span>
        </p>
      </div>
      <Button
        variant="outline"
        className="min-h-8 shrink-0 border-[#dfc46c] bg-white/60 px-2.5 text-xs text-[#6f5200] hover:bg-white"
        disabled={checking}
        onClick={onCheck}
      >
        {checking ? "Checking..." : "Check status"}
      </Button>
    </div>
  );
}

export function CreatorVerificationStatusModal({
  state,
  checking,
  onClose,
}: {
  state: CreatorVerificationState;
  checking: boolean;
  onClose: () => void;
}) {
  const approved = state.status === "approved";
  const rejected = state.status === "rejected";

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-inverse-surface/40 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="verification-status-title"
    >
      <div className="w-full max-w-sm rounded-2xl bg-surface-container-lowest p-6 text-center shadow-modal">
        <div
          className={`mx-auto mb-4 flex size-12 items-center justify-center rounded-full ${approved
            ? "bg-secondary-container text-on-secondary-container"
            : rejected
              ? "bg-error-container text-on-error-container"
              : "bg-[#fff1bd] text-[#8a6500]"
            }`}
        >
          {checking ? (
            <span className="size-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
          ) : approved ? (
            <span className="text-2xl">✓</span>
          ) : rejected ? (
            <span className="text-xl">!</span>
          ) : (
            <span className="size-3 animate-pulse rounded-full bg-current" />
          )}
        </div>

        <h2
          id="verification-status-title"
          className="text-xl font-bold text-primary"
        >
          {checking
            ? "Checking verification status"
            : approved
              ? "Verification approved"
              : rejected
                ? "Verification needs changes"
                : "Still under review"}
        </h2>
        <p className="mt-2 text-sm leading-6 text-on-surface-variant">
          {checking
            ? "Please wait while we check for an update."
            : approved
              ? "Your creator tools are now unlocked. You can start creating courses."
              : rejected
                ? `Your request was not approved. ${state.rejectionReason}`
                : "There is no new decision yet. We will notify you in-app and by email when the review is complete."}
        </p>

        {!checking && (
          <Button className="mt-5" fullWidth onClick={onClose}>
            {approved ? "Continue to dashboard" : rejected ? "Update details" : "Got it"}
          </Button>
        )}
      </div>
    </div>
  );
}

export function CreatorVerificationModal({
  state,
  onSubmitted,
}: {
  state: CreatorVerificationState;
  onSubmitted: () => void;
}) {
  const router = useRouter();
  const { logout } = useAuth();
  const previous = state.application;
  const [application, setApplication] =
    useState<CreatorVerificationApplication>({
      organizationName: previous?.organizationName ?? "",
      address: previous?.address ?? "",
      phone: previous?.phone ?? "",
      categoryId: previous?.categoryId ?? "",
      websiteUrl: previous?.websiteUrl ?? "",
      linkedinUrl: previous?.linkedinUrl ?? "",
      facebookUrl: previous?.facebookUrl ?? "",
      documentUrl: previous?.documentUrl ?? "",
    });
  const [documentFile, setDocumentFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function update<Key extends keyof CreatorVerificationApplication>(
    key: Key,
    value: CreatorVerificationApplication[Key],
  ) {
    setApplication((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    let nextApplication = application;
    if (documentFile) {
      const upload = await uploadCreatorVerificationDocument(documentFile);
      if (!upload.ok) {
        setSubmitting(false);
        setError(upload.error);
        return;
      }
      nextApplication = { ...application, documentUrl: upload.url };
      setApplication(nextApplication);
    }

    const result = await submitCreatorVerificationAction(nextApplication);
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    captureProductEvent("creator_verification_submitted", {
      category_id: nextApplication.categoryId,
      has_document: Boolean(nextApplication.documentUrl),
      has_website: Boolean(nextApplication.websiteUrl),
    });
    onSubmitted();
  }

  async function handleLogout() {
    setLoggingOut(true);
    await logout();
    router.replace("/auth/login");
  }

  function chooseDocument(file: File | undefined) {
    if (!file) return;
    if (
      !(creatorVerificationDocumentTypes as readonly string[]).includes(
        file.type,
      )
    ) {
      setError("Choose a JPG, PNG, WEBP, or PDF file.");
      return;
    }
    if (file.size > creatorVerificationDocumentMaxBytes) {
      setError("The supporting file must be 10 MB or smaller.");
      return;
    }
    setError(null);
    setDocumentFile(file);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-inverse-surface/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="creator-verification-title"
    >
      <div className="my-auto max-h-[calc(100vh-2rem)] w-full max-w-2xl overflow-hidden rounded-2xl bg-surface-container-lowest p-1 shadow-modal">
        <div className="max-h-[calc(100vh-2.5rem)] overflow-y-auto overscroll-contain p-3 sm:p-4">
          <div className="mb-3">
            <p className="mb-0.5 text-[10px] font-bold tracking-[0.14em] text-secondary uppercase">
              Creator verification
            </p>
            <h1
              id="creator-verification-title"
              className="text-xl font-bold text-primary"
            >
              {state.status === "rejected"
                ? "Update and resubmit your details"
                : "Tell us about your organization"}
            </h1>
            <p className="mt-1 text-xs leading-5 text-on-surface-variant sm:text-sm">
              Verification is required before you can use creator tools.
            </p>
          </div>

          {state.status === "rejected" && (
            <div className="mb-3 rounded-lg bg-error-container px-3 py-2 text-xs text-on-error-container">
              <p className="font-semibold">Previous request rejected</p>
              <p className="mt-1">{state.rejectionReason}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-on-surface">
                Organization name
              </span>
              <input
                required
                maxLength={160}
                value={application.organizationName}
                onChange={(event) =>
                  update("organizationName", event.target.value)
                }
                className={inputClassName}
                autoComplete="organization"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-on-surface">Address</span>
              <input
                required
                maxLength={300}
                value={application.address}
                onChange={(event) => update("address", event.target.value)}
                className={inputClassName}
                autoComplete="street-address"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-on-surface">
                Phone number
              </span>
              <input
                required
                type="tel"
                maxLength={30}
                value={application.phone}
                onChange={(event) => update("phone", event.target.value)}
                className={inputClassName}
                autoComplete="tel"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-on-surface">
                Primary category
              </span>
              <DropdownSelect
                value={application.categoryId}
                onChange={(value) => update("categoryId", value)}
                ariaLabel="Primary category"
                options={[
                  { value: "", label: "Select a category" },
                  ...state.categories.map((category) => ({
                    value: category.id,
                    label: category.name,
                  })),
                ]}
                className="w-full"
                size="compact"
              />
            </label>

            <div className="rounded-lg border border-[#ead9a1] bg-[#fff8e8] px-3 py-2 text-xs leading-5 text-[#6f5200] sm:col-span-2">
              <span className="font-semibold">Speed up your review:</span> Adding
              a supporting document and your website/social media profiles helps our team confirm your
              organization and can lead to faster verification.
            </div>

            {(
              [
                ["websiteUrl", "Website URL (optional)"],
                ["linkedinUrl", "LinkedIn URL (optional)"],
                ["facebookUrl", "Facebook URL (optional)"],
              ] as const
            ).map(([key, label]) => (
              <label
                key={key}
                className={
                  key === "facebookUrl"
                    ? "flex flex-col gap-1 sm:col-span-2"
                    : "flex flex-col gap-1"
                }
              >
                <span className="text-xs font-semibold text-on-surface">
                  {label}
                </span>
                <input
                  type="url"
                  placeholder="https://"
                  value={application[key]}
                  onChange={(event) => update(key, event.target.value)}
                  className={inputClassName}
                />
              </label>
            ))}

            <div className="flex flex-col gap-1 sm:col-span-2">
              <span className="text-xs font-semibold text-on-surface">
                Supporting document (optional)
              </span>
              <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-outline-variant bg-surface-container-low px-3 py-2.5 transition-colors hover:border-secondary hover:bg-surface-container">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-container-lowest text-primary">
                  <UploadFileIcon className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-on-surface">
                    {documentFile?.name ??
                      (application.documentUrl
                        ? "Supporting document uploaded"
                        : "Choose an image or PDF")}
                  </span>
                  <span className="block text-xs text-outline">
                    JPG, PNG, WEBP, or PDF · Max 10 MB
                  </span>
                </span>
                <span className="shrink-0 text-xs font-semibold text-primary">
                  Browse
                </span>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf"
                  className="sr-only"
                  onChange={(event) => {
                    chooseDocument(event.target.files?.[0]);
                    event.target.value = "";
                  }}
                />
              </label>
              {(documentFile || application.documentUrl) && (
                <div className="flex items-center justify-between gap-3 text-xs">
                  {application.documentUrl && !documentFile ? (
                    <a
                      href={application.documentUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="truncate font-medium text-primary underline"
                    >
                      View current upload
                    </a>
                  ) : (
                    <span className="truncate text-on-surface-variant">
                      Ready to upload with your submission
                    </span>
                  )}
                  <button
                    type="button"
                    className="shrink-0 font-semibold text-error hover:underline"
                    onClick={() => {
                      setDocumentFile(null);
                      update("documentUrl", "");
                    }}
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>

            {error && (
              <p className="rounded-lg bg-error-container px-3 py-2 text-sm text-on-error-container sm:col-span-2">
                {error}
              </p>
            )}

            <div className="flex flex-col-reverse gap-2 pt-1 sm:col-span-2 sm:flex-row sm:justify-between">
              <Button
                type="button"
                variant="outline"
                disabled={submitting || loggingOut}
                onClick={() => void handleLogout()}
                className="min-h-10 px-4 text-sm"
              >
                {loggingOut ? "Logging out..." : "Logout and finish later"}
              </Button>
              <Button
                type="submit"
                disabled={submitting || loggingOut}
                className="min-h-10 px-4 text-sm"
              >
                {submitting
                  ? "Submitting..."
                  : state.status === "rejected"
                    ? "Resubmit verification"
                    : "Submit for verification"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
