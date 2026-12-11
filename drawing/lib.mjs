// Drawing primitives for the catalogue figures.
// Text is converted to glyph outlines (so GitHub's <img> sandbox can't substitute fonts);
// each glyph is defined once in <defs> and placed with <use>, which keeps files small.
import opentype from 'opentype.js';
import { readFileSync } from 'node:fs';

const load = (f) => {
  const b = readFileSync(new URL(`./fonts/${f}`, import.meta.url));
  return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
};

// Figures display at about half size on GitHub, so each Bodoni size uses the optical-size
// instance meant for its *displayed* size; that keeps the hairlines from breaking up.
export const FONTS = {
  hero: load('bodoni-72.ttf'),         // Bodoni Moda opsz 72: the name on the cover
  display: load('bodoni-48.ttf'),      // Bodoni Moda opsz 48: lot titles
  serif: load('bodoni-28.ttf'),        // Bodoni Moda opsz 28: names and labels in diagrams
  italic: load('bodoni-italic.ttf'),   // Bodoni Moda italic opsz 28: captions and annotations
  sans: load('instrument-500.ttf'),    // Instrument Sans 500: small capitals
  mono: load('plexmono-400.ttf'),      // IBM Plex Mono: numbers and identifiers
};

// One palette, two grounds. The grounds match GitHub's own canvas, so figures sit on the page.
export const THEMES = {
  light: { bg: '#ffffff', ink: '#1b1a17', mid: '#6d685f', rule: '#d8d3c8', acc: '#7a1f2b' },
  dark:  { bg: '#0d1117', ink: '#e8e3d8', mid: '#8f897d', rule: '#30363d', acc: '#cf6b62' },
};

const r1 = (n) => Math.round(n * 10) / 10;

export class Sheet {
  constructor(w, h) { this.w = w; this.h = h; this.body = []; this.glyphs = new Map(); }

  measure(str, { font = 'sans', size = 16, track = 0 } = {}) {
    const f = FONTS[font];
    const gs = f.stringToGlyphs(str);
    let w = 0;
    gs.forEach((g, i) => {
      w += g.advanceWidth * size / f.unitsPerEm + track;
      if (i < gs.length - 1) w += f.getKerningValue(g, gs[i + 1]) * size / f.unitsPerEm;
    });
    return gs.length ? w - track : 0;
  }

  // anchor: start | middle | end. cls: i (ink) | m (mid) | a (accent)
  text(str, x, y, { font = 'sans', size = 16, track = 0, anchor = 'start', cls = 'i' } = {}) {
    const f = FONTS[font];
    const s = size / f.unitsPerEm;
    const w = this.measure(str, { font, size, track });
    let cx = x;
    if (anchor === 'middle') cx -= w / 2; else if (anchor === 'end') cx -= w;
    const gs = f.stringToGlyphs(str);
    const uses = [];
    let u = cx / s; // advance in glyph units
    gs.forEach((g, i) => {
      const key = `${font.slice(0, 2)}${g.index}`;
      if (!this.glyphs.has(key)) this.glyphs.set(key, g.getPath(0, 0, f.unitsPerEm).toPathData(0));
      if (this.glyphs.get(key)) uses.push(`<use href="#${key}" x="${Math.round(u)}"/>`);
      u += g.advanceWidth + track / s;
      if (i < gs.length - 1) u += f.getKerningValue(g, gs[i + 1]);
    });
    this.body.push(`<g class="${cls}" transform="translate(0 ${r1(y)}) scale(${+s.toFixed(5)})">${uses.join('')}</g>`);
    return w;
  }

  // Greedy word wrap; returns the y after the last line.
  para(str, x, y, width, opts = {}) {
    const lh = opts.leading ?? (opts.size ?? 16) * 1.45;
    let line = '';
    for (const word of str.split(' ')) {
      const t = line ? `${line} ${word}` : word;
      if (this.measure(t, opts) > width && line) { this.text(line, x, y, opts); y += lh; line = word; }
      else line = t;
    }
    if (line) { this.text(line, x, y, opts); y += lh; }
    return y;
  }

  path(d, { cls = 'si', w = 2, dash } = {}) {
    this.body.push(`<path class="${cls}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''} d="${d}"/>`);
  }
  line(x1, y1, x2, y2, o = {}) { this.path(`M${r1(x1)} ${r1(y1)}L${r1(x2)} ${r1(y2)}`, o); }
  rect(x, y, w, h, { cls = 'si', sw = 2, dash } = {}) {
    this.body.push(`<rect class="${cls}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ''} x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}"/>`);
  }
  // Engraving: a rectangle filled with diagonal hatching (hi = ink, ha = accent, hm = mid, sparse).
  hatch(x, y, w, h, pat = 'hi') {
    if (h <= 0 || w <= 0) return;
    this.body.push(`<rect fill="url(#${pat})" x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}"/>`);
  }
  fill(x, y, w, h, cls = 'fb') {
    this.body.push(`<rect class="${cls}" x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}"/>`);
  }
  dot(x, y, r, cls = 'fi') { this.body.push(`<circle class="${cls}" cx="${r1(x)}" cy="${r1(y)}" r="${r}"/>`); }
  ring(x, y, r, { cls = 'si', w = 2 } = {}) {
    this.body.push(`<circle class="${cls}" stroke-width="${w}" cx="${r1(x)}" cy="${r1(y)}" r="${r}"/>`);
  }
  arrow(x1, y1, x2, y2, { cls = 'si', w = 2, head = 14, dash } = {}) {
    this.line(x1, y1, x2, y2, { cls, w, dash });
    const a = Math.atan2(y2 - y1, x2 - x1), s = 0.42;
    const p = (ang) => `${r1(x2 - head * Math.cos(ang))} ${r1(y2 - head * Math.sin(ang))}`;
    this.path(`M${p(a - s)}L${r1(x2)} ${r1(y2)}L${p(a + s)}`, { cls, w });
  }

  svg(theme, title) {
    const t = THEMES[theme];
    const defs = [...this.glyphs].filter(([, d]) => d).map(([k, d]) => `<path id="${k}" d="${d}"/>`).join('');
    const css = `.i{fill:${t.ink}}.m{fill:${t.mid}}.a{fill:${t.acc}}.fi{fill:${t.ink}}.fa{fill:${t.acc}}.fb{fill:${t.bg}}`
      + `.si,.sm,.sa,.sr{fill:none}.si{stroke:${t.ink}}.sm{stroke:${t.mid}}.sa{stroke:${t.acc}}.sr{stroke:${t.rule}}`;
    const pat = (id, c, gap, w) => `<pattern id="${id}" width="${gap}" height="${gap}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V${gap}" stroke="${c}" stroke-width="${w}"/></pattern>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${this.w} ${this.h}" width="${this.w}" height="${this.h}" role="img"><title>${title}</title>`
      + `<style>${css}</style><defs>${pat('hi', t.ink, 9, 1.8)}${pat('ha', t.acc, 9, 1.8)}${pat('hm', t.mid, 13, 1.6)}${defs}</defs>`
      + `<rect width="100%" height="100%" fill="${t.bg}"/>${this.body.join('')}</svg>`;
  }
}
