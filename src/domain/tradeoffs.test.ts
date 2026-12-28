import { describe, expect, it } from 'vitest';
import { ASSEMBLIES } from './assembly';
import { DELIVERIES } from './islands';
import { LANGUAGES } from './languages';
import { PACKAGED_APPS } from './packaging';
import { RUNTIMES } from './runtimes';
import { STACKS } from './stacks';
import type { Tradeoffs } from './tradeoffs';

const OPTIONS: [string, { id: string; tradeoffs: Tradeoffs }[]][] = [
  ['languages', LANGUAGES],
  ['packaged apps', PACKAGED_APPS],
  ['runtimes', RUNTIMES],
  ['assemblies', ASSEMBLIES],
  ['stacks', STACKS],
  ['deliveries', DELIVERIES],
];

describe('tradeoffs', () => {
  it.each(OPTIONS)('every option of %s shows what it gives and what it costs', (_, options) => {
    for (const { id, tradeoffs } of options) {
      expect(tradeoffs.gains.length, id).toBeGreaterThan(0);
      expect(tradeoffs.costs.length, id).toBeGreaterThan(0);
    }
  });

  it('never repeats a sentence between options', () => {
    const texts = OPTIONS.flatMap(([, options]) => options.flatMap(({ tradeoffs }) => [...tradeoffs.gains, ...tradeoffs.costs].map((t) => t.en)));
    expect(new Set(texts).size).toBe(texts.length);
  });
});
