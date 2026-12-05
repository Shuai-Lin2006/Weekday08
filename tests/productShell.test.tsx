import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { lexicon, pledge as pledgeWord } from '../data/editions/free';
import { cacheStatus, isInstallPrompt } from '../src/app/pwaLifecycle';
import { parseRoute, studyHref } from '../src/app/routes';
import type { SessionSnapshot } from '../src/core/session/types';
import { createCatalog } from '../src/data/lexicon/catalog';
import { StudyStep } from '../src/features/study/StudyPage';
import {
  dispatchStudy,
  projectStudyContent,
  type StudyView,
} from '../src/features/study/studyFlow';

const catalog = createCatalog(lexicon);
type Current = Extract<StudyView, { kind: 'step' }>;
const recall: Current = {
  kind: 'step',
  senseId: 'w_pledge.s1',
  wordId: 'w_pledge',
  phase: 'recall',
  attemptId: 'session:3',
  depthStage: 0,
  answerVisible: false,
  choiceIds: undefined,
  evidence: undefined,
  exposureNumber: 3,
};
const pledge = pledgeWord.senses[0]!;

function html(step: Current, mode: 'quick' | 'deep' = 'quick') {
  return renderToStaticMarkup(
    <StudyStep step={step} catalog={catalog} mode={mode} onAction={() => {}} />,
  );
}

describe('R2-B shell contracts', () => {
  it('resolves four offline-safe routes and rejects unknown or malformed paths', () => {
    expect(parseRoute('')).toEqual({ page: 'home' });
    expect(parseRoute('#/')).toEqual({ page: 'home' });
    expect(parseRoute('#/study')).toEqual({ page: 'study' });
    expect(parseRoute(studyHref('local-07'))).toEqual({ page: 'study', sessionId: 'local-07' });
    expect(parseRoute('#/stats')).toEqual({ page: 'stats' });
    expect(parseRoute('#/settings')).toEqual({ page: 'settings' });
    expect(parseRoute('#/study/foo/bar')).toEqual({ page: 'missing' });
    expect(parseRoute('#/not-found')).toEqual({ page: 'missing' });
  });

  it('renders only the headword and rating controls for unhinted recall', () => {
    expect(projectStudyContent(catalog, recall, 'quick')).toEqual({
      kind: 'recall',
      headword: 'pledge',
    });
    for (const mode of ['quick', 'deep'] as const) {
      const markup = html(recall, mode);
      expect(markup).toContain('pledge');
      expect(markup).toContain('想起来了');
      for (const secret of [
        pledge.coreMeaningZh,
        pledge.primaryCollocation.en,
        pledge.basicExample.en,
        'data-study-answer',
      ]) {
        expect(markup).not.toContain(secret);
      }
    }
    expect(html(recall)).not.toContain('提前查看释义');
    expect(html(recall, 'deep')).toContain('费力想起');
  });

  it('uses engine option order and reveals no correct answer marker or semantic context during a probe', () => {
    const step = {
      ...recall,
      phase: 'objective' as const,
      choiceIds: ['option-c', 'option-a', 'option-b'],
    };
    const model = projectStudyContent(catalog, step, 'quick');
    expect(model).toEqual({
      kind: 'objective',
      headword: 'pledge',
      options: [
        { optionId: 'option-c', label: pledge.distractorMeaningsZh![1] },
        { optionId: 'option-a', label: pledge.distractorMeaningsZh![0] },
        { optionId: 'option-b', label: pledge.coreMeaningZh },
      ],
    });
    const markup = html(step);
    expect(markup).not.toMatch(/data-study-answer|option-b|正确答案/);
    expect(markup).not.toContain(pledge.basicExample.en);
    expect(markup).not.toContain('想起来了');
  });

  it('shows an example on the second quick contact and gates every answer on the engine projection', () => {
    const first = { ...recall, phase: 'contact' as const, answerVisible: true, exposureNumber: 1 };
    expect(html(first)).toContain(pledge.coreMeaningZh);
    expect(html(first)).not.toContain(pledge.basicExample.en);
    expect(html({ ...first, exposureNumber: 2 })).toContain(pledge.basicExample.en);
    expect(html({ ...first, answerVisible: false })).not.toContain(pledge.coreMeaningZh);
    const verified = {
      ...recall,
      phase: 'verify' as const,
      answerVisible: true,
      evidence: { kind: 'subjective' as const, grade: 'good' as const },
    };
    expect(html(verified)).toContain('确认结果');
    expect(html(verified)).toContain(pledge.coreMeaningZh);
  });

  it('forwards a single command with the viewed revision, attempt and live time', async () => {
    const snapshot = { id: 'session', revision: 17 } as SessionSnapshot;
    const dispatch = vi.fn(async () => snapshot);
    await expect(
      dispatchStudy({ dispatch }, snapshot, { type: 'confirm', attemptId: 'session:3' }, 1234),
    ).resolves.toBe(snapshot);
    expect(dispatch).toHaveBeenCalledExactlyOnceWith('session', {
      type: 'confirm',
      attemptId: 'session:3',
      revision: 17,
      at: 1234,
    });
  });

  it('distinguishes initial precache, active cache and versions waiting for old tabs to close', () => {
    const sw = (state: ServiceWorkerState) => ({ state }) as ServiceWorker;
    expect(cacheStatus({ active: null, waiting: null, installing: sw('installing') })).toBe(
      'pending',
    );
    expect(cacheStatus({ active: sw('activated'), waiting: null, installing: null })).toBe('ready');
    expect(
      cacheStatus({ active: sw('activated'), waiting: sw('installed'), installing: null }),
    ).toBe('update');
    expect(cacheStatus({ active: null, waiting: null, installing: sw('redundant') })).toBe('error');
  });

  it('only accepts installation events with the native prompt interface', () => {
    expect(isInstallPrompt(new Event('beforeinstallprompt'))).toBe(false);
    const event = Object.assign(new Event('beforeinstallprompt'), {
      prompt: async () => undefined,
      userChoice: Promise.resolve({ outcome: 'dismissed' }),
    });
    expect(isInstallPrompt(event)).toBe(true);
  });
});
