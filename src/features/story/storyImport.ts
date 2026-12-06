import type {
  ClozeExercise,
  Story,
  StoryParagraph,
  StorySegment,
} from '../../content/stories/types';
import type { ExamCategory } from '../../data/lexicon/types';
import type { StudyCatalog } from '../study/studyFlow';

export type ImportParseResult =
  | {
      ok: true;
      story: Story;
      matchedTermCount: number;
    }
  | {
      ok: false;
      error: string;
    };

type SenseLookupIndex = {
  byNorm: Map<string, { senseId: string; wordId: string; headword: string; coreMeaningZh: string }>;
};

function buildSenseIndex(
  catalog: Pick<StudyCatalog, 'books' | 'words' | 'getSense'>,
  preferredBookId?: string,
): SenseLookupIndex {
  const byNorm = new Map<
    string,
    { senseId: string; wordId: string; headword: string; coreMeaningZh: string }
  >();

  // Prioritize active book entries first so imported glosses match the learner's selected syllabus
  const orderedBooks = preferredBookId
    ? [
        ...catalog.books.filter((b) => b.bookId === preferredBookId),
        ...catalog.books.filter((b) => b.bookId !== preferredBookId),
      ]
    : catalog.books;

  for (const book of orderedBooks) {
    for (const entry of book.entries) {
      const senseId = entry.requiredSenseIds[0];
      if (!senseId) continue;
      const resolved = catalog.getSense(senseId);
      if (!resolved) continue;
      const forms = new Set<string>([
        resolved.word.headword.toLowerCase(),
        ...(entry.sourceDetails?.headword ? [entry.sourceDetails.headword.toLowerCase()] : []),
        ...Object.values(resolved.word.inflections ?? {}).map((v) => v.toLowerCase()),
      ]);
      for (const form of forms) {
        if (form && !byNorm.has(form)) {
          byNorm.set(form, {
            senseId,
            wordId: resolved.word.wordId,
            headword: resolved.word.headword,
            coreMeaningZh: resolved.sense.coreMeaningZh,
          });
        }
      }
    }
  }

  for (const word of catalog.words) {
    const sense = word.senses[0];
    if (!sense) continue;
    const key = word.headword.toLowerCase();
    if (!byNorm.has(key)) {
      byNorm.set(key, {
        senseId: sense.senseId,
        wordId: word.wordId,
        headword: word.headword,
        coreMeaningZh: sense.coreMeaningZh,
      });
    }
  }

  return { byNorm };
}

function lookupTerm(index: SenseLookupIndex, token: string) {
  const clean = token
    .trim()
    .toLowerCase()
    .replace(/^[^a-z]+|[^a-z]+$/gi, '');
  if (!clean) return undefined;
  const direct = index.byNorm.get(clean);
  if (direct) return direct;
  // Gentle morphological fallback for regular suffixes
  const candidates = [
    clean.replace(/ies$/, 'y'),
    clean.replace(/es$/, ''),
    clean.replace(/s$/, ''),
    clean.replace(/ied$/, 'y'),
    clean.replace(/ed$/, ''),
    clean.replace(/ed$/, 'e'),
    clean.replace(/ing$/, ''),
    clean.replace(/ing$/, 'e'),
  ];
  for (const stem of candidates) {
    if (stem.length >= 3 && index.byNorm.has(stem)) return index.byNorm.get(stem);
  }
  return undefined;
}

function parseBoldSegments(
  text: string,
  index: SenseLookupIndex,
): {
  segments: StorySegment[];
  matched: { text: string; senseId: string; hint: string; full: string }[];
} {
  const segments: StorySegment[] = [];
  const matched: { text: string; senseId: string; hint: string; full: string }[] = [];
  const pattern = /\*\*([^*]{1,48})\*\*/g;
  let lastIndex = 0;
  let m: RegExpExecArray | null;

  while ((m = pattern.exec(text)) !== null) {
    if (m.index > lastIndex) {
      segments.push(text.slice(lastIndex, m.index));
    }
    const rawTerm = m[1]!.trim();
    const resolved = lookupTerm(index, rawTerm);
    if (resolved) {
      segments.push({ text: rawTerm, senseId: resolved.senseId });
      matched.push({
        text: rawTerm,
        senseId: resolved.senseId,
        hint: `释义提示：${resolved.coreMeaningZh}`,
        full: text.replace(/\*\*/g, ''),
      });
    } else {
      segments.push(rawTerm);
    }
    lastIndex = m.index + m[0].length;
  }

  if (lastIndex < text.length) {
    segments.push(text.slice(lastIndex));
  }
  return { segments: segments.length > 0 ? segments : [text], matched };
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function deriveClozeFromMatches(
  matches: readonly { text: string; senseId: string; hint: string; full: string }[],
): ClozeExercise[] {
  const out: ClozeExercise[] = [];
  const seenAnswers = new Set<string>();

  for (const item of matches) {
    const answerKey = item.text.toLowerCase();
    if (seenAnswers.has(answerKey)) continue;
    const sentences = item.full.split(/(?<=[.!?])\s+/);
    const sentence =
      sentences.find((s) => new RegExp(`\\b${escapeRegExp(item.text)}\\b`, 'i').test(s)) ??
      item.full;
    const match = new RegExp(`\\b${escapeRegExp(item.text)}\\b`, 'i').exec(sentence);
    if (!match || match.index === undefined) continue;
    seenAnswers.add(answerKey);
    out.push({
      before: sentence.slice(0, match.index),
      after: sentence.slice(match.index + match[0].length),
      answer: match[0].toLowerCase(),
      hint: item.hint,
      senseId: item.senseId,
    });
    if (out.length >= 5) break;
  }
  return out;
}

function extractJsonPayload(raw: string): Record<string, unknown> | null {
  const fenced = /```(?:json)?\s*([\s\S]*?)```/i.exec(raw);
  const candidate = (fenced ? fenced[1] : raw)?.trim();
  if (!candidate || !candidate.startsWith('{')) return null;
  try {
    const parsed = JSON.parse(candidate);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

function containsChinese(text: string): boolean {
  return /[\u4e00-\u9fff]/.test(text);
}

/**
 * Parses external AI output (JSON or Markdown bilingual passage with **bold** target words)
 * into a local Story bound strictly to real catalog senseIds. Zero network / zero API cost.
 */
export function parseExternalAiStory(
  rawText: string,
  catalog: Pick<StudyCatalog, 'books' | 'words' | 'getSense'>,
  options?: { bookId?: string; bookCategory?: ExamCategory },
): ImportParseResult {
  const trimmed = rawText.trim();
  if (trimmed.length < 30) {
    return { ok: false, error: '内容过短。请粘贴外部 AI 生成的英文短文（JSON 或双语 Markdown）。' };
  }

  const index = buildSenseIndex(catalog, options?.bookId);
  const json = extractJsonPayload(trimmed);

  let title = '';
  let theme = '外部导入';
  const paragraphs: StoryParagraph[] = [];
  const allMatches: { text: string; senseId: string; hint: string; full: string }[] = [];
  const parsedExercises: ClozeExercise[] = [];

  if (json) {
    title =
      typeof json.title === 'string' && json.title.trim() ? json.title.trim() : '外部 AI 短文';
    theme = typeof json.theme === 'string' && json.theme.trim() ? json.theme.trim() : '外部导入';

    if (Array.isArray(json.paragraphs)) {
      for (const item of json.paragraphs) {
        if (!item || typeof item !== 'object') continue;
        const p = item as Record<string, unknown>;
        const enRaw = typeof p.en === 'string' ? p.en.trim() : '';
        const zhRaw = typeof p.zh === 'string' ? p.zh.trim() : '';
        if (!enRaw) continue;
        const { segments, matched } = parseBoldSegments(enRaw, index);
        allMatches.push(...matched);
        paragraphs.push({
          en: segments,
          zh: zhRaw || '（该段未提供中文译文）',
        });
      }
    }

    if (Array.isArray(json.exercises)) {
      for (const item of json.exercises) {
        if (!item || typeof item !== 'object') continue;
        const ex = item as Record<string, unknown>;
        const sentence = typeof ex.sentence === 'string' ? ex.sentence.trim() : '';
        const before = typeof ex.before === 'string' ? ex.before : '';
        const after = typeof ex.after === 'string' ? ex.after : '';
        const answer = typeof ex.answer === 'string' ? ex.answer.trim() : '';
        const hint =
          typeof ex.hint === 'string' && ex.hint.trim()
            ? ex.hint.trim()
            : '结合上下文填入合适的目标词。';
        if (!answer) continue;
        const resolved = lookupTerm(index, answer);
        if (before || after) {
          parsedExercises.push({
            before,
            after,
            answer: answer.toLowerCase(),
            hint,
            ...(resolved ? { senseId: resolved.senseId } : {}),
          });
        } else if (sentence.includes('_____')) {
          const [b, ...rest] = sentence.split('_____');
          parsedExercises.push({
            before: b ?? '',
            after: rest.join('_____'),
            answer: answer.toLowerCase(),
            hint,
            ...(resolved ? { senseId: resolved.senseId } : {}),
          });
        }
      }
    }
  } else {
    // Plain / Markdown bilingual text parser
    const blocks = trimmed
      .split(/\n{2,}/)
      .map((b) => b.trim())
      .filter(Boolean);

    const enBlocks: string[] = [];
    const zhBlocks: string[] = [];

    for (const block of blocks) {
      if (!title && /^#{1,3}\s+/.test(block)) {
        title = block.replace(/^#{1,3}\s+/, '').trim();
        continue;
      }
      if (/^(?:译文|中文译文|参考答案|语境填空|Cloze|Answer)/i.test(block)) continue;
      if (containsChinese(block) && !/[a-z]{4,}/i.test(block)) {
        zhBlocks.push(block);
      } else if (/[a-z]{3,}/i.test(block)) {
        enBlocks.push(block);
      }
    }

    if (!title) title = '外部 AI 导入短文';
    for (let i = 0; i < enBlocks.length; i += 1) {
      const enRaw = enBlocks[i]!;
      const { segments, matched } = parseBoldSegments(enRaw, index);
      allMatches.push(...matched);
      paragraphs.push({
        en: segments,
        zh: zhBlocks[i] ?? '（未检测到对应中文译文）',
      });
    }
  }

  if (paragraphs.length === 0) {
    return {
      ok: false,
      error:
        '未能识别出有效英文段落。建议使用上方提示词生成 JSON，或粘贴带 **粗体目标词** 的中英双语段落。',
    };
  }

  const derived = deriveClozeFromMatches(allMatches);
  const exercises = (parsedExercises.length > 0 ? parsedExercises : derived).slice(0, 5);
  if (exercises.length === 0) {
    return {
      ok: false,
      error:
        '短文中未检测到可练习的语境填空或 **粗体目标词**。请用 **word** 标出目标词，或使用标准 JSON 提示词。',
    };
  }

  const id = `imported:${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const story: Story = {
    id,
    title: title.slice(0, 60),
    theme,
    bookCategories: options?.bookCategory ? [options.bookCategory] : [],
    paragraphs,
    cloze: exercises[0]!,
    exercises,
  };

  return {
    ok: true,
    story,
    matchedTermCount: new Set(allMatches.map((m) => m.senseId)).size,
  };
}

export const SAMPLE_IMPORT_JSON = JSON.stringify(
  {
    title: '晨雾中的旧书店',
    theme: '外部导入示例',
    paragraphs: [
      {
        en: 'Before the morning **rain** cleared, Maya opened the corner bookshop. A jammed shutter was her first **obstacle**, yet she propped it open with a wooden wedge and switched on the warm reading lamps.',
        zh: '晨雨还未停歇，玛雅便推开了街角书店的门。卡住的百叶窗是她遇到的第一个障碍，但她用木楔支起窗扇，点亮了温暖的阅读灯。',
      },
      {
        en: 'Two regular readers helped her sort a crate of travel essays. By noon they could see quiet **progress** along the oak shelves, and Maya made a **pledge** to keep the back table free for afternoon quiet reading.',
        zh: '两位常客帮她整理了一箱游记散文。到中午，橡木书架已显出安静的进展，玛雅也许下承诺，把后排长桌永远留给午后的静读时光。',
      },
    ],
    exercises: [
      {
        sentence: 'A jammed shutter was her first _____ before the shop could open.',
        answer: 'obstacle',
        hint: '表示挡路的障碍。',
      },
      {
        sentence: 'By noon they could see steady _____ along the oak shelves.',
        answer: 'progress',
        hint: '表示事情向前的进展。',
      },
      {
        sentence: 'Maya made a quiet _____ to reserve the back table for readers.',
        answer: 'pledge',
        hint: '表示郑重的承诺。',
      },
    ],
  },
  null,
  2,
);
