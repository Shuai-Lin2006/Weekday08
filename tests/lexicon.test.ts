import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { lexicon as free } from '../data/editions/free';
import { lexicon as full } from '../data/editions/full';
import { newProgress } from '../src/core/memory/progress';
import { createCatalog } from '../src/data/lexicon/catalog';
import { LearningDb } from '../src/data/learningDb';
import { LearningRepository } from '../src/data/learningRepository';

const catalog = createCatalog(full);
const at = Date.UTC(2026, 11, 3);

describe('versioned edition lexicons', () => {
  it('validates shape, stable IDs, references and unverified provenance for 15 development words', () => {
    expect(full.words).toHaveLength(15);
    expect(free.words).toHaveLength(8);
    expect(new Set(full.words.map(({ wordId }) => wordId)).size).toBe(full.words.length);
    const ids = full.words.flatMap((word) => word.senses.map(({ senseId }) => senseId));
    expect(new Set(ids).size).toBe(ids.length);
    for (const word of full.words) {
      expect(word.frequencyMeta).toEqual({ source: 'unverified', rank: null });
      expect(word.provenance).toMatchObject({
        contentVersion: full.contentVersion,
        reviewStatus: 'draft',
      });
      if (word.headword.length > 12) expect(word.syllableBreaks?.join('')).toBe(word.headword);
      for (const [index, sense] of word.senses.entries()) {
        expect(sense.senseId).toBe(`${word.wordId}.s${index + 1}`);
        expect(new Set([sense.coreMeaningZh, ...(sense.distractorMeaningsZh ?? [])]).size).toBe(3);
      }
    }
    for (const book of full.books) {
      expect(book.syllabusReference).toBe('pending_verification');
      for (const entry of book.entries) {
        expect(entry.selectionBasis).toBe('pedagogical_curated');
        for (const id of [...entry.requiredSenseIds, ...(entry.optionalSenseIds ?? [])]) {
          expect(catalog.getSense(id)?.word.wordId).toBe(entry.wordId);
        }
      }
    }
    for (const word of free.words) {
      for (const sense of word.senses)
        expect(catalog.getSense(sense.senseId)?.sense).toEqual(sense);
    }
    expect(catalog.getSense('w_maintain.s2')).toBeDefined();
    expect(createCatalog(free).getSense('w_maintain.s2')).toBeUndefined();
    expect(full.books.map(({ category }) => category)).toEqual([
      'free_trial',
      'zhongkao',
      'gaokao',
      'cet4',
      'cet6',
      'kaoyan',
    ]);
  });

  it('supports both prioritized paths without cloning shared IDs', () => {
    expect(catalog.candidates('book_cet4', 'core_first')[0]?.senseId).toBe('w_maintain.s1');
    expect(catalog.candidates('book_cet4', 'foundation_boost')[0]?.senseId).toBe('w_obstacle.s1');
    expect(
      catalog.candidates('book_cet4', 'full').find(({ senseId }) => senseId === 'w_maintain.s2')
        ?.requiresDepthOf?.stage,
    ).toBe(3);
    expect(
      catalog.candidates('book_cet6', 'full').find(({ senseId }) => senseId === 'w_maintain.s2')
        ?.requiresDepthOf?.stage,
    ).toBe(2);
  });

  it('reuses one Dexie progress row across exams and unlocks secondary senses by depth', async () => {
    const db = new LearningDb('r2-cross-book-test');
    const repository = new LearningRepository(db);
    const senseId = 'w_maintain.s1';
    try {
      await db.senseProgress.put({
        ...newProgress(senseId),
        depthStage: 2,
        memoryState: 'known_manual',
        markedKnownAt: at,
        introducedAt: at,
        updatedAt: at,
      });
      const start = (book: string) =>
        repository.start({
          id: book,
          now: at,
          seed: 17,
          utcOffsetMinutes: 480,
          mode: 'deep',
          minutes: 15,
          candidates: catalog.candidates(book, 'full'),
        });
      const cet4 = await start('book_cet4');
      const cet6 = await start('book_cet6');
      expect(cet4.items.find((item) => item.senseId === senseId)).toMatchObject({
        depthStage: 2,
        known: true,
      });
      expect(cet6.items.find((item) => item.senseId === senseId)).toMatchObject({
        depthStage: 2,
        known: true,
      });
      expect(cet4.items.some((item) => item.senseId === 'w_maintain.s2')).toBe(false);
      expect(cet6.items.some((item) => item.senseId === 'w_maintain.s2')).toBe(true);
      expect(await db.senseProgress.count()).toBe(1);
    } finally {
      await db.delete();
    }
  });
});
