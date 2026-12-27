import { describe, expect, it } from 'vitest';
import { href } from './routes';

describe('routes', () => {
  it('gives each language its own address', () => {
    expect(href('home', 'es')).toBe('/');
    expect(href('home', 'en')).toBe('/en/');
    expect(href('languages', 'es')).toBe('/lenguajes/');
    expect(href('languages', 'en')).toBe('/en/languages/');
  });

  it('points to a section in the language of the page', () => {
    expect(href('languages', 'es', 'types')).toBe('/lenguajes/#tipos');
    expect(href('languages', 'en', 'types')).toBe('/en/languages/#types');
  });

  it('keeps working when the site is served from a subfolder', () => {
    expect(href('home', 'es', undefined, '/inside-code')).toBe('/inside-code/');
    expect(href('web', 'en', undefined, '/inside-code/')).toBe('/inside-code/en/web/');
  });
});
