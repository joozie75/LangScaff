/**
 * Server-only frequency lookup. This file imports the large JSON freq tables
 * and should NOT be imported from client-side code.
 */
import { Segment, Direction, getTargetLanguage } from "./types";
import { MAX_FREQ_RANK } from "./constants";
import zhFreq from "./freq-zh.json";
import esFreq from "./freq-es.json";
import zhCharFreq from "./charfreq-zh.json";

const FREQ_TABLES: Record<string, Record<string, number>> = {
  zh: zhFreq,
  es: esFreq,
};

const CHAR_FREQ_TABLES: Record<string, Record<string, number>> = {
  zh: zhCharFreq,
};

/**
 * Get the frequency rank for a word, with lemma and character fallbacks.
 */
function getFreqRank(
  word: string | undefined,
  lang: string,
  lemma?: string
): number {
  if (!word) return MAX_FREQ_RANK + 1;

  const freqTable = FREQ_TABLES[lang];
  if (!freqTable) return MAX_FREQ_RANK + 1;

  // Exact word match
  const exact = freqTable[word] ?? freqTable[word.toLowerCase()];
  if (exact !== undefined) return exact;

  // Lemma fallback
  if (lemma) {
    const lemmaRank = freqTable[lemma] ?? freqTable[lemma.toLowerCase()];
    if (lemmaRank !== undefined) return lemmaRank;
  }

  // Multi-word fallback: use the rarest individual word's rank
  if (word.includes(" ")) {
    const parts = word.split(" ");
    const ranks = parts
      .map((p) => freqTable[p] ?? freqTable[p.toLowerCase()])
      .filter((r): r is number => r !== undefined);
    if (ranks.length > 0) return Math.max(...ranks);
  }

  // Character-level fallback for Chinese
  const charTable = CHAR_FREQ_TABLES[lang];
  if (charTable) {
    const chars = Array.from(word);
    if (chars.length > 1) {
      const charRanks = chars
        .map((c) => charTable[c])
        .filter((r): r is number => r !== undefined);
      if (charRanks.length > 0) {
        return Math.max(...charRanks);
      }
    }
  }

  return MAX_FREQ_RANK + 1;
}

/**
 * Annotate segments with pre-computed frequency ranks.
 * Called server-side after parsing the TSV response.
 */
export function annotateFreqRanks(
  segments: Segment[],
  direction: Direction
): Segment[] {
  const lang = getTargetLanguage(direction);

  return segments.map((segment) => {
    if (segment.type !== "translatable") return segment;

    const rank = getFreqRank(
      segment.data.targetText,
      lang,
      segment.data.lemma
    );

    return {
      ...segment,
      data: {
        ...segment.data,
        freqRank: rank,
      },
    };
  });
}
