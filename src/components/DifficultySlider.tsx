"use client";

import { Direction, isSourceEnglish, getTargetLanguage } from "@/lib/types";
import { getCoverageInfo } from "@/lib/difficulty";

interface DifficultySliderProps {
  value: number;
  direction: Direction;
  onChange: (value: number) => void;
}

export default function DifficultySlider({
  value,
  direction,
  onChange,
}: DifficultySliderProps) {
  const srcEn = isSourceEnglish(direction);
  const lang = getTargetLanguage(direction);
  const langName = lang === "zh" ? "Chinese" : "Spanish";

  const { wordCount } = getCoverageInfo(value, lang);

  const label = srcEn
    ? `${langName} Exposure`
    : `${langName} You Know`;

  const leftDesc = srcEn ? "Less" : "Less";
  const rightDesc = srcEn ? "More" : "More";

  const coverageLabel =
    value === 0
      ? "0%"
      : `${value}% (~${wordCount.toLocaleString()} words)`;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label
          htmlFor="difficulty"
          className="text-sm font-medium text-gray-700"
        >
          {label}
        </label>
        <span className="text-sm text-gray-500">{coverageLabel}</span>
      </div>
      <input
        type="range"
        id="difficulty"
        min={0}
        max={100}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
      />
      <div className="flex justify-between text-xs text-gray-400">
        <span>{leftDesc}</span>
        <span>{rightDesc}</span>
      </div>
    </div>
  );
}
