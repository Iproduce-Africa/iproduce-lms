import { NextResponse } from "next/server";
import { requireAiCoursesAccess } from "@/lib/admin/ai/auth";
import { generateGeminiText } from "@/lib/admin/ai/gemini";
import {
  buildTextUserPrompt,
  TEXT_SYSTEM_PROMPT,
} from "@/lib/admin/ai/prompts";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  const auth = await requireAiCoursesAccess("text");
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json().catch(() => null);
    const prompt = typeof body?.prompt === "string" ? body.prompt.trim() : "";
    const fieldHint =
      typeof body?.fieldHint === "string" && body.fieldHint.trim()
        ? body.fieldHint.trim()
        : "Course content field";
    const existingContent =
      typeof body?.existingContent === "string" ? body.existingContent : "";

    if (!prompt) {
      return NextResponse.json(
        { error: "A short summary of what to generate is required." },
        { status: 400 },
      );
    }

    if (prompt.length > 4000) {
      return NextResponse.json(
        { error: "Prompt is too long (max 4000 characters)." },
        { status: 400 },
      );
    }

    const text = await generateGeminiText({
      systemInstruction: TEXT_SYSTEM_PROMPT,
      parts: [
        {
          text: buildTextUserPrompt({
            prompt,
            fieldHint,
            existingContent,
          }),
        },
      ],
    });

    return NextResponse.json({ text });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Text generation failed.";
    const status = message.includes("GEMINI_API_KEY") ? 503 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
