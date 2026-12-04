import type { Story } from '../../content/stories/types';
import type { StudyCatalog } from '../study/studyFlow';

export function storiesForCatalog(
  stories: readonly Story[],
  catalog: Pick<StudyCatalog, 'getSense'>,
) {
  return stories.filter((story) =>
    story.paragraphs.every((paragraph) =>
      paragraph.en.every(
        (segment) => typeof segment === 'string' || Boolean(catalog.getSense(segment.senseId)),
      ),
    ),
  );
}

export function checkCloze(input: string, expected: string): 'empty' | 'incorrect' | 'correct' {
  const normalize = (text: string) => text.normalize('NFKC').trim().toLowerCase();
  const value = normalize(input);
  if (!value) return 'empty';
  return value === normalize(expected) ? 'correct' : 'incorrect';
}
