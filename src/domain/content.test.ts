import { describe, expect, it } from 'vitest';
import { LANGUAGES } from './languages';
import { USES } from './fit';
import { TYPING_CASES } from './typing';
import { PACKAGED_APPS } from './packaging';
import { BLOCKS, hydratedBlocks } from './islands';
import { describeLayers } from './pageLayers';

describe('content', () => {
  it('every use has a first choice and every language is the first choice of something', () => {
    for (const use of USES) expect(Object.values(use.levels), use.id).toContain(3);
    for (const { id } of LANGUAGES) expect(USES.some((u) => u.levels[id] === 3), id).toBe(true);
  });

  it('typing cases cover the three possible outcomes', () => {
    expect(new Set(TYPING_CASES.map((c) => c.caught))).toEqual(new Set(['build', 'run', 'never']));
  });

  it('packaged apps are ordered by size and their parts fill the box', () => {
    const edges = PACKAGED_APPS.map((a) => a.edge);
    expect(edges).toEqual([...edges].sort((a, b) => a - b));
    for (const app of PACKAGED_APPS) {
      expect(app.parts.reduce((sum, p) => sum + p.share, 0), app.id).toBeCloseTo(1);
    }
  });

  it('only islands leave static blocks without javascript', () => {
    expect(hydratedBlocks('spa')).toHaveLength(BLOCKS.length);
    expect(hydratedBlocks('ssr')).toHaveLength(BLOCKS.length);
    expect(hydratedBlocks('islands')).toEqual(['header', 'carousel']);
  });

  it('describes each of the eight layer combinations differently', () => {
    const texts = new Set<string>();
    for (const html of [true, false]) for (const css of [true, false]) for (const js of [true, false]) {
      texts.add(describeLayers({ html, css, js }).en);
    }
    expect(texts.size).toBe(8);
  });
});
