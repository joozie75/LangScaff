"use client";

import { useState, useCallback, useEffect } from "react";
import { Direction, Segment } from "@/lib/types";

export interface HistoryEntry {
  id: string;
  text: string;
  direction: Direction;
  segments: Segment[];
  createdAt: number;
}

const STORAGE_KEY = "langscaff-history";
const MAX_ENTRIES = 20;

export function useHistory() {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setEntries(JSON.parse(stored));
    } catch {
      // ignore
    }
  }, []);

  const persist = useCallback((items: HistoryEntry[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, []);

  const addEntry = useCallback(
    (text: string, direction: Direction, segments: Segment[]) => {
      setEntries((prev) => {
        // Dedupe by text+direction
        const filtered = prev.filter(
          (e) => !(e.text === text && e.direction === direction)
        );
        const entry: HistoryEntry = {
          id: Date.now().toString(36),
          text,
          direction,
          segments,
          createdAt: Date.now(),
        };
        const next = [entry, ...filtered].slice(0, MAX_ENTRIES);
        persist(next);
        return next;
      });
    },
    [persist]
  );

  const removeEntry = useCallback(
    (id: string) => {
      setEntries((prev) => {
        const next = prev.filter((e) => e.id !== id);
        persist(next);
        return next;
      });
    },
    [persist]
  );

  return { entries, addEntry, removeEntry };
}
