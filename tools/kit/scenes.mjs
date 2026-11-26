// ClearCut History series kit: flat layered sets, the anchor map engine and the on-screen UI kit.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import { OUT, shade } from './rigs.mjs';
const require = createRequire(import.meta.url);
const d3 = require('d3-geo');
const topo = require('topojson-client');
const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../..');

export const A = (o) => `data-a='${JSON.stringify(o)}'`;
const P = (d, f, x = '') => `<path d="${d}" fill="${f}" stroke="${OUT}" stroke-width="2" stroke-linejoin="round" ${x}/>`;
const PN = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
const R = (x, y, w, h, f, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${extra}/>`;
let _seed = 1; export const rnd = (s) => { if (s !== undefined) _seed = s; _seed = (_seed * 16807) % 2147483647; return (_seed - 1) / 2147483646; };

/* ================================================================ SETS */
const SKIES = {
  dawn: ['#E3BE88', '#EBCB98', '#F1D8AA', '#F6E5C2'],
  day: ['#B9D2CB', '#C6DBD2', '#D3E3DA', '#E2EBE2'],
  dusk: ['#C08E6E', '#CF9F7A', '#DDB28A', '#E8C59C'],
  grey: ['#A9A59A', '#B5B0A4', '#C1BCAE', '#CCC6B6'],
};
export function sky(kind = 'day', horizon = 600, sun) {
  const c = SKIES[kind]; const h = horizon / 4;
  return c.map((col, i) => R(-200, i * h - 10, 2320, h + 12, col)).join('') + (sun ? `<circle cx="${sun[0]}" cy="${sun[1]}" r="${sun[2] || 70}" fill="${sun[3] || '#F8ECCF'}" stroke="${OUT}" stroke-width="2"/>` : '');
}
// parallax layer wrapper: camera dx over the shot, scaled per depth
export function layer(content, dx, depth, dur, dy = 0) {
  return `<g ${A({ kf: [[0, { x: 0, y: 0 }], [dur, { x: dx * depth, y: dy * depth }, 'l']] })}>${content}</g>`;
}
function treeLine(y, col, n, seed, h = 60) {
  rnd(seed); let s = '';
  for (let i = 0; i < n; i++) {
    const x = -200 + (2400 / n) * i + rnd() * 40, w = 50 + rnd() * 60, hh = h * (0.6 + rnd() * 0.8);
    s += P(`M${x} ${y} C${x} ${y - hh * 0.6} ${x + w * 0.2} ${y - hh} ${x + w / 2} ${y - hh} C${x + w * 0.8} ${y - hh} ${x + w} ${y - hh * 0.6} ${x + w} ${y} Z`, col);
  }
  return s + R(-200, y - 2, 2400, 8, col);
}
function hills(y, col, amp, seed) {
  rnd(seed); let d = `M-200 ${y}`;
  for (let x = -200; x <= 2200; x += 160) d += ` Q${x + 80} ${y - amp * (0.4 + rnd())} ${x + 160} ${y - amp * 0.2 * rnd()}`;
  return P(d + ` L2200 1200 L-200 1200 Z`, col);
}
function tufts(y0, y1, n, col, seed, big = 1) {
  rnd(seed); let s = '';
  for (let i = 0; i < n; i++) {
    const x = -200 + rnd() * 2400, y = y0 + rnd() * (y1 - y0), k = (0.5 + (y - y0) / (y1 - y0 + 1)) * big * 14;
    s += PN(`M${x} ${y} L${x + k * 0.3} ${y - k * 2.2} L${x + k * 0.8} ${y - k * 0.4} L${x + k * 1.2} ${y - k * 2.6} L${x + k * 1.6} ${y - k * 0.3} L${x + k * 2.2} ${y - k * 1.8} L${x + k * 2.4} ${y} Z`, col);
  }
  return s;
}
export function dust(n, seed, y0, y1, col = '#C9B07A', vx = 14) {
  rnd(seed); let s = '';
  for (let i = 0; i < n; i++) {
    const x = rnd() * 2120, y = y0 + rnd() * (y1 - y0), r = 2 + rnd() * 4;
    s += `<g ${A({ drift: { x, y, vx: vx * (0.5 + rnd()), vy: -2 * rnd(), w: 2120, a: 5, f: 0.6 + rnd() } })}><ellipse cx="-100" cy="0" rx="${r * 1.6}" ry="${r}" fill="${col}"/></g>`;
  }
  return s;
}
export function plain(o = {}) {
  const dur = o.dur || 8, dx = o.pan ?? -60, H = o.horizon || 610;
  const skyK = o.sky || 'dawn';
  const far = treeLine(H - 8, o.treeCol || '#6F7550', 34, 3, 52) + hills(H - 30, '#B6A87E', 30, 9).replace(/<path/, '<path opacity="0"');
  const mid = `${R(-200, H, 2400, 60, '#D6BE88')}${R(-200, H + 22, 2400, 10, '#CBAF77')}${R(-200, H + 44, 2400, 8, '#D0B57E')}`;
  const ground = `${R(-200, H + 60, 2400, 600, o.ground || '#BCA46A')}${R(-200, H + 60, 2400, 6, '#A89058')}${tufts(H + 70, 1080, 70, '#9C8A4E', 5)}`;
  const fg = tufts(990, 1100, 30, '#1F1B14', 8, 2.2);
  return `${sky(skyK, H, o.sun)}${layer(far, dx, 0.25, dur)}${layer(mid, dx, 0.5, dur)}${layer(ground, dx, 0.8, dur)}${o.armies || ''}${layer(fg, dx, 1.3, dur)}${o.dust === false ? '' : dust(o.dustN || 26, 11, H, 1060)}`;
}
export function mountains(o = {}) {
  const dur = o.dur || 8, dx = o.pan ?? -80;
  return `${sky(o.sky || 'day', 560)}${layer(hills(520, '#A39A86', 170, 21), dx, 0.15, dur)}${layer(hills(640, '#8C826E', 200, 22), dx, 0.35, dur)}${layer(hills(760, '#766C59', 160, 23) + R(-200, 760, 2400, 400, '#766C59'), dx, 0.6, dur)}${layer(`${PN('M-200 900 C400 860 900 880 2200 840 L2200 1200 L-200 1200 Z', '#C2AC78')}${P('M-200 930 C500 900 1100 910 2200 880', 'none')}${tufts(900, 1080, 40, '#8E7E48', 4)}`, dx, 0.9, dur)}`;
}
export function fortWalls(o = {}) {
  const dur = o.dur || 8, dx = o.pan ?? -40, top = o.top || 470;
  let merl = ''; for (let x = -200; x < 2200; x += 56) merl += P(`M${x} ${top} L${x} ${top - 26} C${x} ${top - 46} ${x + 40} ${top - 46} ${x + 40} ${top - 26} L${x + 40} ${top} Z`, '#A4553A');
  const pav = (x, s) => `<g transform="translate(${x} ${top - 40}) scale(${s})">${P('M-70 0 L-70 -120 L70 -120 L70 0 Z', '#EDE3CF')}${P('M-80 -120 C-60 -210 60 -210 80 -120 Z', '#F2EBDC')}${P('M-4 -200 L4 -200 L2 -232 L-2 -232 Z', '#C9A24A')}${P('M-40 0 L-40 -70 C-40 -100 40 -100 40 -70 L40 0 Z', '#C9B88E')}</g>`;
  const back = `${pav(640, 1)}${pav(1180, 1.25)}${pav(1560, 0.9)}${P(`M300 ${top - 40} L300 ${top - 230} L330 ${top - 260} L360 ${top - 230} L360 ${top - 40} Z`, '#EDE3CF')}${P(`M1800 ${top - 40} L1800 ${top - 200} L1830 ${top - 228} L1860 ${top - 200} L1860 ${top - 40} Z`, '#EDE3CF')}`;
  const wall = `${R(-200, top, 2400, 700, '#B5603F')}${merl}${[...Array(30)].map((_, i) => R(-200 + i * 80, top + 40 + (i % 2) * 60, 80, 2, '#8E4430')).join('')}`;
  const bast = (x) => `${P(`M${x - 110} ${top - 30} L${x - 110} 1100 L${x + 110} 1100 L${x + 110} ${top - 30} Z`, '#A4553A')}${P(`M${x - 120} ${top - 30} L${x + 120} ${top - 30} L${x + 120} ${top - 60} L${x - 120} ${top - 60} Z`, '#8E4430')}`;
  const gate = `${P(`M860 1100 L860 ${top + 120} C860 ${top + 20} 1060 ${top + 20} 1060 ${top + 120} L1060 1100 Z`, '#5A2E22')}${P(`M820 ${top - 20} L1100 ${top - 20} L1100 ${top + 10} L820 ${top + 10} Z`, '#8E4430')}`;
  return `${sky(o.sky || 'day', top)}${layer(back + (o.smoke || ''), dx, 0.3, dur)}${layer(wall + bast(420) + bast(1500) + gate, dx, 0.6, dur)}${layer(`${R(-200, 980, 2400, 200, '#B89E6A')}${tufts(990, 1085, 24, '#1F1B14', 6, 1.6)}`, dx, 1, dur)}`;
}
export function durbar(o = {}) {
  const arches = [...Array(7)].map((_, i) => { const x = -60 + i * 320; return `${P(`M${x} 760 L${x} 330 C${x} 250 ${x + 40} 230 ${x + 70} 200 C${x + 100} 230 ${x + 140} 250 ${x + 140} 330 L${x + 140} 760 Z`, '#C7B48A')}${R(x + 150, 160, 40, 620, '#E8DCC0', `stroke="${OUT}" stroke-width="2"`)}`; }).join('');
  const wall = `${R(-200, 0, 2400, 800, '#E5D6B6')}${R(-200, 120, 2400, 24, '#C9A24A')}${arches}`;
  const floor = `${R(-200, 760, 2400, 400, '#B9A47C')}${P('M140 1100 L380 790 L1540 790 L1780 1100 Z', '#8E3B2E', 'stroke="#1F1B14" stroke-width="7"')}${P('M200 1070 L410 810 L1510 810 L1720 1070 Z', 'none', 'stroke-width="6" stroke="#C9A24A"')}`;
  const tx = o.throneX || 1220;
  const throne = `<g transform="translate(${tx} 0)">${P('M-200 820 L200 820 L180 700 L-180 700 Z', '#C9A24A')}${P('M-170 700 L170 700 L170 640 L-170 640 Z', '#7E2F3A')}${P('M-150 640 C-150 600 -110 590 -90 600 L-90 640 Z', '#B8892E')}${P('M-6 380 L6 380 L6 640 L-6 640 Z', '#8E6A3A')}${P('M-230 400 C-180 250 180 250 230 400 Z', '#2F5D3A')}${[...Array(12)].map((_, i) => P(`M${-230 + i * 40} 400 L${-212 + i * 40} 428 L${-194 + i * 40} 400 Z`, '#C9A24A')).join('')}${P('M-8 262 L8 262 L4 236 L-4 236 Z', '#C9A24A')}</g>`;
  return `${wall}${floor}${throne}`;
}
export function tent(o = {}) {
  const c1 = o.c1 || '#E8DCC0', c2 = o.c2 || '#C9A24A';
  let stripes = ''; for (let x = -200; x < 2200; x += 120) stripes += P(`M${x} 0 L${x + 60} 0 L${x + 60} 820 L${x} 820 Z`, c2, 'stroke-width="0"');
  return `${R(-200, 0, 2400, 820, c1)}${stripes}${P('M-200 0 L2200 0 L2200 90 C1500 160 500 160 -200 90 Z', shade(c2, -0.2))}${R(-200, 800, 2400, 400, '#9E5A3A')}${P('M100 1100 L300 860 L1620 860 L1820 1100 Z', '#7E3A2E')}${P('M170 1080 L330 880 L1590 880 L1750 1080 Z', 'none', 'stroke-width="5" stroke="#C9A24A"')}${P('M100 1100 L300 860 L1620 860 L1820 1100', 'none', 'stroke-width="7" stroke="#1F1B14"')}${o.lamp ? `<g transform="translate(${o.lamp} 160)">${P('M-2 0 L2 0 L2 80 L-2 80 Z', '#6A4A2E')}${P('M-30 80 L30 80 L20 130 L-20 130 Z', '#C9A24A')}<g ${A({ flick: { f: 7 } })}>${P('M-8 80 C-10 64 0 50 0 44 C4 56 12 64 8 80 Z', '#F2B440')}${P('M-8 80 C-6 66 -2 52 2 46 C6 58 10 66 8 80 Z', '#F2B440')}${P('M-8 80 C-12 62 -4 54 -2 42 C2 54 12 62 8 80 Z', '#F2B440')}</g></g>` : ''}`;
}
export function campfire(x, y, s = 1) {
  const f = (k) => P(`M-30 0 C-34 -40 -10 -60 ${-4 + k} -${96 + k * 2} C${10 - k} -60 34 -40 30 0 Z`, '#E8932E') + P(`M-14 0 C-16 -24 -4 -36 ${k} -${56 - k} C${8 - k} -34 16 -22 14 0 Z`, '#F7CB5A');
  return `<g transform="translate(${x} ${y}) scale(${s})">${P('M-44 0 L44 -12 L48 -2 L-40 10 Z', '#5A3A24')}${P('M-44 -12 L44 0 L40 10 L-48 -2 Z', '#6A4A2E')}<g ${A({ flick: { f: 6 } })}><g>${f(0)}</g><g>${f(8)}</g><g>${f(-6)}</g></g></g>`;
}
export function camp(o = {}) {
  const dur = o.dur || 8, dx = o.pan ?? -40, col = o.col || '#D9822B', H = 600;
  const tentS = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})">${P('M-120 0 L0 -170 L120 0 Z', '#EDE3CF')}${P('M-120 0 L-60 -85 L-40 0 Z', c)}${P('M40 0 L60 -85 L120 0 Z', c)}${P('M-24 0 L0 -60 L24 0 Z', '#5A3A24')}${P('M-3 -170 L3 -170 L3 -240 L-3 -240 Z', '#5A3A24')}<g transform="translate(3 -238)"><g ${A({ sway: { a: 8, f: 0.5, p: x } })}>${P('M0 0 L56 10 L0 26 Z', c)}</g></g></g>`;
  const far = [...Array(9)].map((_, i) => tentS(-60 + i * 260, H + 10, 0.5, col)).join('');
  const mid = [...Array(5)].map((_, i) => tentS(120 + i * 430, H + 140, 0.9, col)).join('');
  return `${sky(o.sky || 'dusk', H)}${layer(treeLine(H - 4, '#6F6A4C', 30, 13, 40) + R(-200, H, 2400, 600, '#B49A64') + far, dx, 0.3, dur)}${layer(mid + (o.props || ''), dx, 0.7, dur)}${layer(tufts(975, 1090, 26, '#1F1B14', 3, 2), dx, 1.2, dur)}`;
}
export function river(o = {}) {
  const dur = o.dur || 8, dx = o.pan ?? -70, H = 520;
  const lahore = `<g transform="translate(1500 ${H - 6})">${P('M-260 0 L-260 -80 L260 -80 L260 0 Z', '#A4553A')}${[...Array(10)].map((_, i) => P(`M${-260 + i * 52} -80 L${-260 + i * 52} -96 C${-260 + i * 52} -110 ${-226 + i * 52} -110 ${-226 + i * 52} -96 L${-226 + i * 52} -80 Z`, '#A4553A')).join('')}${P('M-60 -80 C-60 -150 60 -150 60 -80 Z', '#EDE3CF')}${P('M-200 -80 L-200 -160 L-170 -180 L-140 -160 L-140 -80 Z', '#B5603F')}<g ${A({ kf: [[0, { y: 60, o: 0 }], [o.flagAt || 99, { y: 60, o: 0 }], [(o.flagAt || 99) + 0.8, { y: 0, o: 1 }, 'o']] })}>${P('M-171 -180 L-169 -180 L-169 -260 L-171 -260 Z', '#5A3A24')}<g transform="translate(-169 -258)"><g ${A({ sway: { a: 7, f: 0.6 } })}>${P('M0 0 L70 10 L48 24 L70 38 L0 44 Z', '#D9822B')}</g></g></g></g>`;
  const waves = (y, n, col) => [...Array(n)].map((_, i) => `<g ${A({ drift: { x: i * (2120 / n), y: y + (i % 3) * 18, vx: -30, vy: 0, w: 2120, a: 3 } })}><path d="M-100 0 q20 -8 40 0 q20 8 40 0" fill="none" stroke="${col}" stroke-width="4" stroke-linecap="round"/></g>`).join('');
  const far = `${R(-200, H - 6, 2400, 40, '#B8A26C')}${treeLine(H - 4, '#727852', 30, 7, 34)}${lahore}`;
  const water = `${R(-200, H + 30, 2400, 520, '#5E8C8A')}${waves(H + 70, 18, '#9CC0BA')}`;
  return `${sky(o.sky || 'day', H)}${layer(far, dx, 0.25, dur)}${layer(water, dx, 0.5, dur)}${o.riders || ''}${layer(`${R(-200, 900, 2400, 200, '#5E8C8A')}${waves(930, 14, '#B4D2CC')}${PN('M-200 1010 C400 990 1300 1000 2200 990 L2200 1200 L-200 1200 Z', '#B89E6A')}${tufts(1010, 1090, 22, '#1F1B14', 2, 2)}`, dx, 1.1, dur)}`;
}
export function forge(o = {}) {
  const sparks = [...Array(16)].map((_, i) => `<g ${A({ drift: { x: 1040 + i * 9, y: 690 - i * 6, vx: 50 + i * 6, vy: -30 - i * 2, w: 260, a: 10, f: 3 } })}><rect x="960" y="0" width="7" height="3" fill="#F7CB5A"/></g>`).join('');
  return `${R(-200, 0, 2400, 760, '#7E6448')}${[...Array(14)].map((_, i) => R(-200 + i * 160, 0, 6, 760, '#6A523A')).join('')}${R(-200, 740, 2400, 400, '#5E4A36')}${P('M1300 760 L1300 520 C1300 440 1560 440 1560 520 L1560 760 Z', '#4E3E2E')}${campfire(1430, 700, 1.2)}${P('M960 760 L1180 760 L1150 720 L1200 690 L1200 660 L940 660 L940 690 L990 720 Z', '#4A4E52')}${sparks}`;
}
export function office(o = {}) {
  const win = `${R(1240, 160, 520, 420, '#CFE0D6', `stroke="${OUT}" stroke-width="2"`)}${R(1240, 470, 520, 110, '#5E8C8A')}${[0, 1, 2].map((i) => `<g ${A({ kf: [[0, { x: i * 160 }], [12, { x: i * 160 + 50 }, 'l']] })}>${P('M1270 470 L1370 470 L1350 492 L1290 492 Z', '#6A4A2E')}${P('M1318 470 L1322 470 L1322 330 L1318 330 Z', '#5A3A24')}${P('M1322 340 L1366 440 L1322 440 Z', '#F2EEE4')}</g>`).join('')}${R(1494, 160, 12, 420, '#6A4A2E')}${R(1240, 364, 520, 12, '#6A4A2E')}`;
  return `${R(-200, 0, 2400, 800, '#C9AE84')}${[...Array(20)].map((_, i) => R(-200 + i * 120, 0, 4, 800, '#B4996E')).join('')}${win}${R(-200, 780, 2400, 400, '#7A5A3C')}${P('M140 760 L860 760 L860 800 L140 800 Z', '#6A4A2E')}${P('M180 800 L200 1000 L220 800 Z M780 800 L800 1000 L820 800 Z', '#5A3A24')}${o.extra || ''}`;
}
export function puneCourt(o = {}) {
  const pillars = [...Array(8)].map((_, i) => { const x = -100 + i * 290; return `${P(`M${x} 820 L${x} 200 L${x + 50} 200 L${x + 50} 820 Z`, '#8A5A34')}${P(`M${x - 20} 200 L${x + 70} 200 L${x + 60} 170 L${x - 10} 170 Z`, '#6A4224')}`; }).join('');
  const flag = `<g transform="translate(1500 120)">${P('M-3 0 L3 0 L3 620 L-3 620 Z', '#5A3A24')}<g ${A({ sway: { a: 6, f: 0.45 } })}>${P('M3 4 L190 30 L120 70 L190 110 L3 130 Z', '#D9822B')}</g></g>`;
  return `${R(-200, 0, 2400, 820, '#E3C9A0')}${R(-200, 120, 2400, 30, '#8A5A34')}${pillars}${flag}${R(-200, 800, 2400, 400, '#A88A5E')}${P('M200 1100 L420 830 L1500 830 L1720 1100 Z', '#C7681C', 'stroke="#1F1B14" stroke-width="7"')}${[...Array(8)].map((_, i) => R(-100 + i * 290, 800, 50, 18, '#1F1B14')).join('')}`;
}

/* ============================================================ OBJECTS */
export function helmet(x, y, s = 1, cloth = '#D9822B') {
  return `<g transform="translate(${x} ${y}) scale(${s})">${P('M-120 0 C-120 -110 120 -110 120 0 Z', '#8E959B')}${P('M-120 0 L120 0 L130 18 L-130 18 Z', '#6E757B')}${P('M-7 -78 L7 -78 L2 -150 L-2 -150 Z', '#6E757B')}${P('M-70 -50 C-40 -80 20 -82 50 -60', 'none', 'stroke="#C4CACF" stroke-width="6"')}${P('M60 -40 L74 -30 M30 -70 L40 -56', 'none')}${P('M-130 10 C-180 30 -200 70 -190 110 C-160 80 -140 50 -110 20 Z', cloth)}</g>`;
}
export function nagara(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})">${P('M-260 0 C-250 180 250 180 260 0 Z', '#B06A34')}${P('M-262 -8 L262 -8 L262 8 L-262 8 Z', '#C9A24A')}${P('M-250 -10 C-120 -60 120 -60 250 -10 C120 30 -120 30 -250 -10 Z', '#E8D8B4')}${[-180, -90, 0, 90, 180].map((d) => P(`M${d} 20 L${d * 0.8} 150`, 'none', 'stroke-width="4"')).join('')}</g>`;
}
export function grainSacks(x, y, s = 1, empty = true) {
  const sack = (dx, h) => P(`M${dx - 50} 0 C${dx - 60} ${-h * 0.6} ${dx - 40} ${-h} ${dx - 20} ${-h} L${dx + 20} ${-h} C${dx + 40} ${-h} ${dx + 60} ${-h * 0.6} ${dx + 50} 0 Z`, '#C9B48A');
  return `<g transform="translate(${x} ${y}) scale(${s})">${sack(0, empty ? 40 : 120)}${sack(110, empty ? 30 : 110)}${P('M180 0 C180 -60 300 -60 300 0 Z', '#8E6A3A')}${empty ? P('M196 -10 C220 -30 260 -30 284 -10', 'none') : ''}</g>`;
}
export function cannon(x, y, s = 1, fireAt = []) {
  const puff = (k) => P(`M0 0 C-10 -40 30 -60 60 -40 C90 -70 140 -50 130 -10 C170 0 160 50 120 50 C100 80 40 80 30 50 C-10 60 -20 20 0 0 Z`, '#EDE6D6');
  const kf = [[0, { s: 0.2, o: 0 }]]; fireAt.forEach((t) => { kf.push([t, { s: 0.2, o: 0 }], [t + 0.15, { s: 1, o: 1 }, 'o'], [t + 1.2, { s: 1.4, o: 1, x: 40, y: -30 }], [t + 1.5, { s: 1.5, o: 0, x: 50, y: -40 }]); });
  return `<g transform="translate(${x} ${y}) scale(${s})">${P('M-90 -20 L70 -44 L76 -24 L-84 0 Z', '#4A4E52')}${P('M60 -50 L84 -54 L88 -22 L66 -18 Z', '#3A3E42')}<circle cx="-40" cy="10" r="34" fill="#6A4A2E" stroke="${OUT}" stroke-width="2"/><circle cx="-40" cy="10" r="8" fill="${OUT}"/><g transform="translate(90 -40)"><g ${A({ kf })}>${puff()}</g></g></g>`;
}

/* ============================================================== ARMIES */
// rows of <use> cavalry; symIds: array of symbol ids (phase variants). Returns markup for a group.
export function army(symIds, o) {
  const rows = o.rows || 4, per = o.per || 24, out = [];
  rnd(o.seed || 7);
  for (let r = 0; r < rows; r++) {
    const depth = r / Math.max(1, rows - 1); // 0 back .. 1 front
    const s = (o.s0 || 0.42) + depth * ((o.s1 || 0.9) - (o.s0 || 0.42));
    const y = (o.y0 || 700) + depth * ((o.y1 || 960) - (o.y0 || 700));
    const gap = (o.gap || 170) * s;
    for (let i = 0; i < per; i++) {
      const x = (o.x0 || 0) + i * gap + (r % 2) * gap * 0.5 + (rnd() - 0.5) * gap * 0.3;
      const id = symIds[(i * 3 + r * 5 + Math.floor(rnd() * 5)) % symIds.length];
      out.push(`<use href="#${id}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(o.flip ? -s : s).toFixed(3)} ${s.toFixed(3)})"/>`);
    }
  }
  return out.join('');
}

/* ================================================================= MAP */
let MAPC = null;
export function mapBase() {
  if (MAPC) return MAPC;
  const land = topo.feature(JSON.parse(fs.readFileSync(require.resolve('world-atlas/land-50m.json'), 'utf8')), 'land');
  const bbox = { type: 'MultiPoint', coordinates: [[57.5, 6.5], [97, 37.6]] };
  const proj = d3.geoMercator().fitExtent([[60, 40], [1860, 1040]], bbox);
  proj.clipExtent([[-400, -400], [2320, 1480]]);
  const gp = d3.geoPath(proj);
  MAPC = { proj, landD: gp(land), places: JSON.parse(fs.readFileSync(path.join(REPO, 'assets/maps/places.json'), 'utf8')), regions: JSON.parse(fs.readFileSync(path.join(REPO, 'assets/series/mughals/regions.json'), 'utf8')), colours: JSON.parse(fs.readFileSync(path.join(REPO, 'assets/series/mughals/series-colours.json'), 'utf8')) };
  return MAPC;
}
export const pt = (place) => { const m = mapBase(); const ll = m.places[place]; return m.proj([ll[1], ll[0]]); };
export const ptLL = (lon, lat) => mapBase().proj([lon, lat]);
function smoothClosed(pts) { // Catmull-Rom closed -> cubic bezier
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length; i++) {
    const p0 = pts[(i - 1 + pts.length) % pts.length], p1 = pts[i], p2 = pts[(i + 1) % pts.length], p3 = pts[(i + 2) % pts.length];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d + ' Z';
}
function smoothOpen(pts) {
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}
export const regionD = (id) => { const m = mapBase(); return smoothClosed(m.regions[id].map(([lon, lat]) => m.proj([lon, lat]))); };
export const routeD = (places) => smoothOpen(places.map((p) => (Array.isArray(p) ? ptLL(p[0], p[1]) : pt(p))));
export const col = (k) => mapBase().colours[k] || k;

// m: {id, dur, cam:[[t,{cx,cy,z}]...], fills:[{r, c, t0?, d?, dir?}], routes:[{id, places, c, t0, d, dash, icon}], pins:[{place,label,c,t0,dx,dy,big}], pulses:[{place,t0,c}], labels:[{text,lon,lat,size,c,t0}], rivers:true}
export function map(m) {
  const B = mapBase(), z = m.z || 1, id = m.id;
  const ctr = (c) => { if (!c.at) return [c.cx, c.cy]; const ps = c.at.map((p) => (Array.isArray(p) ? ptLL(p[0], p[1]) : pt(p))); return [ps.reduce((a, p) => a + p[0], 0) / ps.length + (c.dx || 0), ps.reduce((a, p) => a + p[1], 0) / ps.length + (c.dy || 0)]; };
  const camKf = (m.cam || [[0, { cx: 960, cy: 540, z: 1 }]]).map(([t, c, e]) => { const [cx, cy] = ctr(c); return [t, { x: 960 - c.z * cx, y: 540 - c.z * cy, s: c.z }, e]; });
  const fs_ = 1 / z; // label scale
  let defs = `<clipPath id="${id}-land"><path d="${B.landD}"/></clipPath>`;
  let fills = '';
  (m.fills || []).forEach((f, i) => {
    const d = regionD(f.r);
    let clipAttr = '';
    if (f.t0 !== undefined) {
      const xs = d.match(/-?\d+\.?\d*/g).map(Number); const X = xs.filter((_, k) => k % 2 === 0), Y = xs.filter((_, k) => k % 2 === 1);
      const bx = Math.min(...X) - 5, by = Math.min(...Y) - 5, bw = Math.max(...X) - bx + 10, bh = Math.max(...Y) - by + 10;
      defs += `<clipPath id="${id}-w${i}"><rect x="${bx}" y="${by}" width="0" height="${bh}" ${A({ wipe: { t0: f.t0, d: f.d || 1.0, dir: f.dir || 'x', x: bx, y: by, w: bw, h: bh } })}/></clipPath>`;
      clipAttr = `clip-path="url(#${id}-w${i})"`;
    }
    fills += `<g ${clipAttr}><path d="${d}" fill="${col(f.c)}" opacity="${f.o || 0.88}"/>${f.hatch ? `<path d="${d}" fill="url(#${id}-hatch)"/>` : ''}</g>`;
  });
  defs += `<pattern id="${id}-hatch" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="14" fill="#A8322D" opacity="0.8"/></pattern>`;
  const borders = (m.fills || []).filter((f) => !f.noBorder).map((f) => `<path d="${regionD(f.r)}" fill="none" stroke="${OUT}" stroke-width="${2.2 * fs_}" stroke-dasharray="${8 * fs_} ${5 * fs_}" opacity="0.75" ${f.t0 !== undefined ? A({ kf: [[0, { o: 0 }], [f.t0 + (f.d || 1), { o: 0 }], [f.t0 + (f.d || 1) + 0.3, { o: 0.75 }]] }) : ''}/>`).join('');
  const rivers = m.rivers === false ? '' : Object.entries(B.regions._rivers).map(([, pts]) => `<path d="${smoothOpen(pts.map(([a, b]) => ptLL(a, b)))}" fill="none" stroke="#5E8C8A" stroke-width="${4 * fs_}" stroke-linecap="round"/>`).join('');
  let routes = '';
  (m.routes || []).forEach((r, i) => {
    const d = routeD(r.places), rid = `${id}-r${i}`, c = col(r.c || '#2B2622');
    defs += `<mask id="${rid}-m" maskUnits="userSpaceOnUse" x="-500" y="-500" width="3000" height="2200"><path d="${d}" fill="none" stroke="#fff" stroke-width="${30 * fs_}" pathLength="1" stroke-dasharray="1 1" style="stroke-dashoffset:1" ${A({ draw: { t0: r.t0 || 0, d: r.d || 2 } })}/></mask>`;
    routes += `<path id="${rid}" d="${d}" fill="none" stroke="${OUT}" stroke-width="${(r.w || 9) * fs_ + 4 * fs_}" stroke-linecap="round" ${r.dash === false ? '' : `stroke-dasharray="${18 * fs_} ${12 * fs_}"`} mask="url(#${rid}-m)"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${(r.w || 9) * fs_}" stroke-linecap="round" ${r.dash === false ? '' : `stroke-dasharray="${18 * fs_} ${12 * fs_}"`} mask="url(#${rid}-m)"/>`;
    if (r.icon !== false) {
      const ic = r.icon === 'cart' ? `<g transform="scale(${fs_})">${P('M-26 -18 L26 -18 L22 4 L-22 4 Z', '#8E6A3A')}<circle cx="-14" cy="8" r="9" fill="#5A3A24" stroke="${OUT}" stroke-width="2"/><circle cx="14" cy="8" r="9" fill="#5A3A24" stroke="${OUT}" stroke-width="2"/></g>`
        : r.icon === 'coins' ? `<g transform="scale(${fs_})">${P('M-22 10 C-30 -10 -16 -30 0 -30 C16 -30 30 -10 22 10 Z', '#C9A24A')}${P('M-8 -30 L8 -30 L4 -40 L-4 -40 Z', '#8E6A3A')}</g>`
          : `<g transform="scale(${fs_ * 1.15})">${P('M-34 -8 L18 -8 L32 0 L18 8 L-34 8 Z', c)}<circle cx="-8" cy="0" r="16" fill="${c}" stroke="${OUT}" stroke-width="2"/><path d="M-20 -6 L-8 -22 L4 -6" fill="#F2EEE4" stroke="${OUT}" stroke-width="2"/></g>`;
      routes += `<g ${A({ follow: { path: rid, t0: r.t0 || 0, d: r.d || 2, rot: r.icon !== 'cart' && r.icon !== 'coins', hide: r.hide } })} opacity="0">${ic}</g>`;
    }
    if (r.head !== false) {
      const p2 = r.places[r.places.length - 1]; const [hx, hy] = Array.isArray(p2) ? ptLL(p2[0], p2[1]) : pt(p2);
      const p1 = r.places[r.places.length - 2]; const [ax, ay] = Array.isArray(p1) ? ptLL(p1[0], p1[1]) : pt(p1);
      const ang = Math.atan2(hy - ay, hx - ax) * 180 / Math.PI;
      routes += `<g transform="translate(${hx} ${hy}) rotate(${ang})"><g ${A({ kf: [[0, { s: 0, o: 0 }], [(r.t0 || 0) + (r.d || 2) - 0.05, { s: 0, o: 0 }], [(r.t0 || 0) + (r.d || 2) + 0.2, { s: fs_, o: 1 }, 'b']] })}>${P('M-10 -20 L22 0 L-10 20 Z', c)}</g></g>`;
    }
  });
  let pins = '';
  (m.pulses || []).forEach((p) => { const [x, y] = pt(p.place); pins += `<g transform="translate(${x} ${y})"><circle r="${22 * fs_}" fill="none" stroke="${col(p.c || '#B8362E')}" stroke-width="${6 * fs_}" ${A({ pulse: { t0: p.t0 || 0, p: 1.3 } })}/></g>`; });
  (m.pins || []).forEach((p) => {
    const [x, y] = pt(p.place), c = col(p.c || '#2B2622'), k = (p.big ? 1.3 : 1) * fs_;
    const lab = p.label === false ? '' : `<g transform="translate(${(p.dx ?? 22) * k} ${(p.dy ?? -26) * k})"><text font-family="BebasNeue" font-size="${(p.size || 40) * fs_}" fill="${OUT}" stroke="#F2EAD6" stroke-width="${7 * fs_}" paint-order="stroke" text-anchor="${p.anchor || 'start'}" letter-spacing="${(1 * fs_).toFixed(2)}">${p.label || p.place.toUpperCase()}</text></g>`;
    pins += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><g ${A({ kf: [[0, { y: -60, o: 0, s: k }], [p.t0 || 0, { y: -60, o: 0, s: k }], [(p.t0 || 0) + 0.4, { y: 0, o: 1, s: k }, 'd']] })}>${P('M0 0 C-10 -14 -16 -22 -16 -32 C-16 -44 -8 -50 0 -50 C8 -50 16 -44 16 -32 C16 -22 10 -14 0 0 Z', c)}<circle cy="-32" r="6" fill="#F2EEE4"/></g><g ${A({ kf: [[0, { o: 0 }], [(p.t0 || 0) + 0.3, { o: 0 }], [(p.t0 || 0) + 0.6, { o: 1 }]] })}>${lab.replace(`translate(${(p.dx ?? 22) * k}`, `translate(${(p.dx ?? 22) * k}`)}</g></g>`;
  });
  (m.markers || []).forEach((mk) => { // big pulsing date markers (cold open)
    const [x, y] = pt(mk.place);
    pins += `<g transform="translate(${x + (mk.dx || 0)} ${y + (mk.dy || 0)})"><g ${A({ kf: [[0, { y: -80, o: 0 }], [mk.t0, { y: -80, o: 0 }], [mk.t0 + 0.35, { y: 0, o: 1 }, 'd']] })}><circle r="${30 * fs_}" fill="${col(mk.c || '#B8362E')}" stroke="${OUT}" stroke-width="3"/><circle r="${30 * fs_}" fill="none" stroke="${col(mk.c || '#B8362E')}" stroke-width="${6 * fs_}" ${A({ pulse: { t0: mk.t0 + 0.3, p: 1.1 } })}/><text y="${-46 * fs_}" font-family="BebasNeue" font-size="${54 * fs_}" text-anchor="middle" fill="${OUT}" stroke="#F2EAD6" stroke-width="${8 * fs_}" paint-order="stroke">${mk.text}</text></g></g>`;
  });
  const labels = (m.labels || []).map((l) => { const [x, y] = ptLL(l.lon, l.lat); return `<g transform="translate(${x} ${y})"><text ${l.t0 !== undefined ? A({ kf: [[0, { o: 0 }], [l.t0, { o: 0 }], [l.t0 + 0.4, { o: 1 }]] }) : ''} font-family="BebasNeue" font-size="${(l.size || 44) * fs_}" text-anchor="middle" fill="${l.c || OUT}" stroke="#F2EAD6" stroke-width="${7 * fs_}" paint-order="stroke" letter-spacing="${(3 * fs_).toFixed(2)}">${l.text}</text></g>`; }).join('');
  const sea = `<rect x="-2000" y="-2000" width="6000" height="5000" fill="#5E8C8A"/>${[...Array(12)].map((_, i) => `<g ${A({ drift: { x: (i * 173) % 1900, y: 820 + (i % 4) * 55, vx: 8, vy: 0, w: 1900, a: 2 } })}><path d="M0 0 q14 -6 28 0 q14 6 28 0" fill="none" stroke="#8DB3AE" stroke-width="3"/></g>`).join('')}`;
  const landG = `<path d="${B.landD}" fill="#E9DCC0" stroke="${OUT}" stroke-width="${2.6 * fs_}"/>`;
  return `<defs>${defs}</defs>${sea}<g ${A({ kf: camKf })}>${landG}<g clip-path="url(#${id}-land)">${fills}${rivers}${borders}</g><path d="${B.landD}" fill="none" stroke="${OUT}" stroke-width="${2.6 * fs_}"/>${labels}${routes}${pins}${m.extra || ''}</g>`;
}

/* ================================================================== UI */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
export const UI = {
  chip: (text, t0 = 0.15) => `<div class="chip" ${A({ inwipe: { t0, d: 0.4, dir: 'r' } })}>${esc(text)}</div>`,
  name: (year, name, role, t0 = 0.6, dur = 4.2) => `<div class="namecard" ${A({ kf: [[0, { y: 60, o: 0 }], [t0, { y: 60, o: 0 }], [t0 + 0.35, { y: 0, o: 1 }, 'o'], [t0 + dur, { y: 0, o: 1 }], [t0 + dur + 0.3, { y: 40, o: 0 }]] })}><div class="yr">${esc(year)}</div><div><div class="nm">${esc(name)}</div><div class="rl">${esc(role)}</div></div></div>`,
  stamp: (text, t0, x = 1180, y = 300, c = '#B8362E', size = 110) => `<div class="stamp" style="left:${x}px;top:${y}px;color:${c};border-color:${c};font-size:${size}px" ${A({ kf: [[0, { s: 1.8, o: 0, r: -6 }], [t0, { s: 1.8, o: 0, r: -6 }], [t0 + 0.28, { s: 1, o: 1, r: -6 }, 'd']] })}>${esc(text)}</div>`,
  tag: (text, t0, x = 96, y = 150, dark = true) => `<div class="tag ${dark ? '' : 'light'}" style="left:${x}px;top:${y}px" ${A({ kf: [[0, { o: 0, x: -20 }], [t0, { o: 0, x: -20 }], [t0 + 0.3, { o: 1, x: 0 }, 'o']] })}>${esc(text)}</div>`,
  mapTag: () => `<div class="maptag">MAP SIMPLIFIED</div>`,
  credit: (text) => `<div class="credit">${esc(text)}</div>`,
  words: (text, t0, rate = 0.16, cls = '') => `<div class="kin ${cls}" ${A({ type: { t0, r: rate } })}>${text.split(' ').map((w) => `<span class="w">${w.startsWith('*') ? `<b>${esc(w.slice(1))}</b>` : esc(w)}</span>`).join(' ')}</div>`,
};
export const UI_CSS = `
@font-face{font-family:BebasNeue;src:url('assets/fonts/bebas-neue-latin-400-normal.woff2') format('woff2');}
@font-face{font-family:InterCC;font-weight:400;src:url('assets/fonts/inter-latin-400-normal.woff2') format('woff2');}
@font-face{font-family:InterCC;font-weight:700;src:url('assets/fonts/inter-latin-700-normal.woff2') format('woff2');}
@font-face{font-family:GaramondCC;src:url('assets/fonts/eb-garamond-latin-400-normal.woff2') format('woff2');}
.shot{position:absolute;inset:0;overflow:hidden;}
.inner{position:absolute;inset:0;overflow:hidden;background:#E9DCC0;}
.inner>svg{position:absolute;left:0;top:0;}
.chip{position:absolute;left:96px;top:54px;background:#1C1815;color:#F2EAD6;font-family:BebasNeue;font-size:46px;letter-spacing:3px;padding:8px 22px 4px;border-left:10px solid #C9A24A;}
.namecard{position:absolute;left:96px;top:852px;display:flex;align-items:stretch;background:#F2EAD6;border:3px solid #1C1815;box-shadow:8px 8px 0 #1C1815;}
.namecard .yr{background:#C9A24A;font-family:BebasNeue;font-size:44px;padding:14px 18px 8px;border-right:3px solid #1C1815;display:flex;align-items:center;color:#1C1815;}
.namecard .nm{font-family:BebasNeue;font-size:60px;letter-spacing:2px;padding:8px 22px 0;color:#1C1815;line-height:1;}
.namecard .rl{font-family:InterCC;font-size:36px;padding:2px 22px 12px;color:#2B2622;}
.stamp{position:absolute;font-family:BebasNeue;letter-spacing:6px;border:10px solid;padding:10px 34px 2px;line-height:1;background:rgba(242,234,214,0.92);}
.tag{position:absolute;font-family:InterCC;font-weight:700;font-size:36px;background:#1C1815;color:#F2C66A;padding:10px 20px;letter-spacing:1px;}
.tag.light{background:#F2EAD6;color:#1C1815;border:3px solid #1C1815;}
.maptag{position:absolute;right:96px;bottom:54px;font-family:InterCC;font-weight:700;font-size:36px;background:#F2EAD6;color:#1C1815;padding:6px 16px;border:3px solid #1C1815;}
.credit{position:absolute;left:96px;bottom:54px;right:96px;font-family:InterCC;font-size:36px;color:#1C1815;background:#F2EAD6;padding:8px 18px;border:2px solid #1C1815;}
.kin{position:absolute;font-family:BebasNeue;color:#1C1815;letter-spacing:4px;line-height:1.05;}
.kin .w{display:inline-block;opacity:0;}
.kin b{color:#B8362E;font-weight:400;}
.card{position:absolute;background:#F2EAD6;border:4px solid #1C1815;box-shadow:12px 12px 0 #1C1815;}
.big{font-family:BebasNeue;color:#1C1815;letter-spacing:3px;line-height:1;}
.body{font-family:InterCC;font-size:40px;color:#2B2622;line-height:1.3;}
.tragedy{filter:saturate(0.18) sepia(0.42) contrast(1.06) brightness(0.9);}
`;
