import { NextResponse } from "next/server";
import { requireAiCoursesAccess } from "@/lib/admin/ai/auth";
import {
  DEFAULT_QUIZ_QUESTION_COUNT,
  MAX_QUIZ_QUESTION_COUNT,
  MAX_QUIZ_SOURCE_LESSONS,
  MIN_QUIZ_QUESTION_COUNT,
} from "@/lib/admin/ai/constants";
import {
  generateGeminiText,
  parseGeminiJson,
  type GeminiContentPart,
} from "@/lib/admin/ai/gemini";
import {
  fetchLessonAttachments,
  isReadableAssetUrl,
} from "@/lib/admin/ai/lesson-attachments";
import { normalizeAiQuizQuestions, stripHtml } from "@/lib/admin/ai/normalize";
import {
  buildModuleQuizUserPrompt,
  QUIZ_SYSTEM_PROMPT,
  type QuizSourceLesson,
} from "@/lib/admin/ai/prompts";

export const runtime = "nodejs";
// Downloading lesson files and letting Gemini read them takes longer than a
// text-only prompt; matches the curriculum route's budget.
export const maxDuration = 120;

interface SourceLesson extends QuizSourceLesson {
  assetUrl: string;
  videoUrl: string;
}

/**
 * One line telling the model where the rest of the lesson lives. Links we
 * cannot read are still named: the title of a video URL is a real signal, and
 * it stops the model inventing content the lesson never covered.
 */
function describeResource(lesson: SourceLesson, attachmentLabel?: string) {
  if (attachmentLabel) {
    return `Lesson file attached below as ${attachmentLabel} — read it as this lesson's material.`;
  }
  if (lesson.assetUrl) {
    return `Linked file (not readable here): ${lesson.assetUrl}`;
  }
  if (lesson.videoUrl) {
    return `Video lesson (transcript unavailable): ${lesson.videoUrl}`;
  }
  return undefined;
}

export async function POST(request: Request) {
  const auth = await requireAiCoursesAccess("quiz");
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json().catch(() => null);
    const courseTitle =
      typeof body?.courseTitle === "string" ? body.courseTitle : "";
    const moduleTitle =
      typeof body?.moduleTitle === "string" ? body.moduleTitle : "";

    // The quiz assesses the module, so every teaching lesson in it is source
    // material — the text they carry plus the files and links they point at.
    const lessons: SourceLesson[] = (
      Array.isArray(body?.lessons) ? body.lessons : []
    )
      .slice(0, MAX_QUIZ_SOURCE_LESSONS)
      .map((lesson: unknown) => {
        const entry = lesson as Record<string, unknown>;
        return {
          title: typeof entry?.title === "string" ? entry.title : "",
          type: typeof entry?.type === "string" ? entry.type : "lesson",
          content:
            typeof entry?.content === "string" ? stripHtml(entry.content) : "",
          assetUrl:
            typeof entry?.assetUrl === "string" ? entry.assetUrl.trim() : "",
          videoUrl:
            typeof entry?.videoUrl === "string" ? entry.videoUrl.trim() : "",
        };
      })
      .filter(
        (lesson: SourceLesson) =>
          lesson.title.trim() ||
          lesson.content.trim() ||
          lesson.assetUrl ||
          lesson.videoUrl,
      );

    let questionCount = DEFAULT_QUIZ_QUESTION_COUNT;
    if (typeof body?.questionCount === "number" && Number.isFinite(body.questionCount)) {
      questionCount = Math.round(body.questionCount);
    } else if (
      typeof body?.questionCount === "string" &&
      body.questionCount.trim()
    ) {
      const parsed = Number(body.questionCount);
      if (Number.isFinite(parsed)) questionCount = Math.round(parsed);
    }

    questionCount = Math.min(
      MAX_QUIZ_QUESTION_COUNT,
      Math.max(MIN_QUIZ_QUESTION_COUNT, questionCount),
    );

    if (lessons.length === 0) {
      return NextResponse.json(
        {
          error:
            "Add lessons with titles or content to this module so the quiz can be grounded.",
        },
        { status: 400 },
      );
    }

    // Download the lesson files first: what comes back decides whether a
    // lesson is described to the model as attached material or as a bare link.
    const attachments = await fetchLessonAttachments(
      lessons.flatMap((lesson, index) =>
        isReadableAssetUrl(lesson.assetUrl)
          ? [{ lessonIndex: index, lessonTitle: lesson.title, url: lesson.assetUrl }]
          : [],
      ),
    );

    const attachedByLesson = new Map(
      attachments.map((attachment) => [attachment.lessonIndex, attachment]),
    );

    const sourceLessons: QuizSourceLesson[] = lessons.map((lesson, index) => ({
      title: lesson.title,
      type: lesson.type,
      content: lesson.content,
      resource: describeResource(lesson, attachedByLesson.get(index)?.label),
    }));

    const parts: GeminiContentPart[] = [
      {
        text: buildModuleQuizUserPrompt({
          courseTitle,
          moduleTitle,
          lessons: sourceLessons,
          questionCount,
        }),
      },
    ];

    for (const attachment of attachments) {
      parts.push({
        text: `${attachment.label} — material for Lesson ${attachment.lessonIndex + 1} “${attachment.lessonTitle || "Untitled lesson"}”:`,
      });
      parts.push(attachment.part);
    }

    const text = await generateGeminiText({
      systemInstruction: QUIZ_SYSTEM_PROMPT,
      json: true,
      parts,
    });

    const parsed = parseGeminiJson<unknown>(text);
    const questions = normalizeAiQuizQuestions(parsed);

    if (questions.length === 0) {
      return NextResponse.json(
        { error: "Gemini did not return any quiz questions." },
        { status: 502 },
      );
    }

    return NextResponse.json({ questions });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Quiz generation failed.";
    const status = message.includes("GEMINI_API_KEY") ? 503 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
