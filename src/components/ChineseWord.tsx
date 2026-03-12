"use client";

import { TranslationSegment, FamiliarityRating, Direction, isSourceEnglish } from "@/lib/types";
import WordPopover from "./WordPopover";

interface ScaffoldedWordProps {
  data: TranslationSegment;
  showTranslation: boolean;
  direction: Direction;
  showPronunciation: boolean;
  currentRating?: FamiliarityRating;
  detailMode?: boolean;
  onRate: (word: string, rating: FamiliarityRating) => void;
  onSelectWord?: (data: TranslationSegment) => void;
}

export default function ScaffoldedWord({
  data,
  showTranslation,
  direction,
  showPronunciation,
  currentRating,
  detailMode,
  onRate,
  onSelectWord,
}: ScaffoldedWordProps) {
  const srcEnglish = isSourceEnglish(direction);

  // Determine display text
  let displayText: string;

  if (!showTranslation) {
    // Showing original (source language)
    if (showPronunciation && !srcEnglish) {
      // Source is foreign, user wants pronunciation
      displayText = data.pronunciation || data.original;
    } else {
      displayText = data.original;
    }
  } else {
    // Showing translation
    if (srcEnglish) {
      // Translation is target language
      displayText = showPronunciation ? (data.pronunciation || data.targetText) : data.targetText;
    } else {
      // Translation is English definition
      displayText = data.definition;
    }
  }

  const isShowingTargetLang =
    (srcEnglish && showTranslation) || (!srcEnglish && !showTranslation);

  const pronStyle = showPronunciation && isShowingTargetLang
    ? "italic text-indigo-700"
    : "";

  if (!showTranslation) {
    return (
      <WordPopover data={data} direction={direction} currentRating={currentRating} onRate={onRate} detailMode={detailMode} onSelect={onSelectWord}>
        <span className={`cursor-default hover:underline hover:decoration-dotted hover:decoration-gray-400 transition ${pronStyle}`}>
          {displayText}
        </span>
      </WordPopover>
    );
  }

  return (
    <WordPopover data={data} direction={direction} currentRating={currentRating} onRate={onRate} detailMode={detailMode} onSelect={onSelectWord}>
      <span
        className={`cursor-default transition-all duration-300 rounded px-0.5 -mx-0.5 ${pronStyle} ${
          srcEnglish ? "hover:bg-blue-100" : "hover:bg-purple-100"
        } ${
          currentRating === "known"
            ? "text-green-700 bg-green-50"
            : currentRating === "hard"
            ? "text-red-700 bg-red-50"
            : currentRating === "learning"
            ? "text-amber-700 bg-amber-50"
            : srcEnglish
            ? "text-blue-700 bg-blue-50/50"
            : "text-purple-700 bg-purple-50/50"
        }`}
      >
        {displayText}
      </span>
    </WordPopover>
  );
}
