import { describe, expect, it } from 'vitest';
import { hydratedBlocks } from './islands';
import { describeLayers } from './pageLayers';
import { REQUEST_STEPS } from './request';

const onOff = [true, false];

describe('page layers', () => {
  it.each(['es', 'en'] as const)('explains each combination of HTML, CSS and JavaScript differently (%s)', (locale) => {
    const texts = onOff.flatMap((html) => onOff.flatMap((css) => onOff.map((js) => describeLayers({ html, css, js })[locale])));
    expect(new Set(texts).size).toBe(8);
  });
});

describe('page delivery', () => {
  it('sends JavaScript for every block unless the page uses islands', () => {
    expect(hydratedBlocks('spa')).toHaveLength(5);
    expect(hydratedBlocks('ssr')).toHaveLength(5);
    expect(hydratedBlocks('islands')).toEqual(['header', 'carousel']);
  });
});

describe('request', () => {
  it('leaves from the browser, returns to it, and only the server talks to the database', () => {
    const route = REQUEST_STEPS.map((step) => step.at);
    expect(route.at(0)).toBe('browser');
    expect(route.at(-1)).toBe('browser');
    route.forEach((place, i) => {
      if (place !== 'database') return;
      expect(route[i - 1]).toBe('server');
      expect(route[i + 1]).toBe('server');
    });
  });
});
