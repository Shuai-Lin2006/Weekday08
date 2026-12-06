import { describe, expect, it } from 'vitest';
import { lexicon as prior } from '../data/editions/full/product';
import { lexicon as formal } from '../data/editions/full/minimal';
import { conciseMeaning, minimalSessionId } from '../src/app/MinimalApp';

describe('minimal formal product', () => {
  it('ships three books and preserves every required and retained sense ID', () => {
    expect(formal.books.map((book) => book.bookId)).toEqual([
      'book_cet4',
      'book_cet6',
      'book_kaoyan',
    ]);
    const senses = new Set(
      formal.words.flatMap((word) => word.senses.map((sense) => sense.senseId)),
    );
    for (const book of formal.books) {
      expect(book.entries).toEqual(prior.books.find((old) => old.bookId === book.bookId)?.entries);
      expect(
        book.entries.every((entry) =>
          [...entry.requiredSenseIds, ...(entry.retainedSenseIds ?? [])].every((id) =>
            senses.has(id),
          ),
        ),
      ).toBe(true);
    }
  });

  it('recognizes only real study links and preserves parentheses in compact meanings', () => {
    expect(minimalSessionId('#/study/study-1')).toBe('study-1');
    for (const route of ['#/flow', '#/story', '#/word/test', '#/me/settings', '#/study/a/b']) {
      expect(minimalSessionId(route)).toBeUndefined();
    }
    expect(conciseMeaning('正确（用于判断；用于评价）；合适；笔直')).toBe(
      '正确（用于判断；用于评价）；合适',
    );
    expect(conciseMeaning('得到，获得，争取')).toBe('得到；获得');
  });
});
