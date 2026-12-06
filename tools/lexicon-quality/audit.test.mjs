import { mkdtempSync, readFileSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import process from 'node:process';
import { expect, it } from 'vitest';
import { audit, meaningSeparators, normalizeExample, parseCmu } from './rules.mjs';

const word = (headword, pos = 'adj.', meaning = '示例', example = 'These words differ.') => ({
  wordId: `w_${headword}`,
  headword,
  pronunciation: { ipaUs: '/ˈteɪk/', ipaUk: '/teɪk/' },
  senses: [
    { senseId: `w_${headword}.s1`, pos, coreMeaningZh: meaning, basicExample: { en: example } },
  ],
});
function inspect(words, options = {}) {
  return audit({
    bundle: { words },
    cmu: parseCmu(words.map(({ headword }) => `${headword} T EY1 K`).join('\n')),
    us: new Map(),
    authoring: new Map(),
    reviews: {},
    ...options,
  });
}
const evidence = '审核样例来源';
const reviewFor = (word, status) => ({
  status,
  evidence,
  pos: word.senses[0].pos,
  meaning: word.senses[0].coreMeaningZh,
});

it('approves unambiguous data with a P5 warning and does not flag identical dialect transcription', () => {
  const input = word('take');
  input.pronunciation.ipaUk = input.pronunciation.ipaUs;
  const result = inspect([input]);
  expect(result.gatePassed).toBe(true);
  expect(result.metrics.identicalUsUk).toBe(1);
  expect(result.findings.P4).toHaveLength(0);
  expect(result.findings.P5[0].suggestions).toEqual(['monosyllabic-stress']);
});

it('blocks a selected variant without matching sense-level review, while distinguishing verified and confirmed error', () => {
  const input = word('live');
  const cmu = parseCmu('# comment\nLIVE L AY1 V\nlive(2) L IH1 V # second\n');
  const authoring = new Map([['live', { ipaUsVariant: 2 }]]);
  const reviews = {
    pronunciation: {
      'w_live.s1': {
        ...reviewFor(input, 'verified'),
        observedIpa: input.pronunciation.ipaUs,
      },
    },
  };
  expect(inspect([input], { cmu, authoring }).findings.P0[0]).toMatchObject({
    status: 'pending',
    directives: { ipaUsVariant: 2 },
  });
  expect(inspect([input], { cmu, authoring, reviews }).gatePassed).toBe(true);
  reviews.pronunciation['w_live.s1'].meaning = '旧义项';
  expect(inspect([input], { cmu, reviews }).findings.P0[0]).toMatchObject({
    status: 'pending',
    staleReview: true,
  });
  reviews.pronunciation['w_live.s1'] = {
    ...reviewFor(input, 'error'),
    observedIpa: input.pronunciation.ipaUs,
    expectedIpa: '/lɪv/',
  };
  expect(inspect([input], { cmu, reviews }).findings.P0[0]).toMatchObject({
    status: 'error',
    expectedIpa: '/lɪv/',
  });
});

it('rejects invalid selector indices and an override that the built lexicon did not apply', () => {
  const result = inspect([word('live')], {
    authoring: new Map([['live', { ipaUsVariant: 7, ipaDictVariant: 0, ipaUsOverride: '/lɪv/' }]]),
  });
  expect(result.findings.P0[0].codes).toEqual([
    'invalid-cmu-variant',
    'invalid-ipa-dict-variant',
    'override-mismatch',
  ]);
  expect(result.gatePassed).toBe(false);
});

it('ignores matched bracket details, detects unclosed parentheses, and keeps sense ID and text', () => {
  expect(meaningSeparators('吸收（气体、液体（室温；常压））；接收')).toEqual(['；']);
  expect(meaningSeparators('吸收（液体、引申')).toEqual(['、']);
  const input = word('absorb', 'adj.', '吸收（液体、气体）；接收');
  expect(inspect([input]).findings.P1[0]).toMatchObject({
    wordId: 'w_absorb',
    senseId: 'w_absorb.s1',
    meaning: input.senses[0].coreMeaningZh,
    status: 'pending',
  });
  const reviews = { meanings: { 'w_absorb.s1': reviewFor(input, 'multiple-senses') } };
  expect(inspect([input], { reviews }).findings.P1[0].status).toBe('error');
});

it('requires every verb form and handles noun countability and explicit exceptions per sense', () => {
  const verb = { ...word('take', 'v.'), inflections: { thirdPerson: 'takes', past: 'took' } };
  const water = word('water', 'n.');
  const book = word('book', 'n.');
  const reviews = {
    morphology: {
      'w_water.s1': reviewFor(water, 'uncountable'),
      'w_book.s1': reviewFor(book, 'countable'),
    },
  };
  const rows = inspect([verb, water, book], { reviews }).findings.P2;
  expect(rows).toMatchObject([
    { status: 'error', missing: ['pastParticiple', 'presentParticiple'] },
    { status: 'not-applicable', classification: 'uncountable', missing: [] },
    { status: 'error', classification: 'countable', missing: ['plural'] },
  ]);
  expect(inspect([water]).findings.P2[0].status).toBe('pending');
});

it('matches complete cross-word examples only, normalizes case and punctuation, and preserves lexical apostrophes', () => {
  const a = word('run', 'adj.', '示例', 'We run,   EVERY day!');
  const b = word('day', 'adj.', '示例', 'we run every day.');
  const c = word('week', 'adj.', '示例', 'We run every week.');
  expect(normalizeExample('it’s ok')).not.toBe(normalizeExample('its ok'));
  expect(inspect([a, b, c]).findings.P3).toMatchObject([
    { members: [{ wordId: a.wordId }, { wordId: b.wordId }] },
  ]);
  a.senses.push({ ...a.senses[0], senseId: 'w_run.s2' });
  expect(inspect([a, c]).findings.P3).toEqual([]);
});

it('labels explicitly missing UK IPA and suggests notation review without changing input', () => {
  const input = word('key');
  input.pronunciation = { ipaUs: '/ˈki/', ipaUk: '/ˈkiː/' };
  expect(inspect([input]).findings.P5[0].suggestions).toEqual([
    'monosyllabic-stress',
    'length-review-us-uk',
  ]);
  expect(input.pronunciation.ipaUs).toBe('/ˈki/');
  delete input.pronunciation.ipaUk;
  const result = inspect([input], {
    reviews: { britishIpa: { w_key: { status: 'temporarily-missing', evidence } } },
  });
  expect(result.findings.P4[0]).toMatchObject({ status: 'warning', code: 'temporarily-missing' });
  expect(result.gatePassed).toBe(true);
});

it('runs strict CLI with exit 0/1/2, byte-stable reports and no overwrite of differing output', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lexicon-gate-test-'));
  try {
    const script = fileURLToPath(new URL('./audit.mjs', import.meta.url));
    const input = word('test');
    const bundlePath = join(dir, 'bundle.json');
    const authoring = join(dir, 'authoring');
    mkdirSync(authoring);
    writeFileSync(
      join(authoring, 'words-a.json'),
      JSON.stringify({ words: [{ headword: 'test' }, { headword: 'excluded' }] }),
    );
    writeFileSync(join(dir, 'cmu'), 'test T EH1 S T\n');
    writeFileSync(join(dir, 'us'), 'test\t/tɛst/\n');
    writeFileSync(join(dir, 'reviews'), '{}');
    const writeBundle = () =>
      writeFileSync(bundlePath, JSON.stringify({ contentVersion: 'fixture', words: [input] }));
    const call = (output, extra = []) =>
      spawnSync(
        process.execPath,
        [
          script,
          '--strict',
          '--bundle',
          bundlePath,
          '--authoring',
          authoring,
          '--cmu',
          join(dir, 'cmu'),
          '--us-ipa',
          join(dir, 'us'),
          '--reviews',
          join(dir, 'reviews'),
          '--out-dir',
          join(dir, output),
          ...extra,
        ],
        { encoding: 'utf8' },
      );
    writeBundle();
    expect(call('first').status).toBe(0);
    expect(call('second').status).toBe(0);
    expect(call('first').status).toBe(0);
    for (const file of ['audit.json', 'audit.md']) {
      expect(readFileSync(join(dir, 'first', file), 'utf8')).toBe(
        readFileSync(join(dir, 'second', file), 'utf8'),
      );
    }
    expect(
      JSON.parse(readFileSync(join(dir, 'first/audit.json'), 'utf8')).source.excludedAuthoringHeads,
    ).toBe(1);
    input.senses[0].coreMeaningZh = '释义一；释义二';
    writeBundle();
    expect(call('blocked').status).toBe(1);
    expect(call('first').status).toBe(2);
    expect(call('invalid', ['--cmu', join(dir, 'missing')])).toMatchObject({
      status: 2,
      stderr: expect.stringContaining('无法读取输入'),
    });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
