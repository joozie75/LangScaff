const fs = require('fs');

// Read raw Spanish frequency data with counts
const lines = fs.readFileSync('data/es_freq_raw.txt', 'utf8').trim().split('\n');
const wordCounts = [];
for (const line of lines) {
  const parts = line.split(' ');
  wordCounts.push({ word: parts[0], count: parseInt(parts[1]) });
}

// Simple Spanish stemmer — strips inflectional suffixes to group word forms.
// Not perfect, but catches the vast majority of verb conjugations and noun plurals.
function roughStem(word) {
  const w = word.toLowerCase();
  if (w.length < 4) return w;

  // Try longer suffixes first
  const suffixes = [
    'amiento', 'imiento',
    'ando', 'endo', 'iendo',
    'aron', 'ieron',
    'aban', 'ían',
    'amos', 'emos', 'imos',
    'aste', 'iste',
    'ado', 'ido', 'ada', 'ida',
    'aba', 'ía',
    'ará', 'erá', 'irá',
    'aría', 'ería', 'iría',
    'an', 'en',
    'ar', 'er', 'ir',
    'as', 'es', 'os',
    'ó', 'ió',
    'a', 'e', 'o',
  ];

  for (const suf of suffixes) {
    if (w.endsWith(suf) && (w.length - suf.length) >= 3) {
      return w.slice(0, w.length - suf.length);
    }
  }
  // Plural -s
  if (w.endsWith('s') && w.length > 3) return w.slice(0, -1);
  return w;
}

// Group by stem, sum counts
const stemCounts = new Map();
const wordToStem = new Map();

for (const { word, count } of wordCounts) {
  const s = roughStem(word);
  wordToStem.set(word, s);
  stemCounts.set(s, (stemCounts.get(s) || 0) + count);
}

// Rank stems by total count
const rankedStems = [...stemCounts.entries()]
  .sort((a, b) => b[1] - a[1]);

const stemToRank = new Map();
rankedStems.forEach(([stem], i) => {
  stemToRank.set(stem, i + 1);
});

// Build word → aggregated rank mapping
// For each word: use the BETTER of its own rank and its stem group rank
const wordAggRank = {};
for (let i = 0; i < wordCounts.length; i++) {
  const word = wordCounts[i].word;
  const ownRank = i + 1;
  const stem = wordToStem.get(word);
  const stemRank = stemToRank.get(stem) || ownRank;
  wordAggRank[word] = Math.min(ownRank, stemRank);
}

// Save
fs.writeFileSync('src/lib/freq-es.json', JSON.stringify(wordAggRank));

// Test examples
const tests = ['indicado', 'indicar', 'indica', 'contiene', 'contener', 'tiene', 'comunicado', 'el', 'de', 'gobierno'];
console.log('Word → own rank → stem → stem rank → final rank');
for (const w of tests) {
  const own = wordCounts.findIndex(e => e.word === w) + 1;
  const stem = wordToStem.get(w);
  const sr = stemToRank.get(stem);
  console.log(`  ${w}: own=${own}, stem="${stem}", stemRank=${sr}, final=${wordAggRank[w]}`);
}

console.log('\nTotal words:', Object.keys(wordAggRank).length);
console.log('Total stem groups:', stemCounts.size);

// Also rebuild coverage table with aggregated ranks
// For coverage, we use the ORIGINAL word counts (not aggregated)
// because coverage = what % of text these word forms cover
const total = wordCounts.reduce((s, e) => s + e.count, 0);
let cumulative = 0;
const rankToCoverage = [0];
for (let i = 0; i < wordCounts.length; i++) {
  cumulative += wordCounts[i].count;
  rankToCoverage.push(Math.round((cumulative / total) * 10000) / 100);
}

const coverageToRank = new Array(101).fill(0);
let rank = 1;
for (let pct = 1; pct <= 100; pct++) {
  while (rank < rankToCoverage.length && rankToCoverage[rank] < pct) rank++;
  coverageToRank[pct] = Math.min(rank, wordCounts.length);
}

fs.writeFileSync('src/lib/coverage-es.json', JSON.stringify(coverageToRank));
console.log('\nCoverage table rebuilt.');
