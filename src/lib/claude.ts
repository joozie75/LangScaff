import Anthropic from "@anthropic-ai/sdk";
import { Direction, Segment, TranslationResponse, isSourceEnglish } from "./types";
import { buildTranslationPrompt } from "./prompt";

const anthropic = new Anthropic();

/** Parse the compact TSV response from Claude into segments */
function parseTSV(raw: string, direction: Direction): Segment[] {
  const segments: Segment[] = [];
  const lines = raw.split("\n");
  const srcEnglish = isSourceEnglish(direction);

  for (const line of lines) {
    if (line === "") continue;

    const parts = line.split("\t");

    if (parts.length === 1) {
      // Passthrough: punctuation, space, whitespace
      segments.push({ type: "passthrough", data: { text: parts[0] } });
    } else if (srcEnglish && parts.length >= 6) {
      // en-to-X: original \t targetText \t pronunciation \t definition \t level \t c [\t lemma]
      const [original, targetText, pronunciation, definition, level, c, lemma] = parts;
      segments.push({
        type: "translatable",
        data: {
          original,
          targetText,
          pronunciation,
          definition,
          level: parseInt(level) || 7,
          isContentWord: c === "1",
          lemma: lemma || undefined,
        },
      });
    } else if (!srcEnglish && parts.length >= 5) {
      // X-to-en: word \t pronunciation \t definition \t level \t c [\t lemma]
      const [word, pronunciation, definition, level, c, lemma] = parts;
      segments.push({
        type: "translatable",
        data: {
          original: word,
          targetText: word,
          pronunciation,
          definition,
          level: parseInt(level) || 7,
          isContentWord: c === "1",
          lemma: lemma || undefined,
        },
      });
    } else {
      // Fallback: treat as passthrough
      segments.push({ type: "passthrough", data: { text: line } });
    }
  }

  return segments;
}

export async function translateText(
  text: string,
  direction: Direction
): Promise<TranslationResponse> {
  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 8192,
    messages: [
      {
        role: "user",
        content: buildTranslationPrompt(text, direction),
      },
    ],
  });

  const content = message.content[0];
  if (content.type !== "text") {
    throw new Error("Unexpected response type from Claude API");
  }

  if (message.stop_reason === "max_tokens") {
    console.warn("Response was truncated, parsing what we got");
  }

  // Strip any markdown code fences
  let raw = content.text.trim();
  if (raw.startsWith("```")) {
    raw = raw.replace(/^```(?:\w*)\s*\n?/, "").replace(/\n?\s*```$/, "");
  }

  const segments = parseTSV(raw, direction);

  if (segments.length === 0) {
    console.error("No segments parsed. Raw response:", content.text);
    throw new Error("Failed to parse translation. Please try again.");
  }

  // Validate reconstruction
  const reconstructed = segments
    .map((s) => (s.type === "translatable" ? s.data.original : s.data.text))
    .join("");

  if (reconstructed !== text) {
    console.warn(
      "Segment reconstruction mismatch.\nExpected:",
      JSON.stringify(text),
      "\nGot:",
      JSON.stringify(reconstructed)
    );
  }

  return { segments };
}
