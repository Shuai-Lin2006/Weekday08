import { useState } from 'react';
import type { StudyPreferences } from '../../data/studyPreferences';
import { EditorialAccent, EditorialScene } from '../study/EditorialScene';
import { SourceDetails } from '../study/SourceDetails';
import { LocalPronunciation } from '../study/LocalPronunciation';
import { editorialArt } from '../study/editorialAssets';
import type { StudyCatalog } from '../study/studyFlow';
import { flowWords, moveFlow } from './flowSelection';

export function FlowPage({
  catalog,
  preferences,
}: {
  catalog: StudyCatalog;
  preferences: StudyPreferences;
}) {
  const [cursor, setCursor] = useState(0);
  const items = flowWords(catalog, preferences.bookId);
  const current = items[cursor];
  if (!current) {
    return (
      <section className="editorial-paper">
        <h1>刷词</h1>
        <p role="status">当前词书没有可浏览的词。</p>
        <a href="#/settings">选择词书</a>
      </section>
    );
  }
  const { word, sense } = current;
  const source = catalog.sourceDetails(preferences.bookId, word.wordId, sense.senseId);
  const headword = source?.headword ?? word.headword;
  const art = preferences.theme === 'focus' ? undefined : editorialArt(sense);
  return (
    <section className="study-poster" data-surface={art ?? 'paper'} aria-labelledby="flow-title">
      {art && <EditorialScene key={word.wordId} id={art} motion={preferences.motion} showcase />}
      <header className="poster-top-bar">
        <h1 className="feature-label" id="flow-title">
          刷词
        </h1>
        <span className="flow-count" role="status">
          浏览 {cursor + 1} / {items.length}
        </span>
      </header>
      <div className="poster-composition">
        <LocalPronunciation headword={headword} />
        <h2
          className="art-hero-word"
          data-long={headword.length >= 11 ? 'true' : undefined}
          lang="en"
        >
          {headword}
        </h2>
        {art && <EditorialAccent key={word.wordId} id={art} motion={preferences.motion} />}
        <p className="art-meaning">{sense.coreMeaningZh}</p>
        {source && <SourceDetails source={source} showExpanded />}
        {!source && sense.basicExample && (
          <p className="art-context" lang="en">
            {sense.basicExample.en}
          </p>
        )}
      </div>
      <footer>
        {cursor === items.length - 1 && <p role="status">已到词书末尾。</p>}
        <div className="poster-control-dock actions">
          <button
            type="button"
            disabled={cursor === 0}
            onClick={() => setCursor((index) => moveFlow(index, -1, items.length))}
          >
            上一词
          </button>
          <button
            type="button"
            className="primary-action"
            disabled={cursor >= items.length - 1}
            onClick={() => setCursor((index) => moveFlow(index, 1, items.length))}
          >
            下一词
          </button>
        </div>
      </footer>
    </section>
  );
}
