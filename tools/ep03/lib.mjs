// Episode-3 shot helpers built on the series kit.
import fs from 'fs';
import * as R from '../kit/rigs.mjs';
import * as K from '../kit/scenes.mjs';
export { R, K };
export const A = K.A;
const HERE = new URL('.', import.meta.url).pathname;
export const TM = JSON.parse(fs.readFileSync(HERE + 'timing.json', 'utf8'));
export const LINE = Object.fromEntries(TM.lines.map((l) => [l.id, l]));
export const BEAT = Object.fromEntries(TM.beats.map((b) => [b.id, b]));
export const SFX = []; // {t, k, d?, g?}
export const sfx = (t, k, d, g) => SFX.push({ t: +t.toFixed(3), k, d, g });

let uid = 0; export const U = (p = 'u') => `${p}${++uid}`;
// a rigged character instance. cfg: poses, talk (abs line ids), walk, look; o: {prop, legs}
export function ch(shot, name, x, y, s, cfg = {}, dir = 1, o = {}) {
  const spec = { ...R.CAST[name], ...(o.spec || {}) };
  if (o.prop) spec.prop = o.prop;
  const talk = (cfg.talkLines || []).map((id) => [LINE[id].start - shot.start, LINE[id].start + LINE[id].dur - shot.start]);
  const c = { seed: (uid % 7) + 1, poses: cfg.poses || [[0, 'idle']], talk: cfg.talk || talk, walk: cfg.walk, look: cfg.look, legs: spec.legs || 'stand' };
  return `<g transform="translate(${x} ${y}) scale(${(dir * s).toFixed(3)} ${s})"><g ${A(o.kf ? { kf: o.kf } : {})}><g ${A({ char: c })}>${R.character(U('c'), spec)}</g></g></g>`;
}
// named rider on a horse (character rig in the saddle)
export function mounted(shot, name, x, y, s, hcfg = {}, ccfg = {}, dir = 1, o = {}) {
  const spec = { ...R.CAST[name], legs: 'ride', ...(o.spec || {}) };
  if (o.prop) spec.prop = o.prop;
  const talk = (ccfg.talkLines || []).map((id) => [LINE[id].start - shot.start, LINE[id].start + LINE[id].dur - shot.start]);
  const c = { seed: (uid % 7) + 2, poses: ccfg.poses || [[0, 'reins']], talk, legs: 'ride', look: ccfg.look };
  const riderSvg = `<g transform="translate(6 -112) scale(0.36)"><g ${A({ char: c })}>${R.character(U('c'), spec)}</g></g>`;
  const h = R.horse(U('h'), { coat: o.coat || '#6E4630', cloth: o.cloth || '#D9822B', rider: riderSvg });
  return `<g transform="translate(${x} ${y}) scale(${(dir * s).toFixed(3)} ${s})"><g ${A(o.kf ? { kf: o.kf } : {})}><g ${A({ horse: { gait: hcfg.gait || [[0, 'walk']], ph: hcfg.ph || 0 } })}>${h}</g></g></g>`;
}
// cavalry symbol defs for one army (6 phase variants) + returns ids
export function cavDefs(kind, gait, n = 6) {
  const ids = [], parts = [];
  for (let i = 0; i < n; i++) { const id = U(kind); ids.push(id); parts.push(`<g id="${id}"><g ${A({ horse: { gait, ph: i / n } })}>${R.cavalrySymbol(U('x'), kind, i)}</g></g>`); }
  return { ids, defs: parts.join('') };
}
export function elephantAt(x, y, s, cfg = {}, dir = 1, riderName, riderCfg = {}, o = {}) {
  const rider = riderName ? `<g transform="scale(0.34)"><g ${A({ char: { seed: 4, poses: riderCfg.poses || [[0, 'point']], legs: 'sit', talk: riderCfg.talk } })}>${R.character(U('c'), R.CAST[riderName])}</g></g>` : '';
  return `<g transform="translate(${x} ${y}) scale(${(dir * s).toFixed(3)} ${s})"><g ${A(o.kf ? { kf: o.kf } : {})}><g ${A({ elephant: { walk: cfg.walk ?? true } })}>${R.elephant(U('e'), { rider, cloth: o.cloth })}</g></g></g>`;
}
export const cam = (dur, z0 = 1, z1 = 1.07, cx = 960, cy = 540, cx1, cy1) => ({ kf: [[0, { x: 960 - 960 * z0 + (960 - cx) * (z0 - 1) * 0, y: 0, s: z0 }], [dur, { x: (960 - (cx1 ?? cx)) * (z1 - 1) + 960 * (1 - z1), y: (540 - (cy1 ?? cy)) * (z1 - 1) + 540 * (1 - z1), s: z1 }, 'l']] });
// slow push toward a point: scale about (cx,cy)
export function push(dur, z0, z1, cx = 960, cy = 540, e = 'l', t0 = 0) {
  const f = (z) => ({ x: cx * (1 - z), y: cy * (1 - z), s: z });
  return { kf: [[t0, f(z0)], [dur, f(z1), e]] };
}
// quick 0.25s push-in landing (re-hook) then slow drift
export function punch(dur, z1 = 1.06, cx = 960, cy = 540) {
  const f = (z) => ({ x: cx * (1 - z), y: cy * (1 - z), s: z });
  return { kf: [[0, f(1.08)], [0.25, f(1.0), 'o'], [dur, f(z1), 'l']] };
}
export const wrapCam = (inner, camObj) => `<g ${A(camObj)}>${inner}</g>`;
export function paperCard(x, y, w, h, inner, kf) { return `<div class="card" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px" ${kf ? A({ kf }) : ''}>${inner}</div>`; }
