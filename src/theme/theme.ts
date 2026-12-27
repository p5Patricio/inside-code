import { useSyncExternalStore } from 'react';
import { choiceToStore, resolveTheme, type Theme } from './preference';

/** Also read by the inline script in Base.astro, which runs before the first paint. */
const KEY = 'color-scheme';
const CHANGE = 'themechange';

const systemQuery = () => window.matchMedia('(prefers-color-scheme: dark)');
const systemTheme = (): Theme => (systemQuery().matches ? 'dark' : 'light');
const schemeMeta = () => document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')!;

export const currentTheme = (): Theme => resolveTheme(schemeMeta().content, systemTheme());

function show(stored: Theme | null) {
  schemeMeta().content = stored ?? 'light dark';
  announce();
}

function announce() {
  const field = getComputedStyle(document.documentElement).backgroundColor;
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => { meta.content = field; });
  window.dispatchEvent(new Event(CHANGE));
}

export function toggleTheme() {
  const stored = choiceToStore(currentTheme() === 'dark' ? 'light' : 'dark', systemTheme());
  try {
    if (stored) localStorage.setItem(KEY, stored);
    else localStorage.removeItem(KEY);
  } catch {
    // Storage can be blocked. The theme still changes for this visit.
  }
  show(stored);
}

/** Follows the system and the other tabs. */
export function watchTheme() {
  announce();
  systemQuery().addEventListener('change', announce);
  window.addEventListener('storage', (event) => {
    if (event.key === KEY || event.key === null) show(event.newValue === 'light' || event.newValue === 'dark' ? event.newValue : null);
  });
}

const subscribe = (notify: () => void) => {
  window.addEventListener(CHANGE, notify);
  return () => window.removeEventListener(CHANGE, notify);
};

export const useTheme = () => useSyncExternalStore<Theme>(subscribe, currentTheme, () => 'light');

/** Scenes draw on demand. During a view transition the browser stops animation frames, so they register here to be redrawn by hand. */
const repainters = new Set<() => void>();
export function onRepaint(repaint: () => void) {
  repainters.add(repaint);
  return () => void repainters.delete(repaint);
}
export const repaintScenes = () => repainters.forEach((repaint) => repaint());
