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

  it('packaged apps are ordered by size and their parts fit on the board without touching', () => {
    const areas = PACKAGED_APPS.map((a) => a.board[0] * a.board[1]);
    expect(areas).toEqual([...areas].sort((a, b) => a - b));
    for (const { id, board, parts } of PACKAGED_APPS) {
      for (const { area: [x, z, w, d] } of parts) {
        expect(Math.abs(x) + w / 2, id).toBeLessThan(board[0] / 2 - 0.1);
        expect(Math.abs(z) + d / 2, id).toBeLessThan(board[1] / 2 - 0.1);
      }
      parts.forEach((a, i) => parts.slice(i + 1).forEach((b) => {
        const apart = Math.abs(a.area[0] - b.area[0]) - (a.area[2] + b.area[2]) / 2 > 0.08 || Math.abs(a.area[1] - b.area[1]) - (a.area[3] + b.area[3]) / 2 > 0.08;
        expect(apart, id).toBe(true);
      }));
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
