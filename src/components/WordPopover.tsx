"use client";

import { useState, useRef } from "react";
import { TranslationSegment, FamiliarityRating, Direction, getTargetLanguage } from "@/lib/types";

interface WordPopoverProps {
  data: TranslationSegment;
  direction: Direction;
  currentRating?: FamiliarityRating;
  onRate: (word: string, rating: FamiliarityRating) => void;
  detailMode?: boolean;
  onSelect?: (data: TranslationSegment) => void;
  children: React.ReactNode;
}

const ratingButtons: {
  rating: FamiliarityRating;
  label: string;
  color: string;
}[] = [
  {
    rating: "known",
    label: "Know it",
    color: "bg-green-100 text-green-700 hover:bg-green-200",
  },
  {
    rating: "learning",
    label: "Learning",
    color: "bg-amber-100 text-amber-700 hover:bg-amber-200",
  },
  {
    rating: "hard",
    label: "Hard",
    color: "bg-red-100 text-red-700 hover:bg-red-200",
  },
];

export default function WordPopover({
  data,
  direction,
  currentRating,
  onRate,
  detailMode,
  onSelect,
  children,
}: WordPopoverProps) {
  const [open, setOpen] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lang = getTargetLanguage(direction);

  const show = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (detailMode) {
      onSelect?.(data);
    } else {
      setOpen(true);
    }
  };

  const hide = () => {
    if (!detailMode) {
      timeoutRef.current = setTimeout(() => setOpen(false), 200);
    }
  };

  const levelLabel = lang === "zh"
    ? `HSK ${data.level}`
    : `Level ${data.level}`;

  return (
    <span
      className="relative inline"
      onMouseEnter={show}
      onMouseLeave={hide}
    >
      {children}
      {!detailMode && open && (
        <span
          className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50"
          onMouseEnter={show}
          onMouseLeave={hide}
        >
          <span className="block bg-white rounded-xl shadow-lg border border-gray-200 p-4 w-64">
            <span className="block space-y-3">
              <span className="block text-center">
                <span className="block text-3xl font-medium text-gray-900">
                  {data.targetText}
                </span>
                {data.pronunciation && (
                  <span className="block text-sm text-blue-600 mt-1">
                    {data.pronunciation}
                  </span>
                )}
              </span>

              <span className="block border-t border-gray-100 pt-2 space-y-1">
                <span className="block text-sm text-gray-700">
                  {data.definition}
                </span>
                <span className="block text-xs text-gray-400">
                  {levelLabel}
                  {data.original !== data.targetText && (
                    <> &middot; &ldquo;{data.original}&rdquo;</>
                  )}
                </span>
              </span>

              <span className="flex gap-2">
                {ratingButtons.map(({ rating, label, color }) => (
                  <button
                    key={rating}
                    onClick={(e) => {
                      e.stopPropagation();
                      onRate(data.targetText, rating);
                    }}
                    className={`flex-1 text-xs font-medium py-1.5 rounded-lg transition ${color} ${
                      currentRating === rating
                        ? "ring-2 ring-offset-1 ring-current"
                        : ""
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </span>
            </span>
          </span>
          <span className="absolute top-full left-1/2 -translate-x-1/2 -mt-px">
            <span className="block w-3 h-3 bg-white border-b border-r border-gray-200 rotate-45 -translate-y-1.5" />
          </span>
        </span>
      )}
    </span>
  );
}
