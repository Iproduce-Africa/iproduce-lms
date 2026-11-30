import { NextResponse } from "next/server";
import { requireAiCoursesAccess } from "@/lib/admin/ai/auth";
import { MAX_SYLLABUS_PDF_BYTES } from "@/lib/admin/ai/constants";
import {
  generateGeminiText,
  parseGeminiJson,
} from "@/lib/admin/ai/gemini";
import { normalizeAiCurriculum } from "@/lib/admin/ai/normalize";
import {
  buildCurriculumUserPrompt,
  CURRICULUM_SYSTEM_PROMPT,
} from "@/lib/admin/ai/prompts";

export const runtime = "nodejs";
export const maxDuration = 120;

export async function POST(request: Request) {
  const auth = await requireAiCoursesAccess("curriculum");
  if (!auth.ok) return auth.response;

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const courseTitle =
      typeof formData.get("courseTitle") === "string"
        ? String(formData.get("courseTitle"))
        : "";
    const courseDescription =
      typeof formData.get("courseDescription") === "string"
        ? String(formData.get("courseDescription"))
        : "";

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "A syllabus PDF file is required." },
        { status: 400 },
      );
    }

    if (file.type && file.type !== "application/pdf") {
      return NextResponse.json(
        { error: "Only PDF syllabi are supported." },
        { status: 400 },
      );
    }

    if (file.size <= 0) {
      return NextResponse.json(
        { error: "The uploaded PDF is empty." },
        { status: 400 },
      );
    }

    if (file.size > MAX_SYLLABUS_PDF_BYTES) {
      return NextResponse.json(
        { error: "PDF must be 15MB or smaller." },
        { status: 400 },
      );
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const base64 = bytes.toString("base64");

    const text = await generateGeminiText({
      systemInstruction: CURRICULUM_SYSTEM_PROMPT,
      json: true,
      parts: [
        {
          text: buildCurriculumUserPrompt({
            courseTitle,
            courseDescription,
          }),
        },
        {
          inlineData: {
            mimeType: "application/pdf",
            data: base64,
          },
        },
      ],
    });

    const parsed = parseGeminiJson<unknown>(text);
    const curriculum = normalizeAiCurriculum(parsed);

    return NextResponse.json({ curriculum });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Curriculum generation failed.";
    const status = message.includes("GEMINI_API_KEY") ? 503 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
