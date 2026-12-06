import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  realpathSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import process from 'node:process';
import console from 'node:console';
import { audit, parseCmu } from './rules.mjs';

const tool = dirname(fileURLToPath(import.meta.url));
const root = resolve(tool, '../..');
const delivery = join(root, 'data/delivery/r2-wordlib-v1');
const defaults = {
  bundle: join(delivery, 'lexicon/bundle-cet4-partial.json'),
  cmu: join(delivery, 'sources/cmudict.dict'),
  'us-ipa': join(delivery, 'sources/ipa_us.txt'),
  authoring: join(delivery, 'authoring'),
  reviews: join(tool, 'reviews.json'),
  'out-dir': join(tool, 'results/baseline'),
};
const baseline = {
  words: 1950,
  senses: 1978,
  multiPronunciation: 328,
  anyMeaningSeparator: 706,
  withInflections: 96,
  verbsWithoutThirdPerson: 434,
  nounsWithoutPlural: 999,
  legacyExampleGroups: 36,
  crossWordExampleGroups: 36,
  missingUk: 113,
  identicalUsUk: 385,
};
const baselineSha = 'ffe660cd20d6e48a0226800abf07d1fa4fa8fb52e0ab15cf82c874db7af6badb';
const sha256 = (text) => createHash('sha256').update(text).digest('hex');

function load(path) {
  try {
    return readFileSync(path, 'utf8');
  } catch (error) {
    throw Error(`无法读取输入 ${path}: ${error.code ?? error.message}`, { cause: error });
  }
}

function validateBundle(bundle) {
  if (
    !Array.isArray(bundle?.words) ||
    !bundle.words.length ||
    typeof bundle.contentVersion !== 'string'
  )
    throw Error('输入必须是非空 LexiconBundle');
  const ids = new Set();
  const heads = new Set();
  const senseIds = new Set();
  const nonempty = (v) => typeof v === 'string' && Boolean(v.trim());
  for (const word of bundle.words) {
    const head = typeof word?.headword === 'string' ? word.headword.toLowerCase() : '';
    if (
      !nonempty(head) ||
      !nonempty(word.wordId) ||
      ids.has(word.wordId) ||
      heads.has(head) ||
      !Array.isArray(word.senses) ||
      !word.senses.length ||
      (word.inflections !== undefined &&
        (!word.inflections ||
          typeof word.inflections !== 'object' ||
          Array.isArray(word.inflections)))
    )
      throw Error(`词条结构无效或重复：${word?.wordId ?? '(无 ID)'}`);
    ids.add(word.wordId);
    heads.add(head);
    for (const sense of word.senses) {
      if (
        !nonempty(sense?.senseId) ||
        senseIds.has(sense.senseId) ||
        !['n.', 'v.', 'adj.', 'adv.', 'prep.', 'conj.'].includes(sense.pos) ||
        !nonempty(sense.coreMeaningZh) ||
        !nonempty(sense.basicExample?.en)
      )
        throw Error(`义项结构无效或重复：${sense?.senseId ?? word.wordId}`);
      senseIds.add(sense.senseId);
    }
  }
  return heads;
}

function readAuthoring(path, heads) {
  const found = new Map();
  const excluded = new Set();
  const files = readdirSync(path)
    .filter((file) => /^words-[a-z0-9-]+\.json$/.test(file))
    .sort();
  if (!files.length) throw Error(`未找到制作输入：${path}`);
  for (const file of files) {
    const { words } = JSON.parse(load(join(path, file)));
    if (!Array.isArray(words)) throw Error(`制作输入缺少 words：${file}`);
    for (const word of words) {
      const key = word.headword.trim().toLowerCase();
      if (!heads.has(key)) {
        excluded.add(key);
        continue;
      }
      if (found.has(key)) throw Error(`同一已合并词头出现多份制作输入：${key}`);
      found.set(
        key,
        Object.fromEntries(
          ['ipaUsVariant', 'ipaDictVariant', 'ipaUsOverride', 'ipaUsOverrideReason']
            .filter((field) => Object.hasOwn(word, field))
            .map((field) => [field, word[field]]),
        ),
      );
    }
  }
  return { found, excludedHeadwords: excluded.size };
}

function readUsIpa(text) {
  return new Map(
    text.split(/\r?\n/u).flatMap((line) => {
      const [word, values] = line.split('\t');
      return values
        ? [
            [
              word.toLowerCase(),
              values
                .split(',')
                .map((ipa) => ipa.trim())
                .filter(Boolean),
            ],
          ]
        : [];
    }),
  );
}

const labels = {
  P0: '读音审核',
  P1: '义项分隔',
  P2: '词形审核',
  P3: '跨词重复例句',
  P4: '英式音标缺口',
  P5: '音标记法',
};

function markdown(result) {
  const { metrics, summary, comparison, findings, gatePassed } = result;
  const text = (value) =>
    String(value ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('|', '&#124;')
      .replace(/[\r\n]+/gu, ' ');
  const lines = [
    '# 词库质量门禁报告',
    '',
    `词库版本 ${result.source.version}。共 ${metrics.words} 词、${metrics.senses} 义项。`,
    '',
    `严格门禁：${gatePassed ? '通过' : '未通过'}。P0–P2 的确定错误和待核验均阻塞。`,
    '',
    '| 优先级 | 确定错误 | 待核验 | 已核验 | 不适用 | 警告 |',
    '| --- | ---: | ---: | ---: | ---: | ---: |',
    ...Object.entries(summary).map(
      ([key, counts]) =>
        `| ${key} ${labels[key]} | ${counts.error} | ${counts.pending} | ${counts.verified} | ${counts['not-applicable']} | ${counts.warning} |`,
    ),
    '',
    `词形覆盖 ${metrics.withInflections}/${metrics.words}（${((100 * metrics.withInflections) / metrics.words).toFixed(1)}%）。`,
    '',
    '## 基线对照',
    '',
    ...(comparison
      ? [
          '| 指标 | 历史值 | 当前值 | 差值 |',
          '| --- | ---: | ---: | ---: |',
          ...Object.entries(comparison).map(
            ([key, row]) => `| ${key} | ${row.original} | ${row.current} | ${row.delta} |`,
          ),
        ]
      : ['输入文件指纹与历史基线不同，省略数值归因。']),
    '',
    '多读音 328 是词头级计数，P0 明细按义项处理。P1 基线是原始分隔符，门禁只核查括号外分隔符。名词缺复数基线未区分可数性。P3 原口径仅忽略大小写，现以规范化整句跨词匹配。美英音标一致本身不判定为回退。',
    '',
    '规则代码、全部来源指纹和结构化审核证据见同目录 JSON。',
    '',
  ];
  for (const [key, rows] of Object.entries(findings)) {
    lines.push(`## ${key} ${labels[key]}`, '');
    if (!rows.length) lines.push('无发现。', '');
    for (const row of rows) {
      if (key === 'P3') {
        lines.push(
          `- ${text(row.normalized)} · ${row.members
            .map(
              (entry) => `${text(entry.wordId)}/${text(entry.senseId)}「${text(entry.example)}」`,
            )
            .join('；')}`,
        );
        continue;
      }
      const details = [
        row.meaning,
        row.ipaUs ?? row.ipa,
        row.expectedIpa && `建议 ${row.expectedIpa}`,
        row.code,
        row.codes?.join('、'),
        row.classification,
        row.missing?.join('、'),
        row.suggestions?.join('、'),
        row.evidence,
      ]
        .filter(Boolean)
        .map(text)
        .join(' · ');
      lines.push(
        `- ${text(row.wordId)}${row.senseId ? ` / ${text(row.senseId)}` : ''} · ${row.status}${details ? ` · ${details}` : ''}`,
      );
    }
    lines.push('');
  }
  return lines.join('\n');
}

function within(path, parent) {
  return path === parent || path.startsWith(parent + sep);
}

function publish(directory, content) {
  // Resolve the existing ancestor before creating anything, including when a parent is a symlink.
  let ancestor = directory;
  while (!existsSync(ancestor)) ancestor = dirname(ancestor);
  const destination = resolve(realpathSync(ancestor), relative(ancestor, directory));
  if (within(destination, join(root, 'data')) || within(destination, join(root, 'src')))
    throw Error('报告目录必须位于数据及产品源码目录之外');
  for (const [name, body] of Object.entries(content)) {
    const path = join(destination, name);
    if (existsSync(path) && load(path) !== body)
      throw Error(`报告已存在且内容不同，请指定新的输出目录：${path}`);
  }
  mkdirSync(destination, { recursive: true });
  for (const [name, body] of Object.entries(content)) {
    const path = join(destination, name);
    if (!existsSync(path)) writeFileSync(path, body, { flag: 'wx' });
  }
  return destination;
}

try {
  const { values } = parseArgs({
    options: {
      ...Object.fromEntries(
        Object.entries(defaults).map(([key, value]) => [key, { type: 'string', default: value }]),
      ),
      strict: { type: 'boolean' },
      help: { type: 'boolean' },
    },
  });
  if (values.help) {
    console.log(
      'node tools/lexicon-quality/audit.mjs [--strict] [--out-dir PATH] [--bundle FILE] [--cmu FILE] [--us-ipa FILE] [--authoring DIR] [--reviews FILE]',
    );
  } else {
    const input = load(values.bundle);
    const bundle = JSON.parse(input);
    const heads = validateBundle(bundle);
    const cmuInput = load(values.cmu);
    const usInput = load(values['us-ipa']);
    const reviewInput = load(values.reviews);
    const { found, excludedHeadwords } = readAuthoring(values.authoring, heads);
    const check = audit({
      bundle,
      cmu: parseCmu(cmuInput),
      us: readUsIpa(usInput),
      authoring: found,
      reviews: JSON.parse(reviewInput),
    });
    const bundleSha256 = sha256(input);
    const result = {
      reportVersion: 1,
      source: {
        version: bundle.contentVersion,
        bundleSha256,
        cmuSha256: sha256(cmuInput),
        usIpaSha256: sha256(usInput),
        reviewsSha256: sha256(reviewInput),
        authoringDirectivesSha256: sha256(
          JSON.stringify([...found].sort(([a], [b]) => (a < b ? -1 : Number(a > b)))),
        ),
        matchedAuthoringHeads: found.size,
        excludedAuthoringHeads: excludedHeadwords,
      },
      ...check,
      comparison:
        bundleSha256 === baselineSha
          ? Object.fromEntries(
              Object.entries(baseline).map(([key, original]) => [
                key,
                { original, current: check.metrics[key], delta: check.metrics[key] - original },
              ]),
            )
          : null,
    };
    const out = publish(resolve(values['out-dir']), {
      'audit.json': JSON.stringify(result, null, 2) + '\n',
      'audit.md': markdown(result) + '\n',
    });
    console.log(`报告：${out}。门禁${check.gatePassed ? '通过' : '未通过'}。`);
    if (values.strict && !check.gatePassed) process.exitCode = 1;
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
