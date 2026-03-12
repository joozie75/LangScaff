import {
  Segment,
  Direction,
  FamiliarityStore,
  ReplacementDecision,
  isSourceEnglish,
  getTargetLanguage,
} from "./types";
import { MAX_FREQ_RANK } from "./constants";
import zhCoverage from "./coverage-zh.json";
import esCoverage from "./coverage-es.json";

const COVERAGE_TABLES: Record<string, number[]> = {
  zh: zhCoverage,
  es: esCoverage,
};

/** Simple deterministic hash for consistent fuzzy-zone behavior */
function simpleHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return Math.abs(hash);
}

/**
 * Get the rank cutoff and word count for a given coverage percentage.
 */
export function getCoverageInfo(
  coveragePct: number,
  lang: string
): { rankCutoff: number; wordCount: number } {
  const table = COVERAGE_TABLES[lang];
  if (!table) return { rankCutoff: 0, wordCount: 0 };
  const pct = Math.max(0, Math.min(100, Math.round(coveragePct)));
  const wordCount = table[pct] || 0;
  return { rankCutoff: wordCount, wordCount };
}

/**
 * Coverage-based replacement computation.
 *
 * Slider value (0-100) represents coverage %:
 * - For zh-to-en: "I know X% of Chinese text" → words within that
 *   coverage stay Chinese, the rest get English help
 * - For en-to-zh: "Show Chinese for X% coverage" → the most common
 *   Chinese words (up to X% coverage) replace English
 *
 * Uses pre-computed freqRank on each segment (set server-side).
 */
export function computeReplacements(
  segments: Segment[],
  sliderValue: number,
  familiarity: FamiliarityStore,
  direction: Direction
): ReplacementDecision[] {
  const srcIsEnglish = isSourceEnglish(direction);
  const lang = getTargetLanguage(direction);
  const { rankCutoff } = getCoverageInfo(sliderValue, lang);

  // Fuzzy zone: ±10% of the rank cutoff (at least ±5 ranks)
  const fuzzyWidth = Math.max(5, Math.round(rankCutoff * 0.1));

  return segments.map((segment) => {
    if (segment.type === "passthrough") {
      return { segment, showTranslation: false, replacementScore: 0 };
    }

    const { data } = segment;

    // Check user familiarity overrides
    const userRating = familiarity[data.targetText];
    if (userRating) {
      if (userRating.rating === "known") {
        return {
          segment,
          showTranslation: srcIsEnglish,
          replacementScore: 1,
        };
      }
      if (userRating.rating === "hard") {
        return {
          segment,
          showTranslation: !srcIsEnglish,
          replacementScore: MAX_FREQ_RANK,
        };
      }
    }

    const rank = data.freqRank ?? MAX_FREQ_RANK + 1;

    // "learning" boost: treat word as slightly more common (lower rank)
    const effectiveRank =
      userRating?.rating === "learning"
        ? Math.max(1, Math.round(rank * 0.7))
        : rank;

    // Determine if word is within the coverage zone
    if (effectiveRank <= rankCutoff - fuzzyWidth) {
      // Clearly within coverage (common word)
      return {
        segment,
        showTranslation: srcIsEnglish,
        replacementScore: effectiveRank,
      };
    }

    if (effectiveRank > rankCutoff + fuzzyWidth) {
      // Clearly outside coverage (rare word)
      return {
        segment,
        showTranslation: !srcIsEnglish,
        replacementScore: effectiveRank,
      };
    }

    // Fuzzy zone: gradually transition
    const hash = simpleHash(data.original + data.targetText);
    const hashNormalized = (hash % 100) / 100;
    const position =
      (effectiveRank - (rankCutoff - fuzzyWidth)) / (2 * fuzzyWidth);
    const isOutside = hashNormalized < position;

    return {
      segment,
      showTranslation: srcIsEnglish ? !isOutside : isOutside,
      replacementScore: effectiveRank,
    };
  });
}
