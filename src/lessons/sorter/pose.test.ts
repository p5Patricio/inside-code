import { describe, expect, it } from 'vitest';
import { CPU_HEIGHT, PUSH_TIME, TRANSLATE_TIME, sorterPose } from './pose';

describe('sorterPose', () => {
  it('pushing never gets the sphere inside and returns it to rest', () => {
    for (let t = 0; t <= PUSH_TIME; t += 0.02) {
      const pose = sorterPose('pushing', t);
      expect(pose.y).toBeGreaterThan(CPU_HEIGHT);
      expect(pose.form).toBe(0);
    }
    expect(sorterPose('pushing', PUSH_TIME).y).toBeCloseTo(sorterPose('resting', 0).y);
  });

  it('only enters the processor once it is a full cube', () => {
    for (let t = 0; t <= TRANSLATE_TIME; t += 0.01) {
      const pose = sorterPose('translating', t);
      if (pose.form < 1) expect(pose.y).toBeGreaterThan(CPU_HEIGHT);
    }
  });

  it('translating ends exactly where the inside state begins', () => {
    const end = sorterPose('translating', TRANSLATE_TIME);
    const inside = sorterPose('inside', 0);
    for (const key of ['y', 'form', 'ringY', 'power', 'squash'] as const) expect(end[key]).toBeCloseTo(inside[key]);
  });
});
