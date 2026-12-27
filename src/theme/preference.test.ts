import { describe, expect, it } from 'vitest';
import { choiceToStore, resolveTheme } from './preference';

describe('theme preference', () => {
  it('follows the system until the visitor chooses', () => {
    expect(resolveTheme(null, 'dark')).toBe('dark');
    expect(resolveTheme(null, 'light')).toBe('light');
    expect(resolveTheme('light', 'dark')).toBe('light');
  });

  it('ignores a stored value it does not know', () => {
    expect(resolveTheme('sepia', 'dark')).toBe('dark');
  });

  it('stores a choice only when it differs from the system', () => {
    expect(choiceToStore('dark', 'light')).toBe('dark');
    expect(choiceToStore('light', 'light')).toBeNull();
  });
});
