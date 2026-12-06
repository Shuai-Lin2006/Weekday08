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
});
