"use client";

import { useState } from "react";
import { Segment, TranslationSegment, Direction, TranslationResponse, isSourceEnglish, getTargetLanguage } from "@/lib/types";
import { useWordFamiliarity } from "@/hooks/useWordFamiliarity";
import { useHistory, HistoryEntry } from "@/hooks/useHistory";
import Header from "@/components/Header";
import ArticleInput from "@/components/ArticleInput";
import DifficultySlider from "@/components/DifficultySlider";
import MixedTextRenderer from "@/components/MixedTextRenderer";
import WordDetailPanel from "@/components/WordDetailPanel";

const DIRECTION_LABELS: Record<Direction, string> = {
  "zh-to-en": "中→En",
  "en-to-zh": "En→中",
  "es-to-en": "Es→En",
  "en-to-es": "En→Es",
};

const DIRECTION_DESCRIPTIONS: Record<Direction, string> = {
  "zh-to-en": "Chinese → English scaffolding",
  "en-to-zh": "English → Chinese scaffolding",
  "es-to-en": "Spanish → English scaffolding",
  "en-to-es": "English → Spanish scaffolding",
};

export default function Home() {
  const [segments, setSegments] = useState<Segment[] | null>(null);
  const [direction, setDirection] = useState<Direction>("zh-to-en");
  const [activeDirection, setActiveDirection] = useState<Direction>("zh-to-en");
  const [difficulty, setDifficulty] = useState(50);
  const [allNative, setAllNative] = useState(false);
  const [showPronunciation, setShowPronunciation] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [detailMode, setDetailMode] = useState(true);
  const [selectedWord, setSelectedWord] = useState<TranslationSegment | null>(null);
  const { familiarity, rateWord, stats } = useWordFamiliarity();
  const { entries, addEntry, removeEntry } = useHistory();

  const targetLang = getTargetLanguage(activeDirection);
  const langName = targetLang === "zh" ? "Chinese" : "Spanish";
  const pronLabel = targetLang === "zh" ? "Pinyin" : "Pronunciation";

  const handleSubmit = async (text: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, direction }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Translation failed");
      }

      const data: TranslationResponse = await res.json();
      setSegments(data.segments);
      setActiveDirection(direction);
      addEntry(text, direction, data.segments);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoadHistory = (entry: HistoryEntry) => {
    setSegments(entry.segments);
    setActiveDirection(entry.direction);
    setDirection(entry.direction);
  };

  const handleReset = () => {
    setSegments(null);
    setError(null);
    setAllNative(false);
    setShowPronunciation(false);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header stats={stats} />

      <main className="flex-1 mx-auto w-full max-w-4xl px-4 py-8">
        {!segments ? (
          <div className="max-w-2xl mx-auto space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <ArticleInput
                direction={direction}
                onDirectionChange={setDirection}
                onSubmit={handleSubmit}
                isLoading={isLoading}
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 text-sm">
                {error}
              </div>
            )}

            {entries.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-sm font-medium text-gray-700 mb-3">
                  Recent texts
                </h2>
                <div className="space-y-2">
                  {entries.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-start gap-2 group"
                    >
                      <button
                        onClick={() => handleLoadHistory(entry)}
                        className="flex-1 text-left text-sm text-gray-600 hover:text-gray-900 p-2 rounded-lg hover:bg-gray-50 transition truncate"
                      >
                        <span className="text-xs text-gray-400 mr-2">
                          {DIRECTION_LABELS[entry.direction]}
                        </span>
                        {entry.text.slice(0, 80)}
                        {entry.text.length > 80 ? "..." : ""}
                      </button>
                      <button
                        onClick={() => removeEntry(entry.id)}
                        className="text-gray-300 hover:text-red-500 p-2 opacity-0 group-hover:opacity-100 transition"
                        title="Remove"
                      >
                        &times;
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-sm font-medium text-gray-700 mb-3">
                How it works
              </h2>
              <ol className="text-sm text-gray-500 space-y-2 list-decimal list-inside">
                <li>Paste text in the source language above</li>
                <li>Claude analyzes each word with translation and difficulty level</li>
                <li>Use the slider to control how many words get scaffolded</li>
                <li>Hover any word to see translation, pronunciation, and rate familiarity</li>
                <li>Your ratings persist and influence which words are shown</li>
              </ol>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button
                  onClick={handleReset}
                  className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1 transition"
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M10 19l-7-7m0 0l7-7m-7 7h18"
                    />
                  </svg>
                  New text
                </button>
                <span className="text-xs text-gray-400">
                  {DIRECTION_DESCRIPTIONS[activeDirection]}
                </span>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setDetailMode(!detailMode)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                    detailMode
                      ? "bg-gray-700 text-white hover:bg-gray-800"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                  title={detailMode ? "Switch to tooltips" : "Switch to detail panel"}
                >
                  {detailMode ? "Tooltips" : "Panel"}
                </button>
                <button
                  onClick={() => setShowPronunciation(!showPronunciation)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                    showPronunciation
                      ? "bg-indigo-600 text-white hover:bg-indigo-700"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {showPronunciation ? "Text" : pronLabel}
                </button>
                <button
                  onClick={() => setAllNative(!allNative)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                    allNative
                      ? "bg-blue-600 text-white hover:bg-blue-700"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {allNative ? "Scaffolded" : `All ${langName}`}
                </button>
              </div>
            </div>

            {!allNative && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <DifficultySlider
                  value={difficulty}
                  direction={activeDirection}
                  onChange={setDifficulty}
                />
              </div>
            )}

            {detailMode && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
                <WordDetailPanel
                  data={selectedWord}
                  direction={activeDirection}
                  currentRating={selectedWord ? familiarity[selectedWord.targetText]?.rating : undefined}
                  onRate={rateWord}
                />
              </div>
            )}

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <MixedTextRenderer
                segments={segments}
                difficulty={difficulty}
                allNative={allNative}
                direction={activeDirection}
                familiarity={familiarity}
                showPronunciation={showPronunciation}
                detailMode={detailMode}
                onRate={rateWord}
                onSelectWord={setSelectedWord}
              />
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-gray-200 bg-white py-4 text-center text-xs text-gray-400">
        Powered by Claude &middot; Hover any word for details
      </footer>
    </div>
  );
}
