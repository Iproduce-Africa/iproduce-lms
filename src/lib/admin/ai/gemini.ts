import { GoogleGenAI } from "@google/genai";
import {
  GEMINI_MAX_ATTEMPTS_PER_MODEL,
  GEMINI_MODELS,
  GEMINI_RETRY_BASE_MS,
} from "@/lib/admin/ai/constants";

function getApiKey() {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) {
    throw new Error(
      "GEMINI_API_KEY is not configured. Add it to your server environment.",
    );
  }
  return key;
}

export function createGeminiClient() {
  return new GoogleGenAI({ apiKey: getApiKey() });
}

export type GeminiContentPart =
  | { text: string }
  | { inlineData: { mimeType: string; data: string } };

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  try {
    return JSON.stringify(error);
  } catch {
    return "Unknown Gemini error";
  }
}

function isRetryableCapacityError(error: unknown) {
  const message = getErrorMessage(error).toLowerCase();
  return (
    message.includes("high demand") ||
    message.includes("unavailable") ||
    message.includes('"code":503') ||
    message.includes("status code 503") ||
    message.includes("resource_exhausted") ||
    message.includes('"code":429') ||
    message.includes("status code 429") ||
    message.includes("try again later")
  );
}

export interface GeminiTurn {
  role: "user" | "model";
  parts: GeminiContentPart[];
}

/**
 * Core Gemini call with the shared resilience strategy: retries on
 * temporary capacity errors and falls back across models.
 */
async function generateGeminiContents({
  systemInstruction,
  contents,
  json,
}: {
  systemInstruction: string;
  contents: GeminiTurn[];
  json: boolean;
}): Promise<string> {
  const ai = createGeminiClient();
  let lastError: unknown;

  for (const model of GEMINI_MODELS) {
    for (let attempt = 1; attempt <= GEMINI_MAX_ATTEMPTS_PER_MODEL; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents,
          config: {
            systemInstruction,
            ...(json ? { responseMimeType: "application/json" } : {}),
          },
        });

        const text = response.text?.trim();
        if (!text) {
          throw new Error("Gemini returned an empty response.");
        }

        return text;
      } catch (error) {
        lastError = error;

        if (!isRetryableCapacityError(error)) {
          throw error instanceof Error
            ? error
            : new Error(getErrorMessage(error));
        }

        const canRetryThisModel = attempt < GEMINI_MAX_ATTEMPTS_PER_MODEL;
        if (canRetryThisModel) {
          await sleep(GEMINI_RETRY_BASE_MS * attempt);
        }
      }
    }
  }

  throw new Error(
    `Gemini is busy right now. ${getErrorMessage(lastError)} Please try again in a moment.`,
  );
}

/**
 * Single-turn call: returns raw response text. Expects JSON when
 * `json` is set (responseMimeType application/json).
 */
export async function generateGeminiText({
  systemInstruction,
  parts,
  json = false,
}: {
  systemInstruction: string;
  parts: GeminiContentPart[];
  json?: boolean;
}): Promise<string> {
  return generateGeminiContents({
    systemInstruction,
    contents: [{ role: "user", parts }],
    json,
  });
}

/** Multi-turn chat call for conversational features (e.g. support chat). */
export async function generateGeminiChat({
  systemInstruction,
  turns,
}: {
  systemInstruction: string;
  turns: GeminiTurn[];
}): Promise<string> {
  return generateGeminiContents({
    systemInstruction,
    contents: turns,
    json: false,
  });
}

export function parseGeminiJson<T>(text: string): T {
  const trimmed = text.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)```$/i);
  const payload = fenced ? fenced[1].trim() : trimmed;

  try {
    return JSON.parse(payload) as T;
  } catch {
    throw new Error("Gemini returned invalid JSON.");
  }
}
