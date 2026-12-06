import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { resolveMinimalView } from '../src/app/MinimalApp';

describe('open-source direct access', () => {
  it('opens wordbooks directly on root or unknown hash without any activation gate', () => {
    expect(resolveMinimalView('')).toBe('books');
    expect(resolveMinimalView('#/')).toBe('books');
    expect(resolveMinimalView('#/activate')).toBe('books');
    expect(resolveMinimalView('#/unknown')).toBe('books');
  });

  it('opens study session directly when a valid session hash is present', () => {
    expect(resolveMinimalView('#/study/session-1')).toBe('study');
  });

  it('keeps the minimal study app free of redundant promotional slogans', () => {
    const source = readFileSync(new URL('../src/app/MinimalApp.tsx', import.meta.url), 'utf8');
    expect(source).not.toMatch(/开源体验|免费体验|免费开源|开源免费|本地离线运行/);
  });
});
