import type { SourceDetails as Details } from '../../data/lexicon/types';

const INFLECTION_LABELS: Readonly<Record<string, string>> = {
  plural: '复数',
  thirdPerson: '三单',
  past: '过去式',
  pastParticiple: '过去分词',
  presentParticiple: '现在分词',
  comparative: '比较级',
  superlative: '最高级',
};

export function SourceDetails({
  source,
  showExpanded,
  inflections,
}: {
  source: Details;
  showExpanded: boolean;
  inflections?: Readonly<Record<string, string>>;
}) {
  const phonetics = source.pronunciation.flatMap((values, index) =>
    values.length ? [`${['美式', '英式', '原资料音标'][index]} /${values.join('；')}/`] : [],
  );
  const forms = inflections
    ? Object.entries(inflections).map(([key, value]) => `${INFLECTION_LABELS[key] ?? key} ${value}`)
    : [];
  return (
    <>
      {(source.pos || phonetics.length > 0) && (
        <p className="art-context">{[source.pos, ...phonetics].filter(Boolean).join(' · ')}</p>
      )}
      {showExpanded && forms.length > 0 && (
        <p className="art-context" data-inflections>
          词形：{forms.join(' · ')}
        </p>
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
