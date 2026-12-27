import { repaintScenes, toggleTheme } from './theme';

const nextTask = () => new Promise((resolve) => setTimeout(resolve, 0));

/** Changes the theme as a wave that leaves the button and covers the page. */
export async function waveFrom(button: HTMLElement) {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still || !document.startViewTransition) return toggleTheme();

  const root = document.documentElement;
  const { left, top, width, height } = button.getBoundingClientRect();
  const x = left + width / 2;
  const y = top + height / 2;
  const reach = Math.hypot(Math.max(x, root.clientWidth - x), Math.max(y, window.innerHeight - y));
  root.style.setProperty('--wave-x', `${x}px`);
  root.style.setProperty('--wave-y', `${y}px`);
  root.style.setProperty('--wave-reach', `${Math.ceil(reach)}px`);
  root.classList.add('theme-wave');

  const transition = document.startViewTransition(async () => {
    toggleTheme();
    // React needs a turn to hand the new colours to the 3D scenes.
    await nextTask();
    await nextTask();
    repaintScenes();
  });
  current = transition;
  await transition.finished.catch(() => {});
  if (current === transition) root.classList.remove('theme-wave');
}

let current: ViewTransition | undefined;
