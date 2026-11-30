"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AdminCard } from "@/components/admin/AdminCard";
import {
  RowActionsMenu,
  rowAction,
  type RowActionItem,
} from "@/components/admin/RowActionsMenu";
import {
  EyeOffIcon,
  PencilIcon,
  ShieldIcon,
} from "@/components/icons/admin";
import { ReviewCreatorModal } from "@/components/admin/creators/ReviewCreatorModal";
import { WithdrawVerificationModal } from "@/components/admin/creators/WithdrawVerificationModal";
import type { ManagedCreator } from "@/lib/admin/creators-data";
import { patchAdminUser } from "@/lib/admin/user-actions-client";
import { cn } from "@/lib/cn";
import { captureProductEvent } from "@/lib/analytics/posthog-client";

type VerificationFilter =
  | "all"
  | "pending"
  | "approved"
  | "rejected"
  | "unsubmitted";

const statusStyles = {
  unsubmitted: "bg-surface-container-high text-on-surface-variant",
  pending: "bg-tertiary-fixed text-on-tertiary-fixed",
  approved: "bg-secondary-container text-on-secondary-container",
  rejected: "bg-error-container text-on-error-container",
} as const;

interface VerificationResponse {
  ok?: boolean;
  error?: string;
  emailSent?: boolean;
  emailError?: string;
}

async function postVerification(
  method: "PATCH" | "POST",
  body: Record<string, unknown>,
): Promise<VerificationResponse> {
  try {
    const response = await fetch("/api/admin/creators/verification", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const result = (await response
      .json()
      .catch(() => null)) as VerificationResponse | null;

    if (!response.ok || !result?.ok) {
      return { ok: false, error: result?.error };
    }
    return result;
  } catch {
    return { ok: false, error: "Network error. Try again." };
  }
}

/** Verification always lands in-app; email is best effort, so say which ran. */
function emailNotice(action: string, result: VerificationResponse) {
  return result.emailSent
    ? `${action}; an email and in-app notification were sent.`
    : `${action} and notified in-app. Email was not sent: ${
        result.emailError ?? "email delivery is not configured"
      }`;
}

export function AdminCreatorsPageContent({
  initialCreators,
}: {
  initialCreators: ManagedCreator[];
}) {
  const router = useRouter();
  const [creators, setCreators] = useState(initialCreators);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<VerificationFilter>("pending");
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [reviewing, setReviewing] = useState<ManagedCreator | null>(null);
  const [withdrawing, setWithdrawing] = useState<ManagedCreator | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const filtered = creators.filter((creator) => {
    const haystack = `${creator.name} ${creator.email}`.toLowerCase();
    const matchesQuery = haystack.includes(query.trim().toLowerCase());
    const matchesFilter =
      filter === "all" || creator.verificationStatus === filter;
    return matchesQuery && matchesFilter;
  });

  /**
   * Goes through the admin users API, not the RPC directly: the route also
   * applies the Supabase Auth ban, without which a suspended creator keeps
   * a working session and can still reach the learner app.
   */
  async function handleSuspend(creator: ManagedCreator) {
    const next = !creator.suspended;
    setPendingId(creator.id);
    setError(null);
    setMessage(null);

    const result = await patchAdminUser(creator.id, { suspended: next });
    setPendingId(null);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setCreators((prev) =>
      prev.map((item) =>
        item.id === creator.id ? { ...item, suspended: next } : item,
      ),
    );
  }

  async function handleReview(
    creator: ManagedCreator,
    decision: "approved" | "rejected",
    reason: string,
  ) {
    if (!creator.verificationRequestId) return;
    setPendingId(creator.id);
    setError(null);
    setMessage(null);

    const result = await postVerification("PATCH", {
      requestId: creator.verificationRequestId,
      decision,
      reason,
    });
    setPendingId(null);

    if (!result.ok) {
      setError(result.error ?? "Could not review this verification request.");
      return;
    }

    setCreators((current) =>
      current.map((item) =>
        item.id === creator.id
          ? {
              ...item,
              verificationStatus: decision,
              rejectionReason: decision === "rejected" ? reason : "",
              verifiedAt:
                decision === "approved" ? new Date().toISOString() : null,
            }
          : item,
      ),
    );
    setReviewing(null);
    captureProductEvent("creator_verification_decided", { decision });
    setMessage(emailNotice(`Creator ${decision}`, result));
  }

  /**
   * Withdrawing is the only way back off `approved`. It leaves the request
   * history alone -- the profile is what gates writes, and the creator
   * applies again with a fresh request.
   */
  async function handleWithdraw(creator: ManagedCreator, reason: string) {
    setPendingId(creator.id);
    setError(null);
    setMessage(null);

    const result = await postVerification("POST", {
      creatorId: creator.id,
      reason,
    });
    setPendingId(null);

    if (!result.ok) {
      setError(result.error ?? "Could not withdraw this verification.");
      return;
    }

    setCreators((current) =>
      current.map((item) =>
        item.id === creator.id
          ? {
              ...item,
              verificationStatus: "rejected",
              rejectionReason: reason,
              verifiedAt: null,
            }
          : item,
      ),
    );
    setWithdrawing(null);
    setMessage(emailNotice("Verification withdrawn", result));
  }

  function actionsFor(creator: ManagedCreator): RowActionItem[] {
    const actions = [
      rowAction("courses", "Review courses", PencilIcon, () =>
        router.push(`/admin/courses?creator=${creator.id}`),
      ),
    ];

    if (
      creator.verificationStatus === "pending" &&
      creator.verificationRequestId
    ) {
      actions.unshift(
        rowAction("review", "Review application", ShieldIcon, () =>
          setReviewing(creator),
        ),
      );
    }
    if (creator.verificationStatus === "approved") {
      actions.push(
        rowAction(
          "withdraw",
          "Withdraw verification",
          EyeOffIcon,
          () => setWithdrawing(creator),
          true,
        ),
      );
    }
    actions.push(
      rowAction(
        "suspend",
        creator.suspended ? "Unsuspend account" : "Suspend account",
        ShieldIcon,
        () => void handleSuspend(creator),
        !creator.suspended,
      ),
    );
    return actions;
  }

  return (
    <div className="flex flex-col gap-6 p-4 lg:p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-primary md:text-[1.75rem] md:leading-9">
          Creators
        </h1>
        <p className="max-w-2xl text-sm text-on-surface-variant md:text-base">
          Review creator verification applications, catalogs, and account
          status.
        </p>
      </div>

      {error && (
        <p className="rounded-lg bg-error-container px-3 py-2 text-sm text-on-error-container">
          {error}
        </p>
      )}
      {message && (
        <p className="rounded-lg bg-secondary-container px-3 py-2 text-sm text-on-secondary-container">
          {message}
        </p>
      )}

      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["pending", "Pending"],
              ["approved", "Approved"],
              ["rejected", "Rejected"],
              ["unsubmitted", "Not submitted"],
              ["all", "All creators"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setFilter(value)}
              className={cn(
                "rounded-full px-3 py-1.5 text-sm font-semibold transition-colors",
                filter === value
                  ? "bg-primary text-on-primary"
                  : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high",
              )}
            >
              {label} (
              {value === "all"
                ? creators.length
                : creators.filter(
                    (creator) => creator.verificationStatus === value,
                  ).length}
              )
            </button>
          ))}
        </div>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search creators by name or email..."
          className="h-10 max-w-md rounded-lg border border-card-border bg-surface-container-low px-3 text-sm text-on-surface placeholder:text-outline focus:border-secondary focus:bg-surface-container-lowest focus:outline-none"
        />
      </div>

      {filtered.length === 0 ? (
        <AdminCard className="flex flex-col items-center gap-2 px-6 py-12 text-center">
          <p className="text-lg font-semibold text-on-surface">No creators yet</p>
          <p className="max-w-sm text-sm text-on-surface-variant">
            No creators match this verification filter.
          </p>
        </AdminCard>
      ) : (
        <AdminCard className="overflow-x-auto p-0">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-card-border text-xs tracking-wide text-outline uppercase">
              <tr>
                <th className="px-4 py-3 font-semibold">Creator</th>
                <th className="px-4 py-3 font-semibold">Courses</th>
                <th className="px-4 py-3 font-semibold">Published</th>
                <th className="px-4 py-3 font-semibold">Last active</th>
                <th className="px-4 py-3 font-semibold">Verification</th>
                <th className="px-4 py-3 font-semibold">Account</th>
                <th className="px-4 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((creator) => (
                <tr
                  key={creator.id}
                  className="border-b border-card-border last:border-0"
                >
                  <td className="px-4 py-3">
                    <p className="font-medium text-on-surface">{creator.name}</p>
                    <p className="text-xs text-outline">{creator.email}</p>
                  </td>
                  <td className="px-4 py-3">{creator.courseCount}</td>
                  <td className="px-4 py-3">{creator.publishedCount}</td>
                  <td className="px-4 py-3 text-on-surface-variant">
                    {creator.lastActive}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-1 text-xs font-semibold capitalize",
                        statusStyles[creator.verificationStatus],
                      )}
                    >
                      {creator.verificationStatus === "unsubmitted"
                        ? "Not submitted"
                        : creator.verificationStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {creator.suspended ? "Suspended" : "Active"}
                  </td>
                  <td className="px-4 py-3">
                    <RowActionsMenu
                      label={`Actions for ${creator.name}`}
                      open={openMenuId === creator.id}
                      disabled={pendingId === creator.id}
                      items={actionsFor(creator)}
                      onOpenChange={(open) =>
                        setOpenMenuId(open ? creator.id : null)
                      }
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </AdminCard>
      )}
      {reviewing && (
        <ReviewCreatorModal
          creator={reviewing}
          pending={pendingId === reviewing.id}
          onClose={() => setReviewing(null)}
          onDecision={(decision, reason) =>
            handleReview(reviewing, decision, reason)
          }
        />
      )}
      {withdrawing && (
        <WithdrawVerificationModal
          creator={withdrawing}
          pending={pendingId === withdrawing.id}
          onClose={() => setWithdrawing(null)}
          onConfirm={(reason) => handleWithdraw(withdrawing, reason)}
        />
      )}
    </div>
  );
}
