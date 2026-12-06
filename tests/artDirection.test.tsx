import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { lexicon } from '../data/editions/free';
import { stories } from '../src/content/stories/full';
import { createCatalog } from '../src/data/lexicon/catalog';
import { StoryReader } from '../src/features/story/StoryPage';
import { StudyStep } from '../src/features/study/StudyPage';

const catalog = createCatalog(lexicon);

describe('weekday 08 asset integration', () => {
  it('uses a shared quiet backdrop without revealing the answer and disables it in focus mode', () => {
    const render = (theme: 'art' | 'focus') =>
      renderToStaticMarkup(
        <StudyStep
          step={{
            kind: 'step',
            senseId: 'w_sunlight.s1',
            wordId: 'w_sunlight',
            phase: 'recall',
            attemptId: 'recall-1',
            depthStage: 0,
            answerVisible: false,
            choiceIds: undefined,
            evidence: undefined,
            exposureNumber: 1,
          }}
          theme={theme}
          catalog={catalog}
          mode="quick"
          onAction={() => {}}
        />,
      );
    const art = render('art');
    expect(art).toContain('study-studio-1200.webp');
    expect(art).toContain('>sunlight</h2>');
    expect(art).not.toMatch(/data-study-answer|data-semantic-art|阳光/);
    expect(render('focus')).not.toContain('study-studio-1200.webp');
  });

  it('associates every built-in story with one of four responsive cover families', () => {
    expect(new Set(stories.map((story) => story.cover))).toEqual(
      new Set(['technology', 'nature', 'growth', 'society']),
    );
    for (const story of stories) {
      const html = renderToStaticMarkup(<StoryReader story={story} catalog={catalog} />);
      expect(html).toContain(`story-${story.cover}-480.webp`);
      expect(html).toContain(`story-${story.cover}-960.webp`);
      expect(html).toContain('loading="lazy"');
      expect(html).toContain(story.title);
    }
  });

  it('renders a text-only reader for stories without curated cover metadata', () => {
    const { cover, ...imported } = stories[0]!;
    expect(cover).toBeDefined();
    const html = renderToStaticMarkup(<StoryReader story={imported} catalog={catalog} />);
    expect(html).not.toContain('story-cover');
    expect(html).toContain(imported.title);
  });
});
