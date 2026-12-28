import { describe, expect, it } from 'vitest';
import { DIE_BLOCKS, MACHINE_CODE_BYTES, STEPS, hex } from './processor';

describe('processor walkthrough', () => {
  it('uses the real encoding of "mov eax, 5"', () => {
    expect(hex(MACHINE_CODE_BYTES)).toBe('B8 05 00 00 00');
    const [, ...value] = MACHINE_CODE_BYTES;
    expect(value.reduce((sum, byte, i) => sum + byte * 256 ** i, 0)).toBe(5);
  });

  it('only lights blocks that exist on the die', () => {
    const ids = DIE_BLOCKS.map((b) => b.id);
    for (const step of STEPS) if (step.block) expect(ids).toContain(step.block);
  });

  it('opens the package before showing anything inside it', () => {
    for (const step of STEPS) if (step.block) expect(step.open, step.id).toBe(true);
  });

  it('draws blocks inside the die without overlaps', () => {
    for (const a of DIE_BLOCKS) {
      const [x, y, w, h] = a.area;
      expect(x >= 0 && y >= 0 && x + w <= 1 && y + h <= 1, a.id).toBe(true);
      for (const b of DIE_BLOCKS) {
        if (a === b) continue;
        const [bx, by, bw, bh] = b.area;
        expect(x < bx + bw && bx < x + w && y < by + bh && by < y + h, `${a.id}/${b.id}`).toBe(false);
      }
    }
  });
});
