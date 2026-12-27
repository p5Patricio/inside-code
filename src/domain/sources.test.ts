import { describe, expect, it } from 'vitest';
import { SECTIONS, type SectionId } from '@/i18n/routes';
import { SOURCES } from './sources';

describe('sources', () => {
  it('backs every section with at least one source', () => {
    for (const id of Object.keys(SECTIONS) as SectionId[]) expect(SOURCES[id].length, id).toBeGreaterThan(0);
  });

  it('uses secure links and never repeats one inside a section', () => {
    for (const [id, items] of Object.entries(SOURCES)) {
      const urls = items.map((s) => s.url);
      expect(urls.every((u) => u.startsWith('https://')), id).toBe(true);
      expect(new Set(urls).size, id).toBe(urls.length);
    }
  });
});
