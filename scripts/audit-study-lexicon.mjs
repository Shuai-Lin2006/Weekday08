import { URL } from 'node:url';
import { readFileSync } from 'node:fs';
import process from 'node:process';
import console from 'node:console';

function readData(relative) {
  return JSON.parse(
    readFileSync(new URL(`../data/editions/full/${relative}`, import.meta.url), 'utf8'),
  );
}

const overrides = readData('study-gloss-overrides.json');
const unseenOverrides = new Set(Object.keys(overrides));
const grade = { high: 0, medium: 1, low: 2 };
let hardIssues = 0;
const report = {};
for (const exam of ['cet4', 'cet6', 'kaoyan']) {
  const items = readData(`r9/${exam}.json`);
  const heads = new Set();
  const wordIds = new Set();
  const senseIds = new Set();
  const orders = new Set();
  const issues = [];
  const review = [];
  const corrected = [];
  let separators = 0;
  let missingIpa = 0;
  for (const [word, normalized, order, pos, meaning, expanded, ipa, wordId, senseId] of items) {
    const context = { order, word, wordId, senseId };
    const key = `book_${exam}:${senseId}`;
    const glosses = Object.hasOwn(overrides, key) ? overrides[key] : undefined;
    unseenOverrides.delete(key);
    const validIpa =
      Array.isArray(ipa) &&
      ipa.length === 3 &&
      ipa.every((row) => Array.isArray(row) && row.every((value) => typeof value === 'string'));
    const errors = [
      !word?.trim() || !normalized?.trim() ? 'empty-headword' : null,
      !wordId?.startsWith('w_') || !senseId?.startsWith(wordId + '.') ? 'invalid-id-mapping' : null,
      !meaning?.trim() ? 'empty-meaning' : null,
      !pos?.trim() ? 'empty-pos' : null,
      !Array.isArray(expanded) ? 'invalid-expanded-meanings' : null,
      !validIpa ? 'invalid-ipa' : null,
      heads.has(normalized) || wordIds.has(wordId) ? 'duplicate-headword-or-word-id' : null,
      senseIds.has(senseId) ? 'duplicate-sense-id' : null,
      orders.has(order) || !Number.isInteger(order) || order < 1 || order > items.length
        ? 'invalid-order'
        : null,
      glosses &&
      (!Array.isArray(glosses) ||
        glosses.length < 1 ||
        glosses.length > 2 ||
        glosses.some((gloss) => typeof gloss !== 'string' || !gloss.trim()) ||
        new Set(glosses).size !== glosses.length)
        ? 'invalid-reviewed-glosses'
        : null,
    ].filter(Boolean);
    if (validIpa && !ipa.some((group) => group.some((value) => value.trim()))) {
      missingIpa++;
      errors.push('missing-ipa');
    }
    heads.add(normalized);
    wordIds.add(wordId);
    senseIds.add(senseId);
    orders.add(order);
    if (errors.length) {
      issues.push({ ...context, errors });
      continue;
    }

    const marked = /[；;、，,]/.test(meaning);
    separators += Number(marked);
    const parts = meaning
      .split(/[；;、，,]/)
      .map((part) => part.normalize('NFKC').trim())
      .filter(Boolean);
    const tags = [];
    if (/�|#VALUE!|\bundefined\b|\p{Cc}/iu.test(meaning) || !/[\p{Script=Han}]/u.test(meaning)) {
      tags.push(['high', 'possible-corruption-or-wrong-mapping']);
    }
    if (
      /(?:^|\s)(?:n|adj|adv|vt|vi|prep|conj|pron)\.\s*/i.test(meaning) ||
      (/^(?:n|adj|adv)\.$/.test(pos) && /^(?:及物动词|不及物动词|动词)[:：]/.test(meaning))
    ) {
      tags.push(['high', 'possible-pos-mismatch']);
    }
    if (new Set(parts).size < parts.length) tags.push(['medium', 'repeated-gloss']);
    if (!marked && meaning.length >= 12) tags.push(['medium', 'possible-joined-glosses']);
    if (meaning.length > 45) tags.push(['low', 'long-gloss']);
    if (glosses) corrected.push({ ...context, pos, original: meaning, glosses });
    else if (tags.length) {
      tags.sort((a, b) => grade[a[0]] - grade[b[0]]);
      review.push({
        ...context,
        pos,
        meaning,
        severity: tags[0][0],
        reasons: tags.map((tag) => tag[1]),
      });
    }
  }
  review.sort((a, b) => grade[a.severity] - grade[b.severity] || a.order - b.order);
  hardIssues += issues.length;
  report[exam] = {
    words: items.length,
    missingIpa,
    separators,
    hardIssues: issues,
    corrected,
    review,
  };
}
if (unseenOverrides.size) report.unmatchedOverrides = [...unseenOverrides].sort();
console.log(JSON.stringify(report, null, 2));
if (hardIssues || unseenOverrides.size) process.exitCode = 1;
