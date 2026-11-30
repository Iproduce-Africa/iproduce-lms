"use client";

import type { ReactNode } from "react";
import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CreatorBottomNav } from "@/components/creator/CreatorBottomNav";
import { CreatorMobileHeader } from "@/components/creator/CreatorMobileHeader";
import { CreatorSidebar } from "@/components/creator/CreatorSidebar";
import { CreatorTopBar } from "@/components/creator/CreatorTopBar";
import {
  CreatorVerificationBanner,
  CreatorVerificationModal,
  CreatorVerificationStatusModal,
} from "@/components/creator/CreatorVerificationGate";
import { cn } from "@/lib/cn";
import type { CreatorVerificationState } from "@/lib/creator/verification";

export function CreatorShell({
  children,
  initialVerification,
}: {
  children: ReactNode;
  initialVerification: CreatorVerificationState;
}) {
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [verification, setVerification] = useState(initialVerification);
  const [statusFeedbackOpen, setStatusFeedbackOpen] = useState(false);
  const [checking, startChecking] = useTransition();
  const lastFromServer = useRef(initialVerification);
  const restricted = verification.status !== "approved";

  /**
   * A decision made in the admin app cannot push anything to this session,
   * and the optimistic state set on submit would otherwise outlive it. The
   * layout re-runs on every server render, so adopt whatever it brings:
   * a refresh is the one thing that can move this state forward.
   */
  useEffect(() => {
    if (lastFromServer.current === initialVerification) return;
    lastFromServer.current = initialVerification;
    setVerification(initialVerification);
  }, [initialVerification]);

  // Approval usually arrives by email, so the creator comes back to a tab
  // that has been sitting on the pending banner. Only `pending` waits on
  // someone else; the other states change from this session's own actions.
  useEffect(() => {
    if (verification.status !== "pending") return;
    function onFocus() {
      router.refresh();
    }
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [verification.status, router]);

  return (
    <div className="flex min-h-full flex-1 bg-background">
      <CreatorSidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((prev) => !prev)}
      />
      <div
        className={cn(
          "flex min-h-full min-w-0 flex-1 flex-col transition-[padding] duration-300 ease-in-out",
          collapsed ? "lg:pl-[72px]" : "lg:pl-[260px]",
        )}
      >
        <CreatorTopBar />
        <CreatorMobileHeader />
        {verification.status === "pending" && (
          <CreatorVerificationBanner
            checking={checking}
            onCheck={() => {
              setStatusFeedbackOpen(true);
              startChecking(() => router.refresh());
            }}
          />
        )}
        {/*
          `inert` is what actually takes the workspace out of play: the
          overlay only stops the mouse, leaving the builder tabbable and
          announced to screen readers. RLS is still the gate that matters --
          this just keeps a blocked creator from filling in a form that
          cannot save.
        */}
        <main
          className={cn(
            "flex-1 overflow-y-auto pb-28 lg:pb-6",
            restricted && "pointer-events-none select-none",
            verification.status === "pending" && "opacity-60",
          )}
          inert={restricted}
        >
          {children}
        </main>
        <CreatorBottomNav />
      </div>
      {(verification.status === "unsubmitted" ||
        verification.status === "rejected") && (
        <CreatorVerificationModal
          state={verification}
          onSubmitted={() =>
            setVerification((current) => ({
              ...current,
              status: "pending",
              rejectionReason: "",
            }))
          }
        />
      )}
      {statusFeedbackOpen && (
        <CreatorVerificationStatusModal
          state={verification}
          checking={checking}
          onClose={() => setStatusFeedbackOpen(false)}
        />
      )}
    </div>
  );
}
