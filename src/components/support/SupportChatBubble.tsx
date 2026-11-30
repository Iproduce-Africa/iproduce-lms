"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { MessageIcon } from "@/components/icons/learner";
import { SupportChatModal } from "@/components/support/SupportChatModal";
import { cn } from "@/lib/cn";

/**
 * Global floating support chat control — opens the same SupportChatModal
 * used by the Support page Live Chat card.
 */
export function SupportChatBubble() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Keep auth screens uncluttered.
  if (pathname?.startsWith("/auth")) return null;

  return (
    <>
      <div
        className={cn(
          "animate-chat-bubble fixed right-4 bottom-4 z-40 sm:right-6 sm:bottom-6",
          // Stay clear of the learner mobile bottom nav.
          "max-lg:bottom-20",
          open && "pointer-events-none opacity-0",
        )}
      >
        <span
          aria-hidden
          className="animate-chat-bubble-ring pointer-events-none absolute inset-0 rounded-full bg-primary"
        />
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open support chat"
          className="relative flex size-14 items-center justify-center rounded-full bg-primary text-on-primary shadow-modal transition-colors hover:bg-primary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
        >
          <MessageIcon className="size-8" />
        </button>
      </div>

      {open && <SupportChatModal onClose={() => setOpen(false)} />}
    </>
  );
}
