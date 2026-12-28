import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';

type Draw = (context: CanvasRenderingContext2D, width: number, height: number) => void;

/** Texture painted in code, so realistic surfaces need no image downloads. */
export function useSurface(width: number, height: number, draw: Draw, deps: unknown[], color = true) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const map = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    draw(canvas.getContext('2d')!, width, height);
    const texture = new THREE.CanvasTexture(canvas);
    if (color) texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    return texture;
  }, deps);
  useEffect(() => () => map.dispose(), [map]);
  return map;
}

export const LABEL_FONT = '600 40px "Mona Sans Variable", sans-serif';
const CODE_FONT = '500 40px "Geist Mono Variable"';

/** Text on a surface is drawn once the page font is ready. */
export function useFontReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let alive = true;
    Promise.all([LABEL_FONT, CODE_FONT].map((font) => document.fonts.load(font, 'A'))).catch(() => []).then(() => alive && setReady(true));
    return () => { alive = false; };
  }, []);
  return ready;
}

/** Repeatable noise: the same board on every visit. */
export function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
