// Fails if engine module code names a trade or subject (the topic must come from data, not code).
//   node engine/scroll/test/topic_words.test.mjs
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, extname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ENGINE = fileURLToPath(new URL('../', import.meta.url));
const SCAN = new Set(['.js', '.mjs', '.css', '.json', '.html']);
// Finnish and English subject words seen in examples so far; extend when a new example trade is added.
const WORDS = /\b(wc|kylpy\w*|maal\w*|laatt\w*|laasti\w*|sauma\w*|tiles?|tiling|toilet|bath\w*|paint\w*|brush\w*|bristle\w*|roller|mortar|grout\w*|trowel|vanity|faucet|shower|sink|basin|plumb\w*|bathroom|kitchen|keittiö\w*|roof\w*|katto\w*)\b/i;

export function findTopicWords(text) {
  return text.split('\n').flatMap((line, i) => (WORDS.test(line) ? [{ line: i + 1, word: line.match(WORDS)[0] }] : []));
}

// self-check: the scanner must catch a planted word and ignore neutral code
console.assert(findTopicWords('const a = 1;\n// tile row').length === 1, 'scanner misses a planted topic word');
console.assert(findTopicWords('const stroke = reveal(p);').length === 0, 'scanner flags neutral code');

function walk(dir) {
  return readdirSync(dir).flatMap(name => {
    const p = join(dir, name);
    if (name === 'vendor' || name === 'node_modules') return [];
    return statSync(p).isDirectory() ? walk(p) : SCAN.has(extname(p)) ? [p] : [];
  });
}

let hits = 0;
for (const file of walk(ENGINE)) {
  if (file === fileURLToPath(import.meta.url)) continue;   // this file lists the words on purpose
  for (const h of findTopicWords(readFileSync(file, 'utf8'))) {
    console.log(`FAIL  ${relative(ENGINE, file)}:${h.line} topic word "${h.word}"`);
    hits++;
  }
}
console.log(hits ? `\n${hits} topic word(s) in engine code` : 'PASS  no topic words in engine code');
process.exit(hits ? 1 : 0);
