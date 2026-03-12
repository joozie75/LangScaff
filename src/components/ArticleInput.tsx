"use client";

import { useState } from "react";
import { Direction } from "@/lib/types";

interface ArticleInputProps {
  direction: Direction;
  onDirectionChange: (direction: Direction) => void;
  onSubmit: (text: string) => void;
  isLoading: boolean;
}

const SAMPLES: Record<Direction, string> = {
  "en-to-zh": `The cat sat on the warm windowsill and watched the birds fly across the blue sky. She was a very old cat, but she still loved to play with small toys.`,
  "zh-to-en": `小猫坐在温暖的窗台上，看着鸟儿飞过蓝蓝的天空。她是一只很老的猫，但她仍然喜欢玩小玩具。每天早上，她的主人都会给她新鲜的水和美味的食物。`,
  "en-to-es": `The cat sat on the warm windowsill and watched the birds fly across the blue sky. She was a very old cat, but she still loved to play with small toys.`,
  "es-to-en": `El gato se sentó en el alféizar cálido y observó los pájaros volar por el cielo azul. Era un gato muy viejo, pero todavía le encantaba jugar con juguetes pequeños. Cada mañana, su dueño le daba agua fresca y comida deliciosa.`,
};

const DIRECTION_OPTIONS: { value: Direction; label: string }[] = [
  { value: "zh-to-en", label: "Chinese → English" },
  { value: "en-to-zh", label: "English → Chinese" },
  { value: "es-to-en", label: "Spanish → English" },
  { value: "en-to-es", label: "English → Spanish" },
];

const PLACEHOLDERS: Record<Direction, string> = {
  "en-to-zh": "Enter or paste English text here...",
  "zh-to-en": "在这里输入或粘贴中文文章...",
  "en-to-es": "Enter or paste English text here...",
  "es-to-en": "Escriba o pegue texto en español aquí...",
};

export default function ArticleInput({
  direction,
  onDirectionChange,
  onSubmit,
  isLoading,
}: ArticleInputProps) {
  const [text, setText] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (trimmed) onSubmit(trimmed);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Direction selector */}
      <div className="grid grid-cols-2 gap-1 rounded-lg bg-gray-100 p-1">
        {DIRECTION_OPTIONS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            onClick={() => {
              onDirectionChange(value);
              setText("");
            }}
            className={`text-sm font-medium py-2 rounded-md transition ${
              direction === value
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div>
        <textarea
          id="article-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={8}
          maxLength={5000}
          placeholder={PLACEHOLDERS[direction]}
          className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition resize-y"
        />
        <div className="flex items-center justify-between mt-1">
          <span className="text-xs text-gray-400">
            {text.length}/5000 characters
          </span>
          <button
            type="button"
            onClick={() => setText(SAMPLES[direction])}
            className="text-xs text-blue-500 hover:text-blue-700 underline"
          >
            Use sample text
          </button>
        </div>
      </div>
      <button
        type="submit"
        disabled={!text.trim() || isLoading}
        className="w-full rounded-lg bg-blue-600 px-4 py-3 text-white font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition"
      >
        {isLoading ? (
          <span className="flex items-center justify-center gap-2">
            <svg
              className="animate-spin h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
            Analyzing with Claude...
          </span>
        ) : (
          "Create Scaffolded Text"
        )}
      </button>
    </form>
  );
}
