"use client";

import { TranslationSegment, FamiliarityRating, Direction, getTargetLanguage } from "@/lib/types";

interface WordDetailPanelProps {
  data: TranslationSegment | null;
  direction: Direction;
  currentRating?: FamiliarityRating;
  onRate: (word: string, rating: FamiliarityRating) => void;
}

const ratingButtons: {
  rating: FamiliarityRating;
  label: string;
  color: string;
}[] = [
  { rating: "known", label: "Know it", color: "bg-green-100 text-green-700 hover:bg-green-200" },
  { rating: "learning", label: "Learning", color: "bg-amber-100 text-amber-700 hover:bg-amber-200" },
  { rating: "hard", label: "Hard", color: "bg-red-100 text-red-700 hover:bg-red-200" },
];

export default function WordDetailPanel({
  data,
  direction,
  currentRating,
  onRate,
}: WordDetailPanelProps) {
  const lang = getTargetLanguage(direction);
  const levelLabel = lang === "zh" ? "HSK" : "Level";

  if (!data) {
    return (
      <div className="h-14 flex items-center justify-center text-sm text-gray-400">
        Hover any word to see details
      </div>
    );
  }

  return (
    <div className="h-14 flex items-center gap-6">
      <div className="text-center min-w-[80px]">
        <div className="text-2xl font-medium text-gray-900">
          {data.targetText}
        </div>
        {data.pronunciation && (
          <div className="text-sm text-blue-600">{data.pronunciation}</div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="text-sm text-gray-700">{data.definition}</div>
        <div className="text-xs text-gray-400">
          {levelLabel} {data.level}
          {data.original !== data.targetText && (
            <> &middot; &ldquo;{data.original}&rdquo;</>
          )}
        </div>
      </div>

      <div className="flex gap-2">
        {ratingButtons.map(({ rating, label, color }) => (
          <button
            key={rating}
            onClick={() => onRate(data.targetText, rating)}
            className={`text-xs font-medium px-3 py-1.5 rounded-lg transition ${color} ${
              currentRating === rating ? "ring-2 ring-offset-1 ring-current" : ""
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
