"use client";

import { useState, useCallback, useEffect } from "react";
import {
  FamiliarityStore,
  FamiliarityRating,
  WordFamiliarity,
} from "@/lib/types";
import { LOCAL_STORAGE_KEY } from "@/lib/constants";

export function useWordFamiliarity() {
  const [familiarity, setFamiliarity] = useState<FamiliarityStore>({});

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        setFamiliarity(JSON.parse(stored));
      }
    } catch {
      // Ignore parse errors
    }
  }, []);

  // Persist to localStorage whenever familiarity changes
  const persist = useCallback((store: FamiliarityStore) => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(store));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const rateWord = useCallback(
    (word: string, rating: FamiliarityRating) => {
      setFamiliarity((prev) => {
        const entry: WordFamiliarity = {
          word,
          rating,
          updatedAt: Date.now(),
        };
        const next = { ...prev, [word]: entry };
        persist(next);
        return next;
      });
    },
    [persist]
  );

  const clearRating = useCallback(
    (word: string) => {
      setFamiliarity((prev) => {
        const next = { ...prev };
        delete next[word];
        persist(next);
        return next;
      });
    },
    [persist]
  );

  const stats = {
    known: Object.values(familiarity).filter((w) => w.rating === "known")
      .length,
    learning: Object.values(familiarity).filter(
      (w) => w.rating === "learning"
    ).length,
    hard: Object.values(familiarity).filter((w) => w.rating === "hard").length,
    total: Object.keys(familiarity).length,
  };

  return { familiarity, rateWord, clearRating, stats };
}
