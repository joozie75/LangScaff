export type Direction = "en-to-zh" | "zh-to-en" | "en-to-es" | "es-to-en";

export type TargetLanguage = "zh" | "es";

export interface TranslationSegment {
  /** Original text as it appears in the source */
  original: string;
  /** Target language text (Chinese characters or Spanish word) */
  targetText: string;
  /** Pronunciation guide (pinyin for Chinese, IPA/phonetic for Spanish) */
  pronunciation: string;
  /** English definition / translation */
  definition: string;
  /** Difficulty level 1-7 (HSK for Chinese, CEFR-mapped for Spanish) */
  level: number;
  /** Whether this is a content word (noun, verb, adj, adv) vs function word */
  isContentWord: boolean;
  /** Lemma / dictionary form (infinitive for verbs, singular for nouns) */
  lemma?: string;
  /** Pre-computed frequency rank (1 = most common). Set server-side. */
  freqRank?: number;
}

export interface PassthroughSegment {
  /** Literal text (spaces, punctuation) to pass through unchanged */
  text: string;
}

export type Segment =
  | { type: "translatable"; data: TranslationSegment }
  | { type: "passthrough"; data: PassthroughSegment };

export interface TranslationResponse {
  segments: Segment[];
}

export type FamiliarityRating = "known" | "learning" | "hard";

export interface WordFamiliarity {
  word: string;
  rating: FamiliarityRating;
  updatedAt: number;
}

export interface FamiliarityStore {
  [word: string]: WordFamiliarity;
}

export interface ReplacementDecision {
  segment: Segment;
  /** Whether to show the translated/scaffolded version of this word */
  showTranslation: boolean;
  replacementScore: number;
}

/** Helper to get the target language from a direction */
export function getTargetLanguage(direction: Direction): TargetLanguage {
  if (direction === "en-to-zh" || direction === "zh-to-en") return "zh";
  return "es";
}

/** Whether the source language is English */
export function isSourceEnglish(direction: Direction): boolean {
  return direction === "en-to-zh" || direction === "en-to-es";
}
