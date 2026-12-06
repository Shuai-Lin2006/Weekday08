import { sessionView } from '../../core/session/session';
import type { Mode, SessionAction, SessionSnapshot } from '../../core/session/types';
import type { LearningRepository } from '../../data/learningRepository';
import { choiceLabels, type createCatalog } from '../../data/lexicon/catalog';
import { editorialArt, type ArtworkId } from './editorialAssets';
import type { Bilingual, SourceDetails } from '../../data/lexicon/types';

export type StudyCatalog = ReturnType<typeof createCatalog>;
export type StudyView = ReturnType<typeof sessionView>;
type Current = Extract<StudyView, { kind: 'step' }>;

export type StudyContent =
  | { kind: 'missing' }
  | { kind: 'recall'; headword: string }
  | { kind: 'objective'; headword: string; options: readonly { optionId: string; label: string }[] }
  | {
      kind: 'revealed';
      headword: string;
      meaning: string;
      context: readonly Bilingual[];
      artwork?: ArtworkId;
      source?: SourceDetails;
      inflections?: Readonly<Record<string, string>>;
    };

export function projectStudyContent(
  catalog: StudyCatalog,
  step: Current,
  mode: Mode,
  bookId?: string,
): StudyContent {
  const entry = catalog.getSense(step.senseId);
  if (!entry || entry.word.wordId !== step.wordId) return { kind: 'missing' };
  const {
    word: { headword: defaultHeadword },
    sense,
  } = entry;
  const source = bookId ? catalog.sourceDetails(bookId, step.wordId, step.senseId) : undefined;
  const headword = source?.headword ?? defaultHeadword;
  if (step.phase === 'recall') return { kind: 'recall', headword };
  if (step.phase === 'objective') {
    const labels = choiceLabels(sense);
    const options = (step.choiceIds ?? []).flatMap((optionId) =>
      labels[optionId] ? [{ optionId, label: labels[optionId] }] : [],
    );
    return options.length === 3 ? { kind: 'objective', headword, options } : { kind: 'missing' };
  }
  if (!step.answerVisible) return { kind: 'missing' };

  const context =
    mode === 'deep'
      ? [
          sense.primaryCollocation,
          sense.basicExample,
          ...(step.depthStage >= 2 ? (sense.extraCollocations ?? []) : []),
        ]
      : step.phase === 'remediation'
        ? [sense.primaryCollocation]
        : step.phase === 'contact' && step.exposureNumber > 1
          ? [sense.basicExample]
          : [];
  return {
    kind: 'revealed',
    headword,
    meaning: sense.coreMeaningZh,
    context: context.filter((item) => item !== undefined),
    source,
    inflections: entry.word.inflections,
    artwork: editorialArt(sense),
  };
}

export function dispatchStudy(
  repository: Pick<LearningRepository, 'dispatch'>,
  snapshot: SessionSnapshot,
  action: SessionAction,
  now: number,
) {
  return repository.dispatch(snapshot.id, { ...action, revision: snapshot.revision, at: now });
}
