import type { SourceDetails as Details } from '../../data/lexicon/types';

export function SourceDetails({
  source,
  showExpanded,
}: {
  source: Details;
  showExpanded: boolean;
}) {
  const phonetics = source.pronunciation.flatMap((values, index) =>
    values.length ? [`${['美式', '英式', '原资料音标'][index]} /${values.join('；')}/`] : [],
  );
  return (
    <>
      {(source.pos || phonetics.length > 0) && (
        <p className="art-context">{[source.pos, ...phonetics].filter(Boolean).join(' · ')}</p>
      )}
      {showExpanded && source.expanded.length > 0 && (
        <details className="art-context">
          <summary>展开释义</summary>
          <ul>
            {source.expanded.map(([pos, meaning]) => (
              <li key={`${pos}:${meaning}`}>{[pos, meaning].filter(Boolean).join(' ')}</li>
            ))}
          </ul>
        </details>
      )}
    </>
  );
}
