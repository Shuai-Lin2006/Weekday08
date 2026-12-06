import { MNEMONIC_CATEGORY_LABELS, type MnemonicEntry } from '../../content/mnemonics/types';
import type { Bilingual, SourceDetails } from '../../data/lexicon/types';
import { SparklesIcon } from '../../components/Icons';
import { LocalPronunciation } from '../study/LocalPronunciation';
import {
  COMPOSITION_META,
  INFLECTION_LABELS,
  formatFolio,
  formatPronunciationLines,
  type WordCompositionId,
} from './composition';

function PlateOrnament({ composition }: { composition: WordCompositionId }) {
  if (composition === 'kinetic') {
    return (
      <svg
        className="plate-ornament plate-ornament-kinetic"
        viewBox="0 0 320 48"
        aria-hidden="true"
      >
        <path
          d="M4 38 C 78 6, 178 44, 314 10"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="314" cy="10" r="3" fill="currentColor" />
      </svg>
    );
  }
  if (composition === 'quiet') {
    return (
      <svg className="plate-ornament plate-ornament-quiet" viewBox="0 0 120 20" aria-hidden="true">
        <line x1="0" y1="10" x2="48" y2="10" stroke="currentColor" strokeWidth="1" opacity="0.35" />
        <circle cx="60" cy="10" r="2.2" fill="currentColor" opacity="0.65" />
        <line
          x1="72"
          y1="10"
          x2="120"
          y2="10"
          stroke="currentColor"
          strokeWidth="1"
          opacity="0.35"
        />
      </svg>
    );
  }
  if (composition === 'story') {
    return (
      <svg className="plate-ornament plate-ornament-quote" viewBox="0 0 42 32" aria-hidden="true">
        <path
          d="M15.2 2.4C8.4 6.1 4.2 12.1 4.2 19.6c0 5.4 3.4 9.2 8.2 9.2 4.3 0 7.4-3.1 7.4-7.2 0-3.9-2.8-6.6-6.5-6.6-.9 0-1.9.2-2.7.6.8-4.1 3.7-7.6 7.8-9.8l-3.2-3.4Zm19.4 0c-6.8 3.7-11 9.7-11 17.2 0 5.4 3.4 9.2 8.2 9.2 4.3 0 7.4-3.1 7.4-7.2 0-3.9-2.8-6.6-6.5-6.6-.9 0-1.9.2-2.7.6.8-4.1 3.7-7.6 7.8-9.8l-3.2-3.4Z"
          fill="currentColor"
          opacity="0.14"
        />
      </svg>
    );
  }
  return null;
}

export function WordPlate({
  composition,
  wordId,
  headword,
  pos,
  coreMeaningZh,
  pronunciation,
  fallbackPronunciation,
  expanded,
  inflections,
  example,
  mnemonic,
  displayOrder,
  showDetails = true,
  showExpanded = true,
  hasArtBackdrop = false,
  heroArtwork,
  footerSlot,
  compact = false,
}: {
  composition: WordCompositionId;
  wordId: string;
  headword: string;
  pos?: string;
  coreMeaningZh: string;
  pronunciation?: SourceDetails['pronunciation'];
  fallbackPronunciation?: { ipaUs: string; ipaUk?: string };
  expanded?: SourceDetails['expanded'];
  inflections?: Readonly<Record<string, string>>;
  example?: Bilingual;
  mnemonic?: MnemonicEntry;
  displayOrder?: number;
  showDetails?: boolean;
  showExpanded?: boolean;
  hasArtBackdrop?: boolean;
  heroArtwork?: string;
  footerSlot?: React.ReactNode;
  compact?: boolean;
}) {
  const meta = COMPOSITION_META[composition];
  const ipaLines = formatPronunciationLines(pronunciation, fallbackPronunciation);
  const inflectionEntries = inflections ? Object.entries(inflections) : [];
  const wordLen = headword.trim().length;
  const folio = formatFolio(displayOrder, wordId);

  return (
    <div
      className={compact ? 'word-plate word-plate-compact' : 'word-plate'}
      data-composition={composition}
      data-has-art={hasArtBackdrop ? 'true' : undefined}
    >
      <div className="plate-folio-bar">
        <span className="plate-folio-no" lang="en">
          {folio}
        </span>
        <span className="plate-folio-kind">
          <span lang="en">{meta.code}</span> · {meta.label}
        </span>
      </div>

      <div className="plate-layout">
        <div className="plate-hero-zone" data-plate-art={heroArtwork ? '' : undefined}>
          {heroArtwork && (
            <img
              className="plate-art-image"
              src={heroArtwork}
              alt=""
              loading="lazy"
              decoding="async"
            />
          )}
          <div className="plate-pron-row">
            <LocalPronunciation headword={headword} />
            {pos && <span className="plate-pos-tag">{pos}</span>}
          </div>

          <h2
            className="art-hero-word plate-word"
            data-long={wordLen >= 11 ? 'true' : undefined}
            data-xl={wordLen >= 15 ? 'true' : undefined}
            lang="en"
          >
            {headword}
          </h2>

          {ipaLines.length > 0 && (
            <p className="plate-ipa-line">
              {ipaLines.map(({ label, ipa }) => `${label} /${ipa}/`).join(' · ')}
            </p>
          )}

          <PlateOrnament composition={composition} />
        </div>

        {showDetails && (
          <div className="plate-detail-zone">
            <p className="art-meaning plate-meaning">{coreMeaningZh}</p>

            {composition === 'morphology' && inflectionEntries.length > 0 && (
              <div className="plate-morph-grid" data-inflections="true" aria-label="词形变化构图">
                {inflectionEntries.map(([key, value]) => (
                  <div key={key} className="plate-morph-cell">
                    <span className="plate-morph-key">{INFLECTION_LABELS[key] ?? key}</span>
                    <strong className="plate-morph-val" lang="en">
                      {value}
                    </strong>
                  </div>
                ))}
              </div>
            )}

            {example && (
              <blockquote className="plate-example">
                <p className="plate-example-en" lang="en">
                  {example.en}
                </p>
                <p className="plate-example-zh">{example.zh}</p>
              </blockquote>
            )}

            {composition !== 'morphology' && showExpanded && inflectionEntries.length > 0 && (
              <p className="plate-inflections-inline" data-inflections="true">
                词形：
                {inflectionEntries
                  .map(([key, value]) => `${INFLECTION_LABELS[key] ?? key} ${value}`)
                  .join(' · ')}
              </p>
            )}

            {mnemonic && (
              <aside
                className="flow-mnemonic plate-mnemonic"
                data-mnemonic-category={mnemonic.category}
                aria-label="记忆灵感"
              >
                <p className="flow-mnemonic-head">
                  <SparklesIcon size={14} />
                  <span className="flow-mnemonic-badge">
                    {MNEMONIC_CATEGORY_LABELS[mnemonic.category]}
                  </span>
                  <strong>{mnemonic.title}</strong>
                </p>
                <p className="flow-mnemonic-body">{mnemonic.content}</p>
                {mnemonic.pronunciationGuard && (
                  <p className="flow-mnemonic-guard">{mnemonic.pronunciationGuard}</p>
                )}
              </aside>
            )}

            {showExpanded && expanded && expanded.length > 0 && (
              <details className="plate-expanded">
                <summary>展开全部释义（{expanded.length}）</summary>
                <ul>
                  {expanded.map(([itemPos, meaning], idx) => (
                    <li key={`${idx}:${itemPos}:${meaning}`}>
                      {itemPos && <span className="plate-exp-pos">{itemPos}</span>}{' '}
                      <span>{meaning}</span>
                    </li>
                  ))}
                </ul>
              </details>
            )}

            {footerSlot}
          </div>
        )}
      </div>
    </div>
  );
}
