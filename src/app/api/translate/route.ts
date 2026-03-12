import { NextRequest, NextResponse } from "next/server";
import { translateText } from "@/lib/claude";
import { annotateFreqRanks } from "@/lib/freq-lookup";
import { Direction, TranslationResponse } from "@/lib/types";
import { createHash } from "crypto";
import { readFileSync, writeFileSync, mkdirSync } from "fs";
import { join } from "path";

const CACHE_DIR = join(process.cwd(), ".cache", "translations");

function getCacheKey(text: string, direction: string): string {
  return createHash("sha256").update(`${direction}:${text}`).digest("hex");
}

function readCache(key: string): TranslationResponse | null {
  try {
    const data = readFileSync(join(CACHE_DIR, `${key}.json`), "utf8");
    return JSON.parse(data);
  } catch {
    return null;
  }
}

function writeCache(key: string, data: TranslationResponse): void {
  try {
    mkdirSync(CACHE_DIR, { recursive: true });
    writeFileSync(join(CACHE_DIR, `${key}.json`), JSON.stringify(data));
  } catch {
    // non-fatal
  }
}

const VALID_DIRECTIONS: Direction[] = ["en-to-zh", "zh-to-en", "en-to-es", "es-to-en"];

export async function POST(request: NextRequest) {
  try {
    const { text, direction } = await request.json();

    if (!text || typeof text !== "string") {
      return NextResponse.json(
        { error: "Missing or invalid 'text' field" },
        { status: 400 }
      );
    }

    if (text.length > 5000) {
      return NextResponse.json(
        { error: "Text too long. Maximum 5000 characters." },
        { status: 400 }
      );
    }

    const dir: Direction = VALID_DIRECTIONS.includes(direction)
      ? direction
      : "zh-to-en";

    const cacheKey = getCacheKey(text, dir);
    const cached = readCache(cacheKey);
    if (cached) {
      console.log("Cache hit for", dir, "text length:", text.length);
      return NextResponse.json(cached);
    }

    const result = await translateText(text, dir);
    // Annotate with frequency ranks server-side (avoids shipping large freq tables to client)
    const annotated: TranslationResponse = {
      segments: annotateFreqRanks(result.segments, dir),
    };
    writeCache(cacheKey, annotated);
    return NextResponse.json(annotated);
  } catch (error) {
    console.error("Translation error:", error);
    const message =
      error instanceof Error ? error.message : "Translation failed";
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
