// Build the HyperFrames project for Episode 3 from the shot list.
// Output: episodes/ep03-panipat/hf/{index.html, compositions/act*.html, assets/...}, storyboard.md, sfx.json
import fs from 'fs';
import path from 'path';
import { T, B, END } from './shots.mjs';
import { SFX, LINE, TM } from './lib.mjs';
import { UI_CSS } from '../kit/scenes.mjs';
const ROOT = path.resolve(new URL('.', import.meta.url).pathname, '../..');
const EP = path.join(ROOT, 'episodes/ep03-panipat');
const HF = path.join(EP, 'hf');
const ACTS = [[0, 78.45], [78.45, 194.9], [194.9, 284.0], [284.0, 374.55], [374.55, END]];
const only = process.argv[2] ? process.argv[2].split(',') : null; // optional: build only some shot ids (QA)

fs.mkdirSync(path.join(HF, 'compositions'), { recursive: true });
for (const d of ['fonts', 'js', 'img', 'ui']) fs.mkdirSync(path.join(HF, 'assets', d), { recursive: true });
for (const f of fs.readdirSync(path.join(ROOT, 'assets/fonts'))) fs.copyFileSync(path.join(ROOT, 'assets/fonts', f), path.join(HF, 'assets/fonts', f));
fs.copyFileSync(path.join(ROOT, 'tools/node_modules/gsap/dist/gsap.min.js'), path.join(HF, 'assets/js/gsap.min.js'));
for (const f of ['abdali-1760s.jpg', 'baburnama-panipat-1598.jpg']) { const s = path.join(ROOT, 'assets/series/mughals/archival', f); if (fs.existsSync(s)) fs.copyFileSync(s, path.join(HF, 'assets/img', f)); }
if (fs.existsSync(path.join(ROOT, 'assets/ui/grain.png'))) fs.copyFileSync(path.join(ROOT, 'assets/ui/grain.png'), path.join(HF, 'assets/ui/grain.png'));
const RUNTIME = fs.readFileSync(path.join(ROOT, 'tools/kit/runtime.js'), 'utf8');

// resolve shot timing
const shots = T.map(([id, start, type, beat], i) => ({ id, start, type, beat, end: i + 1 < T.length ? T[i + 1][1] : END }));
shots.forEach((s, i) => { s.dur = +(s.end - s.start).toFixed(3); s.wipe = i > 0 && shots[i - 1].beat !== s.beat; });
const BUILT = {};
for (const s of shots) { BUILT[s.id] = B[s.id]({ start: s.start, dur: s.dur, id: s.id }); }

const acts = ACTS.map(([a, b], k) => {
  const id = `act${k + 1}`, D = +(b - a).toFixed(3);
  const list = shots.filter((s) => s.start >= a - 1e-6 && s.start < b - 1e-6);
  const html = list.map((s, j) => {
    const r = BUILT[s.id]; const st = +(s.start - a).toFixed(3);
    let du = s.dur; const next = shots[shots.indexOf(s) + 1];
    if (next && next.wipe && next.start < b - 1e-6) du += 0.3; // keep under the next shot's wipe
    du = Math.min(du, D - st);
    const inner = `<div class="inner ${r.grade || ''}" ${s.wipe ? `data-a='{"inwipe":{"t0":0,"d":0.25,"dir":"l"}}'` : ''}><svg width="1920" height="1080" viewBox="0 0 1920 1080" xmlns="http://www.w3.org/2000/svg">${r.svg}</svg>${r.html || ''}</div>`;
    return `<div id="${s.id}" class="clip shot" data-shot data-start="${st}" data-duration="${du.toFixed(3)}" data-track-index="1" style="z-index:${j + 1}" data-layout-allow-overflow data-layout-allow-overlap>${inner}</div>`;
  }).join('\n');
  const doc = `<template>
<style>
#root{position:absolute;inset:0;background:#E9DCC0;overflow:hidden;}
${UI_CSS}
.grainL{position:absolute;inset:0;background-image:url('assets/ui/grain.png');opacity:0.035;pointer-events:none;}
.vig{position:absolute;inset:0;background:radial-gradient(ellipse at center, rgba(28,24,21,0) 62%, rgba(28,24,21,0.12) 100%);pointer-events:none;}
</style>
<div id="root" data-composition-id="${id}" data-width="1920" data-height="1080" data-duration="${D}">
${html}
<div id="${id}-fx" class="clip" data-start="0" data-duration="${D}" data-track-index="2" style="position:absolute;inset:0;z-index:900;pointer-events:none" data-layout-ignore><div class="grainL" data-g='{"grain":1}'></div><div class="vig"></div></div>
</div>
<script>
${RUNTIME}
(function(){
  const upd = window.CC.mount('[data-composition-id="${id}"]');
  const st = { t: 0 };
  const tl = gsap.timeline({ paused: true });
  tl.to(st, { t: ${D}, duration: ${D}, ease: 'none', onUpdate: () => upd(st.t) });
  upd(0);
  window.__timelines["${id}"] = tl;
})();
</script>
</template>`;
  fs.writeFileSync(path.join(HF, 'compositions', id + '.html'), doc);
  return { id, a, D };
});

const hosts = acts.map((x) => `<div id="${x.id}" data-composition-id="${x.id}" data-composition-src="compositions/${x.id}.html" data-start="${x.a}" data-duration="${x.D}" data-track-index="1" data-track-kind="graphics" data-width="1920" data-height="1080"></div>`).join('\n      ');
const index = (hostsHtml, dur) => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <script src="assets/js/gsap.min.js"></script>
    <style>* { margin: 0; padding: 0; box-sizing: border-box; } html, body { width: 1920px; height: 1080px; overflow: hidden; background: #E9DCC0; }</style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${dur}" data-width="1920" data-height="1080" data-fps="30">
      ${hostsHtml}
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = gsap.timeline({ paused: true });
    </script>
  </body>
</html>
`;
fs.writeFileSync(path.join(HF, 'index.html'), index(hosts, END));
// per-act render entry points (each mounts one act at t=0)
// (per-act roots removed: lint multiple_root_compositions; acts render with -c compositions/actN.html)
fs.writeFileSync(path.join(HF, 'hyperframes.json'), JSON.stringify({ name: 'ep03-panipat' }, null, 2));
fs.writeFileSync(path.join(EP, 'acts.json'), JSON.stringify(acts, null, 1));

// SFX cue sheet + storyboard
fs.writeFileSync(path.join(EP, 'sfx.json'), JSON.stringify(SFX.sort((p, q) => p.t - q.t), null, 0));
const linesIn = (s) => TM.lines.filter((l) => l.start < s.end - 0.2 && l.start + l.dur > s.start + 0.2).map((l) => l.id);
const meta = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/ep03/storyboard-notes.json'), 'utf8'));
let md = `# Storyboard — Ep 3 "Why India's Fate Was Decided at Panipat"\n\nAll times are measured from the Kokoro narration (timing.json). 1920×1080, 30 fps. Shot types: battle/crowd, map, character, stat, archival, split, stamp, detail, title, endcard.\n\n| # | Beat | Time | Sec | Lines | Shot type | Characters & poses | Motion | On-screen text | SFX |\n|---|---|---|---|---|---|---|---|---|---|\n`;
const mmss = (t) => `${String(Math.floor(t / 60)).padStart(2, '0')}:${(t % 60).toFixed(1).padStart(4, '0')}`;
for (const s of shots) {
  const n = meta[s.id] || {}; const fx = SFX.filter((x) => x.t >= s.start - 0.01 && x.t < s.end).map((x) => x.k);
  md += `| ${s.id} | ${s.beat} | ${mmss(s.start)} | ${s.dur.toFixed(1)} | ${linesIn(s).join(', ')} | ${s.type}${s.wipe ? ' (0.25 s wipe in)' : ''} | ${n.c || '—'} | ${n.m || ''} | ${n.x || ''} | ${[...new Set(fx)].join(', ')} |\n`;
}
fs.writeFileSync(path.join(EP, 'storyboard.md'), md);
// shot-type run check
let run = 1, worst = 1; for (let i = 1; i < shots.length; i++) { run = shots[i].type === shots[i - 1].type ? run + 1 : 1; worst = Math.max(worst, run); if (run > 2) console.log('TYPE RUN >2 at', shots[i].id); }
console.log('acts', acts.map((a) => `${a.id}:${a.D}s`).join(' '), '| shots', shots.length, '| max shot', Math.max(...shots.map((s) => s.dur)), '| max type run', worst, '| sfx', SFX.length);
