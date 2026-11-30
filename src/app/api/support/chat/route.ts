import { NextResponse } from "next/server";
import { generateGeminiChat, type GeminiTurn } from "@/lib/admin/ai/gemini";
import { checkRateLimit, requestIp } from "@/lib/rate-limit";
import {
  SUPPORT_CHAT_SYSTEM_PROMPT,
  SUPPORT_EMAIL,
} from "@/lib/support/chat-prompt";

export const runtime = "nodejs";
export const maxDuration = 30;

/** Bounds that keep the public endpoint cheap and abuse-resistant. */
const MAX_MESSAGE_CHARS = 1000;
const MAX_HISTORY_MESSAGES = 16;
const RATE_LIMIT_PER_MINUTE = 10;
const RATE_LIMIT_PER_HOUR = 60;

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

function parseMessages(body: unknown): ChatMessage[] | null {
  if (
    typeof body !== "object" ||
    body === null ||
    !Array.isArray((body as { messages?: unknown }).messages)
  ) {
    return null;
  }

  const messages: ChatMessage[] = [];
  for (const entry of (body as { messages: unknown[] }).messages) {
    if (typeof entry !== "object" || entry === null) return null;
    const { role, content } = entry as { role?: unknown; content?: unknown };
    if (role !== "user" && role !== "assistant") return null;
    if (typeof content !== "string" || !content.trim()) return null;
    if (content.length > MAX_MESSAGE_CHARS) return null;
    messages.push({ role, content: content.trim() });
  }

  return messages;
}

export async function POST(request: Request) {
  const ip = requestIp(request);
  const minuteLimit = checkRateLimit(`support-chat:1m:${ip}`, {
    limit: RATE_LIMIT_PER_MINUTE,
    windowMs: 60_000,
  });
  const hourLimit = checkRateLimit(`support-chat:1h:${ip}`, {
    limit: RATE_LIMIT_PER_HOUR,
    windowMs: 3_600_000,
  });
  const blocked = [minuteLimit, hourLimit].find((result) => !result.ok);
  if (blocked) {
    return NextResponse.json(
      {
        error: `You're sending messages too quickly. Please wait a moment and try again, or email ${SUPPORT_EMAIL}.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(blocked.retryAfterSeconds) },
      },
    );
  }

  const body = await request.json().catch(() => null);
  const messages = parseMessages(body);

  if (!messages || messages.length === 0) {
    return NextResponse.json(
      { error: "Send your question as { messages: [{ role, content }] }." },
      { status: 400 },
    );
  }
  if (messages[messages.length - 1].role !== "user") {
    return NextResponse.json(
      { error: "The last message must come from the user." },
      { status: 400 },
    );
  }

  // Keep only the recent window; the system prompt carries all app context.
  const turns: GeminiTurn[] = messages
    .slice(-MAX_HISTORY_MESSAGES)
    .map((message) => ({
      role: message.role === "assistant" ? "model" : "user",
      parts: [{ text: message.content }],
    }));

  try {
    const reply = await generateGeminiChat({
      systemInstruction: SUPPORT_CHAT_SYSTEM_PROMPT,
      turns,
    });

    return NextResponse.json({ reply });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Chat is unavailable.";
    const status = message.includes("GEMINI_API_KEY") ? 503 : 500;
    return NextResponse.json(
      {
        error: `The assistant is unavailable right now. Please try again shortly or email ${SUPPORT_EMAIL}.`,
        detail: message,
      },
      { status },
    );
  }
}
