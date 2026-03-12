"use client";

import {
  Segment,
  TranslationSegment,
  Direction,
  FamiliarityStore,
  FamiliarityRating,
  ReplacementDecision,
  isSourceEnglish,
} from "@/lib/types";
import { computeReplacements } from "@/lib/difficulty";
import ScaffoldedWord from "./ChineseWord";

interface MixedTextRendererProps {
  segments: Segment[];
  difficulty: number;
  direction: Direction;
  familiarity: FamiliarityStore;
  showPronunciation: boolean;
  allNative: boolean;
  detailMode?: boolean;
  onRate: (word: string, rating: FamiliarityRating) => void;
  onSelectWord?: (data: TranslationSegment) => void;
}

/** Check if a decision renders as English (Latin) text */
function rendersAsEnglish(d: ReplacementDecision, direction: Direction): boolean {
  if (d.segment.type !== "translatable") return false;
  const srcEn = isSourceEnglish(direction);
  if (!srcEn) return d.showTranslation;   // showing English definition
  return !d.showTranslation;               // showing original English
}

/** Check if a decision renders in the target language */
function rendersAsTarget(d: ReplacementDecision, direction: Direction): boolean {
  if (d.segment.type !== "translatable") return false;
  return !rendersAsEnglish(d, direction);
}

/** Check if a decision renders as Latin text (English, Spanish, or pinyin) */
function rendersAsLatin(
  d: ReplacementDecision,
  direction: Direction,
  showPronunciation: boolean
): boolean {
  if (d.segment.type !== "translatable") return false;
  if (rendersAsEnglish(d, direction)) return true;
  // Spanish is always Latin script
  if (direction === "en-to-es" || direction === "es-to-en") return true;
  // Chinese with pronunciation mode = Latin
  if (showPronunciation && rendersAsTarget(d, direction)) return true;
  return false;
}

function needsSpaceBefore(
  prev: ReplacementDecision | undefined,
  curr: ReplacementDecision,
  direction: Direction,
  showPronunciation: boolean
): boolean {
  if (!prev) return false;
  if (prev.segment.type !== "translatable" || curr.segment.type !== "translatable") return false;

  const prevLatin = rendersAsLatin(prev, direction, showPronunciation);
  const currLatin = rendersAsLatin(curr, direction, showPronunciation);
  const prevNonLatin = rendersAsTarget(prev, direction) && !prevLatin;
  const currNonLatin = rendersAsTarget(curr, direction) && !currLatin;

  if (prevLatin && currLatin) return true;
  if (prevLatin && currNonLatin) return true;
  if (prevNonLatin && currLatin) return true;

  return false;
}

export default function MixedTextRenderer({
  segments,
  difficulty,
  direction,
  familiarity,
  showPronunciation,
  allNative,
  detailMode,
  onRate,
  onSelectWord,
}: MixedTextRendererProps) {
  const decisions = computeReplacements(
    segments,
    difficulty,
    familiarity,
    direction
  );

  const srcEn = isSourceEnglish(direction);
  const translatedCount = decisions.filter(
    (d) => d.segment.type === "translatable" && d.showTranslation
  ).length;
  const totalTranslatable = decisions.filter(
    (d) => d.segment.type === "translatable"
  ).length;

  const langName = direction.includes("zh") ? "Chinese" : "Spanish";
  const statusLabel = srcEn
    ? `${translatedCount}/${totalTranslatable} words shown in ${langName}`
    : `${translatedCount}/${totalTranslatable} words scaffolded with English`;

  return (
    <div>
      <div className="text-xs text-gray-400 mb-3">{statusLabel}</div>
      <div className="text-lg leading-relaxed tracking-wide">
        {decisions.map((decision, i) => {
          const { segment } = decision;
          // allNative: for X-to-en, no translations (keep native); for en-to-X, all translations
          const showTranslation = allNative
            ? srcEn
            : decision.showTranslation;
          const effectiveDecision = { ...decision, showTranslation };
          const prev = i > 0 ? decisions[i - 1] : undefined;
          const prevEffective = prev
            ? { ...prev, showTranslation: allNative ? srcEn : prev.showTranslation }
            : undefined;
          const spacer = needsSpaceBefore(prevEffective, effectiveDecision, direction, showPronunciation) ? " " : "";

          if (segment.type === "passthrough") {
            const text = segment.data.text;
            return (
              <span key={i}>
                {text === "\n" ? <br /> : text}
              </span>
            );
          }

          return (
            <span key={i}>
              {spacer}
              <ScaffoldedWord
                data={segment.data}
                showTranslation={showTranslation}
                direction={direction}
                showPronunciation={showPronunciation}
                currentRating={familiarity[segment.data.targetText]?.rating}
                detailMode={detailMode}
                onRate={onRate}
                onSelectWord={onSelectWord}
              />
            </span>
          );
        })}
      </div>
    </div>
  );
}
