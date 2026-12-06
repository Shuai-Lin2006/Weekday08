const verbForms = ['thirdPerson', 'past', 'pastParticiple', 'presentParticiple'];
const vowels = /^(?:AA|AE|AH|AO|AW|AY|EH|ER|EY|IH|IY|OW|OY|UH|UW)[012]$/;
const hasText = (value) => typeof value === 'string' && Boolean(value.trim());
const validIpa = (ipa) => hasText(ipa) && /^\/[^/]+\/$/u.test(ipa);

export function parseCmu(text) {
  const entries = new Map();
  for (const line of text.split(/\r?\n/)) {
    if (/^\s*(?:#|;;;|$)/.test(line)) continue;
    const [label, ...phones] = line
      .replace(/\s+#.*$/, '')
      .trim()
      .split(/\s+/);
    const [, word, order = '1'] = /^(.*?)(?:\((\d+)\))?$/.exec(label);
    if (!phones.length) continue;
    if (!entries.has(word.toLowerCase())) entries.set(word.toLowerCase(), new Map());
    entries.get(word.toLowerCase()).set(Number(order), phones);
  }
  return entries;
}

export function normalizeExample(text) {
  return (
    text
      .normalize('NFKC')
      .toLowerCase()
      .replace(/[’‘]/gu, "'")
      .replace(/[‐‑]/gu, '-')
      // Preserve lexical apostrophes and hyphens; other punctuation marks token boundaries.
      .replace(/(?<![\p{L}\p{N}])['-]|['-](?![\p{L}\p{N}])|[^\p{L}\p{M}\p{N}'-]+/gu, ' ')
      .trim()
      .replace(/\s+/gu, ' ')
  );
}

export function meaningSeparators(text) {
  const close = { '（': '）', '(': ')' };
  const stack = [];
  const pairs = [];
  for (const [index, character] of Array.from(text).entries()) {
    if (Object.hasOwn(close, character)) stack.push([index, close[character]]);
    else if (character === '）' || character === ')') {
      if (stack.at(-1)?.[1] === character) pairs.push([stack.pop()[0], index]);
      else stack.length = 0;
    }
  }
  return [...text].flatMap((character, index) =>
    /[；、;]/u.test(character) && !pairs.some(([start, end]) => start < index && index < end)
      ? [character]
      : [],
  );
}

const targets = {
  pronunciation: ['verified', 'error'],
  meanings: ['single-sense', 'multiple-senses'],
  morphology: ['countable', 'uncountable', 'not-applicable'],
  britishIpa: ['temporarily-missing'],
};

export function validateReview(reviews, words) {
  const senses = new Map(
    words.flatMap((word) => word.senses.map((sense) => [sense.senseId, sense])),
  );
  const wordIds = new Set(words.map(({ wordId }) => wordId));
  if (!reviews || typeof reviews !== 'object' || Array.isArray(reviews))
    throw Error('审核清单必须是对象');
  for (const [section, entries] of Object.entries(reviews)) {
    if (
      !Object.hasOwn(targets, section) ||
      !entries ||
      typeof entries !== 'object' ||
      Array.isArray(entries)
    )
      throw Error(`未知或无效的审核分组：${section}`);
    for (const [id, review] of Object.entries(entries)) {
      if (
        !(section === 'britishIpa' ? wordIds.has(id) : senses.has(id)) ||
        !targets[section].includes(review?.status) ||
        !hasText(review?.evidence) ||
        (section !== 'britishIpa' && (!hasText(review.pos) || !hasText(review.meaning))) ||
        (section === 'pronunciation' &&
          (!validIpa(review.observedIpa) ||
            (review.status === 'error' && !validIpa(review.expectedIpa)))) ||
        (section === 'morphology' && !['n.', 'v.'].includes(review.pos)) ||
        (section === 'morphology' && review.pos === 'v.' && review.status !== 'not-applicable')
      ) {
        throw Error(`无效的审核记录：${section}/${id}`);
      }
    }
  }
}

function matchingReview(reviews, section, sense) {
  const review = reviews[section]?.[sense.senseId];
  return review?.meaning === sense.coreMeaningZh && review.pos === sense.pos ? review : undefined;
}

export function audit({ bundle, cmu, us, authoring, reviews }) {
  const { words } = bundle;
  validateReview(reviews, words);
  const findings = Object.fromEntries(['P0', 'P1', 'P2', 'P3', 'P4', 'P5'].map((key) => [key, []]));
  const metrics = {
    words: words.length,
    senses: 0,
    multiPronunciation: 0,
    anyMeaningSeparator: 0,
    withInflections: 0,
    verbs: 0,
    nouns: 0,
    verbsWithoutThirdPerson: 0,
    nounsWithoutPlural: 0,
    legacyExampleGroups: 0,
    crossWordExampleGroups: 0,
    missingUk: 0,
    identicalUsUk: 0,
    missingCmu: 0,
  };
  const examples = new Map();
  const legacyExamples = new Map();
  for (const word of words) {
    const { wordId, headword, senses, pronunciation, inflections = {} } = word;
    const ref = { wordId, headword };
    const ipaUs = pronunciation?.ipaUs;
    const ipaUk = pronunciation?.ipaUk;
    const key = headword.toLowerCase();
    const variantMap = cmu.get(key) ?? new Map();
    const variants = [...variantMap].map(([order, phones]) => ({ order, phones }));
    const multi = new Set(variants.map(({ phones }) => phones.join(' '))).size > 1;
    metrics.multiPronunciation += Number(multi);
    metrics.missingCmu += Number(!variants.length);
    const source = authoring.get(key) ?? {};
    const directives = Object.fromEntries(
      ['ipaUsVariant', 'ipaDictVariant', 'ipaUsOverride', 'ipaUsOverrideReason']
        .filter((field) => Object.hasOwn(source, field))
        .map((field) => [field, source[field]]),
    );
    const chosenUs = us.get(key)?.[(source.ipaDictVariant ?? 1) - 1];
    const codes = [
      !validIpa(ipaUs) && 'missing-or-invalid-us',
      Object.hasOwn(source, 'ipaUsVariant') &&
        !variantMap.has(source.ipaUsVariant) &&
        'invalid-cmu-variant',
      Object.hasOwn(source, 'ipaDictVariant') &&
        (!Number.isInteger(source.ipaDictVariant) || !chosenUs) &&
        'invalid-ipa-dict-variant',
      Number.isInteger(source.ipaDictVariant) &&
        chosenUs &&
        !Object.hasOwn(source, 'ipaUsOverride') &&
        chosenUs !== ipaUs &&
        'ipa-dict-selection-mismatch',
      Object.hasOwn(source, 'ipaUsOverride') &&
        (!validIpa(source.ipaUsOverride) || source.ipaUsOverride !== ipaUs) &&
        'override-mismatch',
    ].filter(Boolean);
    if (codes.length) findings.P0.push({ ...ref, status: 'error', codes, ipaUs, directives });
    if (Object.values(inflections).some(hasText)) metrics.withInflections++;
    const hasVerb = senses.some(({ pos }) => pos === 'v.');
    const hasNoun = senses.some(({ pos }) => pos === 'n.');
    metrics.verbs += Number(hasVerb);
    metrics.nouns += Number(hasNoun);
    metrics.verbsWithoutThirdPerson += Number(hasVerb && !hasText(inflections.thirdPerson));
    metrics.nounsWithoutPlural += Number(hasNoun && !hasText(inflections.plural));
    if (!hasText(ipaUk)) {
      metrics.missingUk++;
      const review = reviews.britishIpa?.[wordId];
      findings.P4.push({
        ...ref,
        status: 'warning',
        code: review ? 'temporarily-missing' : 'missing-uk',
        ...(review && { evidence: review.evidence }),
      });
    } else if (ipaUs === ipaUk) metrics.identicalUsUk++;
    const mono =
      variants.length > 0 &&
      variants.every(({ phones }) => phones.filter((phone) => vowels.test(phone)).length === 1);
    for (const [field, ipa] of [
      ['ipaUs', ipaUs],
      ['ipaUk', ipaUk],
    ]) {
      if (!hasText(ipa)) continue;
      const suggestions = [
        ...(mono && /[ˈˌ]/u.test(ipa) ? ['monosyllabic-stress'] : []),
        ...(ipa.includes('ɫ') ? ['dark-l'] : []),
        ...(/[:ˑ]/u.test(ipa) ? ['length-symbol'] : []),
        ...(field === 'ipaUs' && ipaUk?.includes('ː') && ipa === ipaUk.replaceAll('ː', '')
          ? ['length-review-us-uk']
          : []),
      ];
      if (suggestions.length)
        findings.P5.push({ ...ref, status: 'warning', field, ipa, suggestions });
    }

    for (const sense of senses) {
      metrics.senses++;
      const { senseId, pos, coreMeaningZh: meaning } = sense;
      const row = { ...ref, senseId, pos, meaning };
      const reviewedIpa = matchingReview(reviews, 'pronunciation', sense);
      const matchingIpa = reviewedIpa?.observedIpa === ipaUs ? reviewedIpa : undefined;
      if (multi || !variants.length || reviews.pronunciation?.[senseId]) {
        findings.P0.push({
          ...row,
          ipaUs,
          status: matchingIpa?.status ?? 'pending',
          variants,
          directives,
          ...(matchingIpa
            ? {
                evidence: matchingIpa.evidence,
                ...(matchingIpa.expectedIpa && { expectedIpa: matchingIpa.expectedIpa }),
              }
            : { staleReview: Boolean(reviews.pronunciation?.[senseId]) }),
        });
      }
      metrics.anyMeaningSeparator += Number(/[；、]/u.test(meaning));
      const separators = meaningSeparators(meaning);
      const reviewed = matchingReview(reviews, 'meanings', sense);
      if (separators.length || reviewed?.status === 'multiple-senses') {
        findings.P1.push({
          ...row,
          separators,
          status:
            reviewed?.status === 'single-sense'
              ? 'verified'
              : reviewed?.status === 'multiple-senses'
                ? 'error'
                : 'pending',
          ...(reviewed && { evidence: reviewed.evidence }),
        });
      }
      if (pos === 'v.' || pos === 'n.') {
        const reviewedForm = matchingReview(reviews, 'morphology', sense);
        const classification =
          reviewedForm?.status ?? (pos === 'v.' ? 'verb' : 'unclassified-noun');
        const required = ['uncountable', 'not-applicable'].includes(classification)
          ? []
          : pos === 'v.'
            ? verbForms
            : ['plural'];
        const missing = required.filter((name) => !hasText(inflections[name]));
        const status =
          classification === 'unclassified-noun'
            ? 'pending'
            : required.length === 0
              ? 'not-applicable'
              : missing.length
                ? 'error'
                : 'verified';
        if (status !== 'verified' || reviewedForm)
          findings.P2.push({
            ...row,
            classification,
            status,
            missing,
            ...(reviewedForm && { evidence: reviewedForm.evidence }),
          });
      }
      const example = sense.basicExample.en;
      const legacyKey = example.toLowerCase();
      legacyExamples.set(legacyKey, (legacyExamples.get(legacyKey) ?? 0) + 1);
      const normalized = normalizeExample(example);
      if (!normalized) continue;
      if (!examples.has(normalized)) examples.set(normalized, []);
      examples.get(normalized).push({ wordId, headword, senseId, example });
    }
  }

  metrics.legacyExampleGroups = [...legacyExamples.values()].filter((number) => number > 1).length;
  for (const [normalized, members] of examples) {
    if (new Set(members.map(({ wordId }) => wordId)).size > 1)
      findings.P3.push({ normalized, members, status: 'warning' });
  }
  metrics.crossWordExampleGroups = findings.P3.length;
  const summary = Object.fromEntries(
    Object.entries(findings).map(([priority, entries]) => {
      const counts = { error: 0, pending: 0, verified: 0, 'not-applicable': 0, warning: 0 };
      for (const item of entries) counts[item.status]++;
      return [priority, counts];
    }),
  );
  return {
    metrics,
    summary,
    gatePassed: ['P0', 'P1', 'P2'].every((rule) => !summary[rule].error && !summary[rule].pending),
    findings,
  };
}
