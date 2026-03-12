import { Direction } from "./types";

export function buildTranslationPrompt(
  text: string,
  direction: Direction
): string {
  switch (direction) {
    case "en-to-zh": return buildEnToZhPrompt(text);
    case "zh-to-en": return buildZhToEnPrompt(text);
    case "en-to-es": return buildEnToEsPrompt(text);
    case "es-to-en": return buildEsToEnPrompt(text);
  }
}

function buildEnToZhPrompt(text: string): string {
  return `Translate each word in this English text to simplified Chinese. Return a compact TSV (tab-separated) list. Each line is one segment:

Format: original<TAB>targetText<TAB>pronunciation<TAB>definition<TAB>level<TAB>c
- targetText: simplified Chinese translation
- pronunciation: pinyin with tone marks (e.g. māo, not mao1)
- definition: single-word English definition (never multiple words separated by commas)
- level: HSK level 1-6 or 7 for beyond HSK6
- c: 1 for content word (noun/verb/adj/adv), 0 for function word
- For spaces/punctuation, output just the character on its own line with no tabs

Example for "The cat sat.":
The	那个	nà ge	the	2	0

cat	猫	māo	cat	1	1

sat	坐	zuò	to sit	2	1
.

RULES:
- One word per line, individual words not phrases
- Concatenating column 1 of all lines must exactly reproduce the input
- Spaces and punctuation are standalone lines (no tabs)
- Use simplified Chinese only
- Pinyin must use tone marks not numbers

Text:
${text}`;
}

function buildZhToEnPrompt(text: string): string {
  return `Segment this simplified Chinese text into words and annotate each. Return a compact TSV (tab-separated) list. Each line is one segment:

Format: word<TAB>pronunciation<TAB>definition<TAB>level<TAB>c
- word: the Chinese word (this is both original and targetText)
- pronunciation: pinyin with tone marks (e.g. māo, not mao1)
- definition: single-word English definition (never multiple words separated by commas)
- level: HSK level 1-6 or 7 for beyond HSK6
- c: 1 for content word (noun/verb/adj/adv), 0 for function word/particle
- For punctuation/spaces/non-Chinese chars, output just the character(s) on their own line with no tabs

RULES:
- Segment at natural word boundaries (学生 together, not 学+生)
- Keep multi-char words together (因为, 已经, 所以, 但是)
- Proper nouns MUST stay as single segments: place names (三里河, 清华大学, 北京), person names (董煜, 习近平), organization names (全国人大), titles of laws/documents (国家发展规划法)
- Idiomatic expressions and chengyu (成语) must be single segments: 一蹴而就, 厚积薄发, etc.
- Concatenating column 1 of all lines must exactly reproduce the input
- Punctuation and whitespace are standalone lines (no tabs)
- Use tone marks in pinyin, not numbers

Text:
${text}`;
}

function buildEnToEsPrompt(text: string): string {
  return `Translate each word in this English text to Spanish. Return a compact TSV (tab-separated) list. Each line is one segment:

Format: original<TAB>targetText<TAB>pronunciation<TAB>definition<TAB>level<TAB>c<TAB>lemma
- targetText: Spanish translation (use the most common/natural translation in context)
- pronunciation: IPA pronunciation of the Spanish word (e.g. /ˈɡato/)
- definition: single-word English definition (never multiple words separated by commas)
- level: difficulty 1-7 mapped from CEFR (1=A1, 2=A2, 3=B1, 4=B2, 5=C1, 6=C2, 7=specialized)
- c: 1 for content word (noun/verb/adj/adv), 0 for function word
- lemma: dictionary form of the Spanish word (infinitive for verbs, singular for nouns/adjectives)
- For spaces/punctuation, output just the character on its own line with no tabs

Example for "The cat sat.":
The	El	/el/	the	1	0	el

cat	gato	/ˈɡato/	cat	1	1	gato

sat	se sentó	/se senˈto/	sat	2	1	sentarse
.

RULES:
- One word per line, never group multiple words into one segment
- Concatenating column 1 of all lines must exactly reproduce the input
- Spaces and punctuation are standalone lines (no tabs)
- Use correct Spanish accents (á, é, í, ó, ú, ñ, ü)

Text:
${text}`;
}

function buildEsToEnPrompt(text: string): string {
  return `Segment this Spanish text into words and annotate each. Return a compact TSV (tab-separated) list. Each line is one segment:

Format: word<TAB>pronunciation<TAB>definition<TAB>level<TAB>c<TAB>lemma
- word: the Spanish word as it appears (this is both original and targetText)
- pronunciation: IPA pronunciation (e.g. /ˈɡato/)
- definition: single-word English translation (never multiple words separated by commas)
- level: difficulty 1-7 mapped from CEFR (1=A1, 2=A2, 3=B1, 4=B2, 5=C1, 6=C2, 7=specialized)
- c: 1 for content word (noun/verb/adj/adv), 0 for function word/article/preposition
- lemma: dictionary form (infinitive for verbs, masculine singular for nouns/adjectives)
- For punctuation/spaces, output just the character(s) on their own line with no tabs

RULES:
- One word per line, never group multiple words into one segment
- Split compound verb forms: "han indicado" → "han" + " " + "indicado" as separate lines
- Concatenating column 1 of all lines must exactly reproduce the input
- Punctuation and spaces are standalone lines (no tabs)

Text:
${text}`;
}
