// Thumbnail scene (3840x2160 via deviceScaleFactor 2): 1 character + 1 map symbol + 2-4 words.
// Series template: copy this file per episode and swap the character, map and words.
import fs from 'fs';
import path from 'path';
import * as R from '../kit/rigs.mjs';
import * as K from '../kit/scenes.mjs';
const ROOT = path.resolve(new URL('.', import.meta.url).pathname, '../..');
const OUTD = '/tmp/claude-0/ep03/thumb';
fs.mkdirSync(OUTD, { recursive: true });
const RT = fs.readFileSync(path.join(ROOT, 'tools/kit/runtime.js'), 'utf8');
const A = K.A;

function scene(words, variant) {
  const [px, py] = K.pt('Panipat');
  const z = 3.0, cx = px - 330 / z, cy = py + 40 / z; // map camera, Panipat placed at ~ (1240, 470) in frame
  const fills = [{ r: 'persia', c: 'Persia' }, { r: 'westOfIndus', c: 'Afghans' }, { r: 'punjab', c: 'Afghans' }, { r: 'marathas1758', c: 'Marathas' }, { r: 'rajputana', c: 'Rajputs', o: 0.7 }, { r: 'mughalCore', c: 'Mughal' }, { r: 'rohilkhand', c: 'Afghans' }, { r: 'awadh', c: 'Awadh' }];
  const map = K.map({ id: 'tm', fills, z, cam: [[0, { cx, cy, z }]], routes: [{ places: ['Lahore', 'Sirhind', [76.72, 29.66]], c: 'Afghans', t0: 0, d: 0.01, icon: false, w: 30, dash: false }], rivers: true });
  // crossed swords on Panipat (screen space)
  const SX = 960 + z * (px - cx), SY = 540 + z * (py - cy);
  const blade = (r) => `<g transform="translate(${SX} ${SY}) rotate(${r})"><path d="M-10 -10 L10 -10 L14 -230 C24 -270 6 -300 -4 -312 C4 -270 0 -246 -10 -226 Z" fill="#E8ECEF" stroke="#1C1815" stroke-width="6"/><path d="M-46 -6 L46 -6 L46 14 L-46 14 Z" fill="#C9A24A" stroke="#1C1815" stroke-width="6"/><path d="M-12 14 L12 14 L12 90 L-12 90 Z" fill="#5A3A24" stroke="#1C1815" stroke-width="6"/></g>`;
  const ax0 = 930, ay0 = 90, ax1 = SX - 150, ay1 = SY - 70, ang = Math.atan2(ay1 - ay0, ax1 - ax0) * 180 / Math.PI, len = Math.hypot(ax1 - ax0, ay1 - ay0);
  const arrow = `<g transform="translate(${ax0} ${ay0}) rotate(${ang})"><path d="M0 -26 L${len - 70} -26 L${len - 70} -62 L${len} 0 L${len - 70} 62 L${len - 70} 26 L0 26 Z" fill="#5B6770" stroke="#1C1815" stroke-width="7" stroke-linejoin="round"/></g>`;
  const swords = arrow + `<circle cx="${SX}" cy="${SY}" r="150" fill="#F2EAD6" stroke="#1C1815" stroke-width="8"/><g transform="translate(${SX} ${SY + 70}) scale(0.62) translate(${-SX} ${-SY})">${blade(-40)}${blade(40)}</g>`;
  // Bhau with a crisp light edge: an offset paper silhouette under the rig
  const bh = R.character('bh', { ...R.CAST.bhau });
  const bhauCfg = { char: { seed: 3, poses: [[0, 'point']], legs: 'stand' } };
  const hero = `<g transform="translate(400 1460) scale(1.62 1.62)"><g transform="translate(-9 0)" class="edge">${bh.replace(/id="bh"/, 'id="bhe"')}</g><g transform="translate(9 0)" class="edge">${bh.replace(/id="bh"/, 'id="bhe2"')}</g><g transform="translate(0 -8)" class="edge">${bh.replace(/id="bh"/, 'id="bhe3"')}</g><g ${A(bhauCfg)}>${bh}</g></g>`;
  const left = `<rect x="0" y="0" width="840" height="1080" fill="#E9C48C"/><rect x="0" y="0" width="820" height="200" fill="#E3B67A"/><rect x="0" y="640" width="820" height="440" fill="#BCA46A"/><path d="M0 640 C200 610 500 630 820 600 L820 650 L0 680 Z" fill="#6F7550" stroke="#1C1815" stroke-width="3"/>`;
  const divider = `<path d="M800 0 L860 0 L800 1080 L740 1080 Z" fill="#1C1815"/>`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  @font-face{font-family:BebasNeue;src:url('file://${ROOT}/assets/fonts/bebas-neue-latin-400-normal.woff2');}
  *{margin:0;padding:0}html,body{width:1920px;height:1080px;overflow:hidden;background:#E9DCC0}
  .edge *{fill:#F7F1E2 !important;stroke:#F7F1E2 !important;stroke-width:14px !important}
  .words{position:absolute;left:60px;top:36px;font-family:BebasNeue;font-size:${variant === 'a' ? 168 : 176}px;line-height:0.92;color:#F7F1E2;-webkit-text-stroke:3px #1C1815;paint-order:stroke fill;text-shadow:10px 10px 0 #1C1815;letter-spacing:4px}
  .words b{color:#F2A24A;font-weight:400}
  </style></head><body><svg width="1920" height="1080" viewBox="0 0 1920 1080" style="position:absolute;left:0;top:0">
  <g data-shot data-start="0" data-duration="10"><svg x="0" y="0" width="1920" height="1080" viewBox="0 0 1920 1080">${map}</svg>${swords}${left}${divider}${hero}</g></svg>
  <div class="words">${words}</div>
  <script>${RT}</script><script>const u=CC.mount('body');u(1.2);</script></body></html>`;
}
const V = { a: 'SAME FIELD.<br><b>3 TIMES.</b>', b: 'WHO REALLY<br><b>WON?</b>' };
for (const [k, w] of Object.entries(V)) fs.writeFileSync(`${OUTD}/thumb-${k}.html`, scene(w, k));
fs.copyFileSync(new URL(import.meta.url).pathname, path.join(ROOT, 'assets/series/mughals/thumbnail-template.mjs'));
console.log('ok');
