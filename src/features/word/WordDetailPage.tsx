import { useMemo, useState } from 'react';
import { wordHref } from '../../app/routes';
import { ArrowLeftIcon, ArrowRightIcon, BookmarkIcon } from '../../components/Icons';
import { getMnemonic } from '../../content/mnemonics';
import type { StudyPreferences } from '../../data/studyPreferences';
import {
  isFlowBookmarked,
  loadFlowState,
  saveFlowState,
  toggleFlowBookmark,
} from '../flow/flowStorage';
import { EditorialAccent, EditorialScene } from '../study/EditorialScene';
import { editorialArt } from '../study/editorialAssets';
import type { StudyCatalog } from '../study/studyFlow';
import { selectWordComposition } from '../wordVisual/composition';
import { WordPlate } from '../wordVisual/WordPlate';

type WordDetailProps = {
  catalog: StudyCatalog;
  wordId: string;
  bookId?: string;
  preferences: StudyPreferences;
};

export function WordDetailPage(props: WordDetailProps) {
  return <WordDetail key={props.wordId} {...props} />;
}

function WordDetail({ catalog, wordId, bookId, preferences }: WordDetailProps) {
  const [flowState, setFlowState] = useState(loadFlowState);

  const resolvedContext = useMemo(() => {
    const preferredBook =
      catalog.books.find((b) => b.bookId === (bookId ?? preferences.bookId)) ?? catalog.books[0];
    let matchedBook = preferredBook;
    let entryIndex = preferredBook
      ? preferredBook.entries.findIndex((e) => e.wordId === wordId)
      : -1;
    if (entryIndex < 0) {
      for (const candidate of catalog.books) {
        const idx = candidate.entries.findIndex((e) => e.wordId === wordId);
        if (idx >= 0) {
          matchedBook = candidate;
          entryIndex = idx;
          break;
        }
      }
    }
    const appearances = catalog.books.filter((b) => b.entries.some((e) => e.wordId === wordId));
    if (!matchedBook || entryIndex < 0) {
      const word = catalog.words.find((w) => w.wordId === wordId);
      const sense = word?.senses[0];
      return word && sense
        ? {
            book: preferredBook,
            entryIndex: -1,
            entry: undefined,
            word,
            sense,
            appearances,
          }
        : undefined;
    }
    const entry = matchedBook.entries[entryIndex]!;
    const resolved = catalog.getSense(entry.requiredSenseIds[0]!);
    if (!resolved) return undefined;
    return {
      book: matchedBook,
      entryIndex,
      entry,
      word: resolved.word,
      sense: resolved.sense,
      appearances,
    };
  }, [catalog, wordId, bookId, preferences.bookId]);

  if (!resolvedContext) {
    return (
      <section className="editorial-paper empty-state" role="status">
        <h1>未找到该词条</h1>
        <p>词条可能不属于当前版本，或地址有误。</p>
        <a className="ui-btn ui-btn-primary" href="#/lexicon">
          返回词库浏览
        </a>
      </section>
    );
  }

  const { book, entryIndex, entry, word, sense, appearances } = resolvedContext;
  const source = entry?.sourceDetails;
  const headword = source?.headword ?? word.headword;
  const pos = source?.pos || sense.pos;
  const mnemonic = getMnemonic(word.wordId, sense.senseId);
  const art = preferences.theme === 'focus' ? undefined : editorialArt(sense);
  const composition = selectWordComposition({
    wordId: word.wordId,
    headword,
    pos,
    expandedCount: source?.expanded.length ?? 0,
    inflectionCount: word.inflections ? Object.keys(word.inflections).length : 0,
    mnemonicCategory: mnemonic?.category,
    hasExample: Boolean(sense.basicExample),
  });
  const bookmarked = isFlowBookmarked(flowState, word.wordId);

  const prevEntry = book && entryIndex > 0 ? book.entries[entryIndex - 1] : undefined;
  const nextEntry =
    book && entryIndex >= 0 && entryIndex < book.entries.length - 1
      ? book.entries[entryIndex + 1]
      : undefined;

  return (
    <section
      className="study-poster word-detail-stage"
      data-surface={art ?? 'paper'}
      aria-labelledby="word-detail-heading"
    >
      {art && <EditorialScene key={word.wordId} id={art} motion={preferences.motion} showcase />}

      <header className="poster-top-bar word-detail-topbar">
        <a className="editorial-pill" href="#/lexicon">
          <ArrowLeftIcon size={16} />
          <span>词库</span>
        </a>
        <button
          type="button"
          className="editorial-pill"
          aria-pressed={bookmarked}
          onClick={() => {
            const next = toggleFlowBookmark(flowState, {
              wordId: word.wordId,
              senseId: sense.senseId,
              bookId: book?.bookId ?? preferences.bookId,
            });
            setFlowState(next);
            saveFlowState(next);
          }}
        >
          <BookmarkIcon size={16} filled={bookmarked} />
          <span>{bookmarked ? '已收藏' : '收藏'}</span>
        </button>
      </header>

      <h1 id="word-detail-heading" className="sr-only">
        {headword} 单词详情
      </h1>

      <div className="poster-composition word-detail-body">
        <WordPlate
          composition={composition}
          wordId={word.wordId}
          headword={headword}
          pos={pos}
          coreMeaningZh={sense.coreMeaningZh}
          pronunciation={source?.pronunciation}
          fallbackPronunciation={word.pronunciation}
          expanded={source?.expanded}
          inflections={word.inflections}
          example={sense.basicExample}
          mnemonic={mnemonic}
          displayOrder={entry?.displayOrder}
          hasArtBackdrop={Boolean(art)}
          footerSlot={
            appearances.length > 0 ? (
              <div className="word-appearances" aria-label="收录词书">
                <span className="word-appearances-label">收录于</span>
                {appearances.map((item) => (
                  <a
                    key={item.bookId}
                    className={
                      item.bookId === book?.bookId
                        ? 'word-book-chip word-book-chip-active'
                        : 'word-book-chip'
                    }
                    href={wordHref(word.wordId, item.bookId)}
                  >
                    {item.title}
                  </a>
                ))}
              </div>
            ) : undefined
          }
        />
        {art && <EditorialAccent key={word.wordId} id={art} motion={preferences.motion} />}
      </div>

      {(prevEntry || nextEntry) && book && (
        <footer className="poster-control-dock actions">
          {prevEntry ? (
            <a className="editorial-pill" href={wordHref(prevEntry.wordId, book.bookId)}>
              <ArrowLeftIcon size={16} />
              <span>上一词</span>
            </a>
          ) : (
            <button type="button" disabled>
              上一词
            </button>
          )}
          {nextEntry ? (
            <a
              className="editorial-pill primary-action"
              href={wordHref(nextEntry.wordId, book.bookId)}
            >
              <span>下一词</span>
              <ArrowRightIcon size={16} />
            </a>
          ) : (
            <button type="button" disabled>
              已到末尾
            </button>
          )}
        </footer>
      )}
    </section>
  );
}
