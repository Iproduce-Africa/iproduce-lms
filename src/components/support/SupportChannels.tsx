"use client";

import { useState } from "react";
import {
  DocumentIcon,
  MessageIcon,
  SupportIcon,
} from "@/components/icons/learner";
import { LearnerCard } from "@/components/learner/LearnerCard";
import { SupportChatModal } from "@/components/support/SupportChatModal";

export function SupportChannels() {
  const [chatOpen, setChatOpen] = useState(false);

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => setChatOpen(true)}
          className="text-left"
        >
          <LearnerCard
            interactive
            className="flex h-full flex-col gap-3 p-5"
          >
            <div className="flex size-10 items-center justify-center rounded-full bg-secondary-container text-on-secondary-container">
              <MessageIcon className="size-5" />
            </div>
            <div className="flex flex-1 flex-col gap-1">
              <h2 className="font-semibold text-on-surface">Live Chat</h2>
              <p className="text-xs leading-relaxed text-on-surface-variant">
                Instant answers from our AI assistant, 24/7. Human team:
                Mon–Fri, 9:00–18:00 CET.
              </p>
            </div>
            <span className="text-sm font-semibold text-primary">
              Start a chat
            </span>
          </LearnerCard>
        </button>

        <a href="mailto:support@iproduce.com" className="text-left">
          <LearnerCard
            interactive
            className="flex h-full flex-col gap-3 p-5"
          >
            <div className="flex size-10 items-center justify-center rounded-full bg-secondary-container text-on-secondary-container">
              <SupportIcon className="size-5" />
            </div>
            <div className="flex flex-1 flex-col gap-1">
              <h2 className="font-semibold text-on-surface">Email Support</h2>
              <p className="text-xs leading-relaxed text-on-surface-variant">
                We typically reply within one business day.
              </p>
            </div>
            <span className="text-sm font-semibold text-primary">
              support@iproduce.com
            </span>
          </LearnerCard>
        </a>

        <a href="#faq" className="text-left">
          <LearnerCard
            interactive
            className="flex h-full flex-col gap-3 p-5"
          >
            <div className="flex size-10 items-center justify-center rounded-full bg-secondary-container text-on-secondary-container">
              <DocumentIcon className="size-5" />
            </div>
            <div className="flex flex-1 flex-col gap-1">
              <h2 className="font-semibold text-on-surface">Help Docs</h2>
              <p className="text-xs leading-relaxed text-on-surface-variant">
                Step-by-step guides for courses, billing, and certificates.
              </p>
            </div>
            <span className="text-sm font-semibold text-primary">
              Browse guides
            </span>
          </LearnerCard>
        </a>
      </div>

      {chatOpen && <SupportChatModal onClose={() => setChatOpen(false)} />}
    </>
  );
}
