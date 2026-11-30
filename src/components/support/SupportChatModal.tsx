"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { MessageIcon, XIcon } from "@/components/icons/learner";
import { cn } from "@/lib/cn";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const WELCOME_MESSAGE: ChatMessage = {
  role: "assistant",
  content:
    "Hi! 👋 I'm the iProduce assistant. I can help you with anything about using the platform — enrolling in courses, tracking progress, certificates, the course builder, and more. How can I help you today?",
};

const FALLBACK_ERROR =
  "Sorry — I couldn't reply just now. Please try again, or email support@iproduce.com.";

export function SupportChatModal({ onClose }: { onClose: () => void }) {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";
    inputRef.current?.focus();

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages, isSending]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || isSending) return;

    const nextMessages: ChatMessage[] = [
      ...messages,
      { role: "user", content: trimmed },
    ];
    setMessages(nextMessages);
    setInput("");
    setIsSending(true);

    try {
      const response = await fetch("/api/support/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages }),
      });
      const payload = (await response.json().catch(() => null)) as {
        reply?: string;
        error?: string;
      } | null;

      const reply = response.ok && payload?.reply ? payload.reply : null;
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: reply ?? payload?.error ?? FALLBACK_ERROR,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: FALLBACK_ERROR },
      ]);
    } finally {
      setIsSending(false);
      inputRef.current?.focus();
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(input);
  }

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-end sm:justify-end sm:p-6">
      <button
        type="button"
        aria-label="Close chat"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-inverse-surface/30 backdrop-blur-[2px]"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="iProduce support chat"
        className="relative flex h-[85vh] w-full flex-col overflow-hidden rounded-t-2xl bg-surface-container-lowest shadow-modal sm:h-[600px] sm:max-h-[80vh] sm:w-[400px] sm:rounded-2xl"
      >
        <div className="flex items-center gap-3 border-b border-card-border bg-primary px-4 py-3.5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary-container text-primary">
            <MessageIcon className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-on-primary">
              iProduce Assistant
            </p>
            <p className="text-xs text-on-primary/80">
              Instant answers about using iProduce
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex size-9 shrink-0 items-center justify-center rounded-lg text-on-primary/80 hover:bg-on-primary/10 hover:text-on-primary"
            aria-label="Close chat"
          >
            <XIcon className="size-5" />
          </button>
        </div>

        <div
          ref={scrollRef}
          className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto bg-surface px-4 py-4"
        >
          {messages.map((message, index) => (
            <div
              key={`${message.role}-${index}`}
              className={cn(
                "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap",
                message.role === "user"
                  ? "self-end rounded-br-md bg-primary text-on-primary"
                  : "self-start rounded-bl-md bg-surface-container-lowest text-on-surface shadow-card",
              )}
            >
              {message.content}
            </div>
          ))}
          {isSending && (
            <div
              className="flex items-center gap-1.5 self-start rounded-2xl rounded-bl-md bg-surface-container-lowest px-4 py-3 shadow-card"
              role="status"
              aria-label="Assistant is typing"
            >
              {[0, 150, 300].map((delay) => (
                <span
                  key={delay}
                  className="size-1.5 animate-bounce rounded-full bg-outline"
                  style={{ animationDelay: `${delay}ms` }}
                />
              ))}
            </div>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex items-end gap-2 border-t border-card-border bg-surface-container-lowest p-3"
        >
          <textarea
            ref={inputRef}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                void sendMessage(input);
              }
            }}
            rows={1}
            maxLength={1000}
            placeholder="Ask about enrolling, certificates, courses…"
            aria-label="Your message"
            className="max-h-28 min-h-11 flex-1 resize-none rounded-xl border border-card-border bg-input-fill px-3.5 py-2.5 text-sm text-on-surface placeholder:text-outline focus:border-secondary focus:outline-none"
          />
          <button
            type="submit"
            disabled={isSending || !input.trim()}
            className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-on-primary transition-colors hover:bg-primary-container disabled:opacity-50"
            aria-label="Send message"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="size-5"
              aria-hidden
            >
              <path
                d="M5 12h14M13 6l6 6-6 6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </form>
      </div>
    </div>,
    document.body,
  );
}
