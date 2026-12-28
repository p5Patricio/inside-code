/** Canvas helpers for the printed and lit surfaces of the scenes. */
export type G = CanvasRenderingContext2D;

export const SANS = '"Mona Sans Variable", sans-serif';
export const MONO = '"Geist Mono Variable", Consolas, monospace';

/** Meaning of colour in every scene. */
export const SIGNAL = {
  /** Code a person wrote. */
  yours: '#ffc21a',
  /** Machine code, and anything that is running. */
  live: '#12d9f5',
  /** Something half way between both. */
  between: '#a78bfa',
  bad: '#ff6b6b',
} as const;

export function fillRound(g: G, x: number, y: number, w: number, h: number, r: number, color: string) {
  g.fillStyle = color;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
}

interface TextStyle {
  size: number;
  color: string;
  font?: string;
  weight?: number;
  align?: CanvasTextAlign;
  /** Shrinks the text until it fits. */
  max?: number;
}

export function print(g: G, value: string, x: number, y: number, { size, color, font = SANS, weight = 600, align = 'left', max }: TextStyle) {
  g.fillStyle = color;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.font = `${weight} ${size}px ${font}`;
  if (max) {
    const width = g.measureText(value).width;
    if (width > max) g.font = `${weight} ${(size * max) / width}px ${font}`;
  }
  g.fillText(value, x, y);
}

/** Breaks a text into lines of at most `max` pixels and prints them. Returns the next free y. */
export function printWrapped(g: G, value: string, x: number, y: number, max: number, style: Omit<TextStyle, 'max'>, leading = 1.4) {
  g.font = `${style.weight ?? 600} ${style.size}px ${style.font ?? SANS}`;
  const lines: string[] = [];
  for (const paragraph of value.split('\n')) {
    let line = '';
    for (const word of paragraph.split(' ')) {
      const next = line ? `${line} ${word}` : word;
      if (line && g.measureText(next).width > max) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    lines.push(line);
  }
  lines.forEach((line, i) => print(g, line, x, y + i * style.size * leading, style));
  return y + lines.length * style.size * leading;
}

const TOKENS = /(\/\/.*|#(?!\w{3,6}\b).*|<!--.*?-->)|("[^"]*"|'[^']*')|\b(let|const|var|int|import|from|export|default|function|return|SELECT|FROM|WHERE|class|def)\b|(\b\d[\d.,]*\b)|(<\/?[a-zA-Z][\w-]*|\/?>)/g;
const TINT = ['#7f93b8', '#8fe3b0', '#8ab4ff', '#ffc98a', '#7fd6ff'];

/** Source code with the colours an editor would give it. */
export function printCode(g: G, code: string, x: number, y: number, size: number, { max = Infinity, base = '#e6edfb', leading = 1.6 } = {}) {
  g.textAlign = 'left';
  g.textBaseline = 'middle';
  const lines = code.split('\n');
  g.font = `500 ${size}px ${MONO}`;
  const widest = Math.max(...lines.map((line) => g.measureText(line).width));
  const s = widest > max ? (size * max) / widest : size;
  g.font = `500 ${s}px ${MONO}`;
  lines.forEach((line, row) => {
    let at = 0;
    let px = x;
    const put = (text: string, color: string) => {
      g.fillStyle = color;
      g.fillText(text, px, y + row * s * leading);
      px += g.measureText(text).width;
    };
    for (const match of line.matchAll(TOKENS)) {
      put(line.slice(at, match.index), base);
      put(match[0], TINT[match.slice(1).findIndex((part) => part !== undefined)] ?? base);
      at = match.index + match[0].length;
    }
    put(line.slice(at), base);
  });
  return { size: s, bottom: y + lines.length * s * leading };
}

/** Browser window: tab strip and address bar. Returns the height it takes. */
export function printBrowser(g: G, w: number, address: string, scale = 1) {
  const h = 84 * scale;
  g.fillStyle = '#1c2433';
  g.fillRect(0, 0, w, h);
  ['#ff6159', '#ffbd2e', '#28c941'].forEach((color, i) => {
    g.fillStyle = color;
    g.beginPath();
    g.arc((30 + i * 27) * scale, h / 2, 8 * scale, 0, 7);
    g.fill();
  });
  fillRound(g, 128 * scale, h / 2 - 25 * scale, w - 160 * scale, 50 * scale, 10 * scale, '#0e1420');
  print(g, address, 152 * scale, h / 2 + scale, { size: 25 * scale, color: '#cfdaf0', font: MONO, weight: 500, max: w - 210 * scale });
  return h;
}
