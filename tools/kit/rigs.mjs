// ClearCut History series kit: rigged flat-vector characters and animals (SVG strings).
// Conventions: facing right, origin at the feet (characters) or ground under the body (animals).
// Joint groups carry class j-* and pivot at their local origin; runtime.js rotates them.
export const OUT = '#1C1815';
const SW = 2;
export function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  if (f < 0) { r *= 1 + f; g *= 1 + f; b *= 1 + f; } else { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; }
  return '#' + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
}
const P = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" stroke="${OUT}" stroke-width="${SW}" stroke-linejoin="round" ${extra}/>`;
const PN = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
const L = (d, w = SW, c = OUT) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const C = (x, y, r, fill, st = true) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${st ? `stroke="${OUT}" stroke-width="${SW}"` : ''}/>`;
const E = (x, y, rx, ry, fill, st = true) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${st ? `stroke="${OUT}" stroke-width="${SW}"` : ''}/>`;

/* ------------------------------------------------------------------ hands */
// local: wrist at (0,0), forearm direction +y
function hands(skin, prop) {
  const open = `<g class="hR-open">${P('M-11 0 C-15 12 -14 27 -5 33 C3 37 13 32 13 19 L12 1 Z', skin)}${P('M10 6 C20 3 25 12 18 19 C14 22 11 17 10 12 Z', skin)}${L('M-6 22 L-2 33 M1 22 L5 33', 1.4)}</g>`;
  const grip = `<g class="hR-grip">${prop || ''}${P('M-12 1 C-15 15 -10 27 1 28 C12 28 16 18 13 3 Z', skin)}${L('M-9 12 L11 12 M-8 19 L11 19', 1.4)}${P('M9 4 C19 6 19 16 12 18 Z', skin)}</g>`;
  const point = `<g class="hR-point">${P('M-11 1 C-14 13 -10 24 0 25 C10 25 14 15 12 2 Z', skin)}${P('M-3 22 L-4 46 C-4 50 3 50 3 46 L4 22 Z', skin)}${P('M9 5 C17 7 17 15 11 17 Z', skin)}</g>`;
  const fist = `<g class="hR-fist">${P('M-12 1 C-15 15 -10 26 1 27 C12 27 15 16 13 2 Z', skin)}${L('M-9 12 L11 12 M-8 19 L10 19', 1.4)}</g>`;
  return open + grip + point + fist;
}
export const PROPS = {
  letter: (seal = '#A8322D') => `<g class="propR"><g transform="rotate(-18)">${P('M-26 16 L26 16 L26 52 L-26 52 Z', '#F2E8D2')}${L('M-26 16 L0 36 L26 16', 1.4)}${C(0, 37, 7, seal)}</g></g>`,
  crop: () => `<g class="propR">${P('M-3 6 L3 6 L5 120 L1 124 L-3 120 Z', '#4A3524')}${P('M-2 120 L6 132 L1 136 Z', '#2B2622')}</g>`,
  lance: (pen) => `<g class="propR">${L('M0 -200 L0 160', 4, '#5A4330')}${P('M-5 -200 L0 -226 L5 -200 Z', '#9AA0A6')}${pen ? P('M0 -196 L48 -186 L0 -170 Z', pen) : ''}</g>`,
  banner: (col) => `<g class="propR">${L('M0 -300 L0 160', 5, '#5A4330')}<g data-a='{"sway":{"a":6,"f":0.55}}'>${P('M2 -296 L120 -282 L96 -250 L120 -218 L2 -228 Z', col)}</g></g>`,
  sword: () => `<g class="propR">${P('M-3 -6 L3 -6 L6 -110 C10 -130 4 -150 -2 -156 C2 -136 0 -120 -4 -108 Z', '#B8BEC4')}${P('M-12 -6 L12 -6 L12 0 L-12 0 Z', '#C9A24A')}</g>`,
  hammer: () => `<g class="propR">${L('M0 4 L0 -70', 6, '#5A4330')}${P('M-22 -86 L22 -86 L22 -66 L-22 -66 Z', '#6B6F73')}</g>`,
  quill: () => `<g class="propR">${P('M0 30 C-6 0 -10 -40 -2 -70 C6 -40 6 0 0 30 Z', '#F2EEE4')}${L('M0 30 L-1 -60', 1.2)}</g>`,
  stick: () => `<g class="propR">${L('M0 8 C10 -20 26 -40 34 -62', 6, '#6A4A2E')}${C(35, -64, 6, '#C9A24A')}</g>`,
};

/* ------------------------------------------------------------- headwear */
function turban(spec) {
  const c = spec.color || '#2B2622', c2 = spec.color2 || shade(c, -0.18), j = spec.jewel;
  const sarpech = j ? `<g>${P('M44 -102 C52 -124 48 -138 40 -150 C58 -136 62 -116 54 -100 Z', spec.plume || '#F2EEE4')}${C(48, -96, 7, '#B8362E')}${P('M40 -100 L56 -100 L56 -90 L40 -90 Z', '#C9A24A')}</g>` : '';
  switch (spec.type) {
    case 'timurid': // Babur: tall cap wrapped by a turban band
      return `${P('M-40 -76 C-36 -120 -8 -150 6 -176 C20 -150 44 -120 46 -76 Z', c2)}${C(6, -178, 6, '#C9A24A')}${P('M-58 -64 C-62 -96 -30 -110 4 -110 C40 -110 66 -98 66 -66 C40 -78 -30 -80 -58 -64 Z', c)}${L('M-52 -78 C-20 -92 30 -92 60 -80', 1.6)}`;
    case 'lodi': // big rounded turban with band and sarpech
      return `${P('M-62 -60 C-74 -110 -40 -140 6 -140 C52 -140 78 -110 66 -60 C40 -74 -36 -76 -62 -60 Z', c)}${L('M-60 -80 C-20 -110 34 -112 64 -84 M-56 -100 C-20 -124 30 -126 58 -104', 1.6)}${P('M-62 -62 C-36 -72 40 -72 66 -62 L66 -54 C40 -64 -36 -64 -62 -54 Z', c2)}${sarpech}`;
    case 'mughal':
      return `${P('M-60 -58 C-70 -100 -40 -128 4 -128 C48 -128 74 -102 64 -58 C40 -70 -36 -72 -60 -58 Z', c)}${L('M-56 -76 C-24 -102 30 -104 62 -80 M-48 -96 C-16 -116 26 -118 52 -100', 1.6, shade(c, -0.35))}${spec.plume && !j ? P('M30 -118 C34 -160 50 -180 62 -190 C56 -166 50 -140 40 -116 Z', spec.plume) : ''}${sarpech}`;
    case 'afghan': // large loose lungee turban with hanging tail
      return `${P('M-50 -70 C-70 -66 -86 -20 -74 30 C-64 36 -58 20 -60 -20 C-58 -40 -50 -56 -40 -62 Z', c2)}${P('M-64 -56 C-78 -104 -44 -136 4 -136 C54 -136 80 -106 68 -56 C40 -70 -36 -72 -64 -56 Z', c)}${L('M-60 -76 C-24 -104 32 -106 66 -80 M-54 -96 C-20 -122 30 -122 60 -100 M-40 -116 C-10 -130 24 -130 46 -118', 2, shade(c, 0.28))}${j ? sarpech : ''}`;
    case 'rohilla':
      return `${P('M-60 -58 C-70 -98 -40 -124 4 -124 C48 -124 72 -98 64 -58 C40 -70 -36 -72 -60 -58 Z', c)}${L('M-54 -78 C-20 -100 30 -100 60 -80', 1.8, shade(c, 0.3))}${P('M-56 -64 C-74 -50 -78 -10 -70 14 C-62 4 -60 -20 -50 -54 Z', c2)}`;
    case 'pagadi': // Maratha pagadi: rises to the back, curled peak at the front
      return `${P('M-58 -56 C-66 -90 -56 -130 -30 -146 C0 -150 34 -138 58 -112 C70 -96 70 -74 62 -56 C30 -70 -34 -70 -58 -56 Z', c)}${P('M40 -126 C58 -142 76 -136 74 -118 C72 -106 58 -106 54 -114 C62 -116 64 -126 56 -126 Z', c2)}${L('M-56 -74 C-20 -94 30 -96 62 -78 M-58 -96 C-30 -118 20 -122 54 -104', 1.8, shade(c, -0.3))}${P('M-60 -60 C-30 -72 34 -72 64 -60 L64 -52 C34 -64 -30 -64 -60 -52 Z', spec.band || '#C9A24A')}${j ? sarpech : ''}`;
    case 'persian': // Persian (Afsharid) soldier's tall cap with wrap: never a crown
      return `${P('M-34 -76 C-30 -130 -6 -160 4 -170 C14 -160 38 -130 42 -76 Z', '#8A2F2A')}${P('M-58 -62 C-62 -94 -30 -106 4 -106 C40 -106 66 -94 64 -62 C40 -76 -30 -78 -58 -62 Z', c)}`;
    case 'cap': // smith / labourer head-cloth
      return `${P('M-58 -54 C-66 -90 -36 -112 4 -112 C46 -112 70 -90 62 -54 C36 -66 -34 -66 -58 -54 Z', c)}`;
    case 'tricorne': // Company merchant
      return `${P('M-70 -70 C-40 -84 44 -84 76 -70 C60 -62 -50 -62 -70 -70 Z', '#2B2622')}${P('M-44 -72 C-40 -112 46 -112 50 -72 Z', '#2B2622')}${P('M-60 -62 C-66 -40 -66 -20 -56 -6 C-50 -30 -48 -50 -46 -62 Z', '#E8E4DA')}`;
    case 'shako':
      return `${P('M-44 -64 L-40 -142 L48 -142 L52 -64 Z', '#2B2622')}${P('M-50 -64 L58 -64 L66 -54 L-50 -54 Z', '#2B2622')}${C(4, -110, 9, '#C9A24A')}${P('M-2 -142 L10 -142 L8 -170 L0 -170 Z', '#F2EEE4')}`;
    default: return '';
  }
}

/* -------------------------------------------------------------- character */
// spec: {skin, robe, trim, sash, pants, shoe, turban:{...}, beard:'short'|'long'|'full'|null, beardColor, moustache, earring, build, jaw, eyes:'sharp', coat:'long', prop, legs:'stand'|'sit'|'ride', redcoat}
export function character(id, s) {
  const skin = s.skin, robe = s.robe, robeB = shade(robe, -0.2), trim = s.trim || '#C9A24A';
  const pants = s.pants || '#EDE6D6', shoe = s.shoe || '#6B3A26', sash = s.sash || shade(robe, 0.3);
  const bw = s.build || 1, hemY = s.coat === 'long' ? 200 : 122, hemW = s.coat === 'long' ? 92 : 98;
  const legs = s.legs || 'stand';
  const hairC = s.beardColor || '#2B2622';
  // legs (in hip-local coords, hip at 0,0): upper 0..112, knee, lower 112..222 incl shoe
  const leg = (cls, x, col, shoeC) => `<g transform="translate(${x} 0)"><g class="j-g${cls}u">${P('M-16 0 L16 0 L12 112 L-12 112 Z', col)}<g transform="translate(0 112)"><g class="j-g${cls}l">${P('M-12 0 L12 0 L10 98 L-10 98 Z', col)}${P('M-12 94 C-4 92 22 92 34 100 C40 98 42 92 44 96 C42 106 30 110 -12 110 Z', shoeC)}</g></g></g></g>`;
  const legsSvg = `${leg('L', -20, shade(pants, -0.15), shade(shoe, -0.2))}${leg('R', 18, pants, shoe)}`;
  // arm: shoulder (0,0) -> elbow (0,100) -> wrist (0,190)
  const arm = (side, col, propSvg, front) => `<g class="j-u${side}">${P('M-18 -4 C-20 30 -16 70 -13 102 L13 102 C16 70 19 30 18 -4 C10 -14 -10 -14 -18 -4 Z', col)}<g transform="translate(0 100)"><g class="j-l${side}">${P('M-14 0 L14 0 L11 86 L-11 86 Z', col)}${P('M-13 76 L13 76 L14 90 L-14 90 Z', front ? trim : shade(trim, -0.25))}<g transform="translate(0 90)">${front ? hands(skin, propSvg) : `<g>${P('M-11 0 C-14 12 -13 26 -4 31 C4 34 13 29 12 17 L11 1 Z', shade(skin, -0.12))}</g>`}</g></g></g></g>`;
  const propSvg = s.prop ? s.prop : '';
  // torso (hip-local): waist -32, shoulders -142
  const W = (v) => (v * bw).toFixed(1);
  const skirt = legs === 'stand'
    ? P(`M${W(-56)} -34 C${W(-70)} 20 ${W(-hemW)} ${hemY - 30} ${W(-hemW)} ${hemY} C-30 ${hemY + 10} 40 ${hemY + 10} ${W(hemW + 4)} ${hemY} C${W(hemW)} ${hemY - 30} ${W(72)} 20 ${W(58)} -34 Z`, robe)
    : P(`M${W(-56)} -34 C${W(-64)} 0 ${W(-60)} 30 -50 54 C0 60 80 52 ${W(112)} 40 C${W(100)} 10 ${W(70)} -10 ${W(58)} -34 Z`, robe);
  const hem = legs === 'stand' ? L(`M${W(-hemW + 4)} ${hemY - 10} C-30 ${hemY} 40 ${hemY} ${W(hemW)} ${hemY - 10}`, 5, trim) : '';
  const bodice = P(`M${W(-56)} -30 C${W(-64)} -80 ${W(-66)} -120 ${W(-50)} -142 C-20 -152 20 -152 ${W(52)} -142 C${W(66)} -120 ${W(64)} -80 ${W(58)} -30 Z`, robe);
  const redcoat = s.redcoat ? `${L(`M${W(-46)} -140 L${W(40)} -40 M${W(44)} -140 L${W(-40)} -40`, 7, '#F2EEE4')}` : '';
  const opening = s.redcoat ? '' : L(`M14 -146 C4 -110 -18 -70 -30 -36`, 2.2, shade(robe, -0.4));
  const sashSvg = s.redcoat ? '' : `${P(`M${W(-58)} -40 L${W(60)} -40 L${W(60)} -20 L${W(-58)} -20 Z`, sash)}${P('M16 -22 L34 -22 L42 60 L24 64 Z', sash)}`;
  // head (neck-local; neck at 0,0): head centre (4,-58), r 58
  const headShape = s.jaw === 'square'
    ? P('M-52 -60 C-54 -104 -20 -118 6 -118 C40 -118 62 -98 62 -62 C62 -36 56 -14 40 -4 C24 4 -20 4 -40 -10 C-52 -22 -52 -40 -52 -60 Z', skin)
    : C(4, -58, 58, skin);
  const eyeY = -64;
  const sharp = s.eyes === 'sharp';
  const eyes = `<g class="eyes" data-ey="${eyeY}">${sharp ? `${P(`M4 ${eyeY - 3} L22 ${eyeY - 1} L18 ${eyeY + 4} L6 ${eyeY + 3} Z`, OUT)}${P(`M30 ${eyeY - 1} L46 ${eyeY - 3} L44 ${eyeY + 3} L32 ${eyeY + 4} Z`, OUT)}` : `${C(12, eyeY, 6, OUT, false)}${C(38, eyeY, 6, OUT, false)}`}</g>`;
  const browC = s.age === 'old' ? '#D8D2C6' : hairC;
  const brows = `<g class="brows">${L(sharp ? `M2 ${eyeY - 18} L22 ${eyeY - 10} M28 ${eyeY - 10} L48 ${eyeY - 18}` : `M2 ${eyeY - 16} C8 ${eyeY - 20} 16 ${eyeY - 20} 22 ${eyeY - 17} M28 ${eyeY - 17} C34 ${eyeY - 20} 42 ${eyeY - 20} 48 ${eyeY - 16}`, s.jaw === 'square' ? 4.5 : 3.4, browC)}</g>`;
  const nose = P(`M46 ${eyeY + 4} C54 ${eyeY + 16} 60 ${eyeY + 24} 50 ${eyeY + 28}`, 'none');
  const mY = eyeY + 46;
  const mouths = `<g class="m0">${L(`M24 ${mY} C30 ${mY + 2} 38 ${mY + 2} 44 ${mY}`, 2.6)}</g><g class="m1" opacity="0">${E(34, mY + 1, 8, 5, '#5A2A22')}</g><g class="m2" opacity="0">${E(34, mY + 2, 9, 9, '#5A2A22')}${E(34, mY + 7, 5, 3, '#B8584A', false)}</g>`;
  let beard = '';
  if (s.beard === 'short') beard = P(`M-20 -30 C-14 0 10 14 34 10 C52 6 60 -10 60 -28 C50 -14 40 -10 24 -12 C6 -12 -8 -18 -20 -30 Z`, hairC);
  if (s.beard === 'full') beard = P(`M-30 -40 C-30 6 0 34 30 30 C56 26 64 0 62 -30 C52 -14 40 -10 24 -12 C6 -12 -14 -22 -30 -40 Z`, hairC);
  if (s.beard === 'long') beard = P(`M-30 -40 C-34 20 0 64 26 70 C50 58 64 10 62 -30 C52 -14 40 -10 24 -12 C6 -12 -14 -22 -30 -40 Z`, hairC);
  let moust = '';
  if (s.moustache) moust = P(`M20 ${mY - 6} C28 ${mY - 12} 40 ${mY - 12} 48 ${mY - 6} C56 ${mY - 4} 62 ${mY - 10} ${s.moustache === 'big' ? 66 : 58} ${mY - 16} C60 ${mY - 2} 48 ${mY} 34 ${mY - 2} C24 ${mY} 14 ${mY - 2} 20 ${mY - 6} Z`, hairC);
  const ear = `${E(-30, -56, 9, 14, shade(skin, -0.08))}${s.earring ? C(-30, -36, 7, '#F7F3EA') : ''}`;
  const head = `<g class="j-hd">${P('M-14 0 L14 0 L12 -22 L-12 -22 Z', shade(skin, -0.1))}${headShape}${ear}<g class="face">${eyes}${brows}${nose}${beard}${moust}${mouths}</g>${turban(s.turban || {})}</g>`;
  const torso = `<g class="j-tor">${skirt}${hem}${bodice}${opening}${redcoat}${sashSvg}${P(`M-30 -146 C-10 -136 20 -136 38 -146`, 'none')}<g transform="translate(4 -150)">${head}</g><g transform="translate(${W(36)} -130)">${arm('R', robe, propSvg, true)}</g></g>`;
  const backArm = `<g transform="translate(${W(-38)} -360)"><g transform="translate(0 0)">${arm('L', robeB, '', false)}</g></g>`;
  // back arm is drawn behind the torso but must lean with it: approximate with fixed shoulder (lean is small)
  const legsPart = legs === 'ride' ? `<g transform="translate(0 -230)">${leg('R', 18, pants, shoe)}</g>` : `<g transform="translate(0 -230)">${legsSvg}</g>`;
  return `<g id="${id}" class="rig-char"><g class="j-body">${legs === 'ride' ? '' : legsPart}${backArm}<g transform="translate(0 -230)">${torso}</g>${legs === 'ride' ? legsPart : ''}</g></g>`;
}

/* ---------------------------------------------------------------- horse */
// withers at y=-200, ground 0, facing right, body length ~210
export function horse(id, o = {}) {
  const coat = o.coat || '#7A4A2C', far = shade(coat, -0.22), mane = o.mane || '#2E2018', hoof = '#2B2622';
  const cloth = o.cloth || '#D9822B', saddle = '#5A3A24';
  const fore = (n, col) => `<g transform="translate(${n === 'LF' ? 58 : 66} -126)"><g class="h-${n}u">${P('M-12 -4 C-14 20 -11 40 -8 60 L8 60 C10 40 12 20 12 -4 Z', col)}<g transform="translate(0 58)"><g class="h-${n}l">${P('M-7 0 L7 0 L6 50 L-6 50 Z', col)}${P('M-8 48 L8 48 L10 64 L-10 64 Z', hoof)}</g></g></g></g>`;
  const hind = (n, col) => `<g transform="translate(${n === 'LH' ? -66 : -58} -132)"><g class="h-${n}u">${P('M-16 -6 C-18 20 -14 44 -6 66 L10 64 C12 40 14 18 14 -6 Z', col)}<g transform="translate(2 64)"><g class="h-${n}l">${P('M-7 0 L8 0 L7 54 L-6 54 Z', col)}${P('M-8 52 L8 52 L10 68 L-10 68 Z', hoof)}</g></g></g></g>`;
  const tail = `<g transform="translate(-100 -184)"><g class="h-tail">${P('M2 -2 C-20 6 -30 40 -28 84 C-26 98 -14 96 -12 78 C-10 46 -4 22 10 8 Z', mane)}</g></g>`;
  const body = P('M96 -150 C100 -176 84 -196 54 -202 C30 -196 6 -188 -24 -190 C-56 -194 -82 -200 -100 -186 C-114 -170 -112 -140 -96 -124 C-80 -112 -60 -110 -40 -112 C-10 -108 30 -108 60 -112 C80 -116 92 -130 96 -150 Z', coat);
  const head = `<g transform="translate(66 -92)"><g class="h-head">${P('M-12 -6 C0 -16 22 -10 46 14 C54 24 50 36 38 36 L8 26 C-4 20 -14 8 -12 -6 Z', coat)}${P('M-8 -10 L-2 -30 L6 -8 Z', coat)}${P('M2 -10 L10 -28 L14 -6 Z', far)}${C(14, 0, 3.4, OUT, false)}${C(40, 26, 2.4, OUT, false)}${L('M-6 2 L36 30 M16 8 L12 26', 1.6, '#3A2518')}</g></g>`;
  const neck = `<g transform="translate(70 -176)"><g class="h-neck">${P('M-26 -8 C-14 -50 14 -86 44 -94 L74 -78 C56 -60 46 -30 40 14 C20 22 -10 20 -26 -8 Z', coat)}${P('M-20 -20 C-10 -56 16 -90 44 -96 L50 -88 C24 -80 4 -52 -8 -16 Z', mane)}${head}</g></g>`;
  const tack = `${P('M-34 -198 C-34 -170 -30 -150 -26 -142 L40 -142 C44 -150 46 -170 46 -200 C20 -194 -8 -194 -34 -198 Z', cloth)}${L('M-30 -150 L42 -150', 4, '#C9A24A')}${P('M-22 -202 C-14 -214 30 -216 40 -204 C30 -196 -10 -196 -22 -202 Z', saddle)}`;
  const rider = o.rider || '';
  return `<g id="${id}" class="rig-horse">${hind('LH', far)}${fore('LF', far)}<g class="h-body">${tail}${body}${neck}${tack}${hind('RH', coat).replace(/<g transform/, '<g transform')}<g class="h-rider">${rider}</g></g>${fore('RF', coat)}</g>`;
}

// small generic rider sitting in the saddle (horse units). kind: maratha | afghan | mughal | persian
export function rider(kind, o = {}) {
  const K = {
    maratha: { robe: '#D9822B', head: '#C7681C', type: 'pagadi', band: '#F2C66A', pants: '#EDE6D6', skin: o.skin || '#9C6844' },
    afghan: { robe: '#5B6770', head: '#3E464E', type: 'afghan', pants: '#C9C3B4', skin: o.skin || '#B8865C' },
    mughal: { robe: '#2F5D3A', head: '#EDE6D6', type: 'mughal', pants: '#EDE6D6', skin: o.skin || '#B07B52' },
    persian: { robe: '#3E8E8A', head: '#EDE6D6', type: 'persian', pants: '#C9C3B4', skin: o.skin || '#C08E64' },
    lodi: { robe: '#8A5A2B', head: '#EDE6D6', type: 'lodi', pants: '#EDE6D6', skin: o.skin || '#A87650' },
  }[kind];
  const sk = K.skin, s = 0.36; // rider scale relative to the character rig (char 560 units ~ horse withers 200 => 0.36)
  const wep = o.weapon === 'banner' ? `<g transform="translate(40 -260)">${L('M0 -150 L0 70', 3, '#5A4330')}<g data-a='{"sway":{"a":7,"f":0.6,"p":${(o.ph || 0) * 6}}}'>${P('M2 -148 L62 -140 L48 -122 L62 -104 L2 -110 Z', K.robe)}</g></g>`
    : o.weapon === 'gun' ? `${L('M-10 -230 L70 -300', 3.4, '#4A3524')}`
      : `<g transform="translate(46 -230)">${L('M0 -110 L0 60', 2.6, '#5A4330')}${P('M-3 -110 L0 -124 L3 -110 Z', '#9AA0A6')}${P('M0 -106 L30 -100 L0 -92 Z', K.robe)}</g>`;
  // drawn directly in horse units
  return `<g class="rider">${wep}
  ${P('M4 -204 L30 -204 L26 -150 L44 -132 L38 -126 L16 -146 Z', shade(K.pants, -0.05))}
  ${P('M36 -132 L48 -126 L50 -118 L32 -120 Z', '#4A3020')}${L('M30 -204 L36 -134', 1.6, '#3A2518')}
  ${P('M-10 -202 C-12 -230 -6 -262 8 -272 C22 -274 30 -262 32 -232 L30 -200 Z', K.robe)}
  ${P('M-12 -214 L32 -214 L32 -206 L-12 -206 Z', '#C9A24A')}
  <g transform="translate(22 -260)"><g class="h-rarm">${P('M-6 0 C0 -4 6 -2 6 4 L26 30 L18 37 Z', K.robe)}${P('M16 30 C18 26 28 28 28 34 C28 40 20 42 17 38 Z', sk)}</g></g>
  ${L('M44 -224 C60 -220 80 -230 96 -252', 1.4, '#3A2518')}
  <g transform="translate(12 -276) scale(${s})">${C(4, -58, 58, sk)}${C(20, -64, 5, OUT, false)}${C(40, -64, 5, OUT, false)}${kind !== 'persian' ? P('M20 -40 C30 -46 44 -46 54 -38 C44 -34 30 -34 20 -40 Z', '#2B2622') : ''}${turban({ type: K.type, color: K.head, band: K.band })}</g>
  </g>`;
}

// army symbol: rigged horse + rider (one per phase variant)
export function cavalrySymbol(id, kind, i) {
  const coats = ['#7A4A2C', '#9A5A32', '#5A3A26', '#A9A49A', '#B08A5A', '#6E4630'];
  const weapon = kind === 'afghan' ? (i % 3 === 0 ? 'banner' : i % 3 === 1 ? 'gun' : 'lance') : (i % 3 === 0 ? 'banner' : 'lance');
  const cloth = { maratha: '#D9822B', afghan: '#5B6770', mughal: '#2F5D3A', persian: '#3E8E8A', lodi: '#8A5A2B' }[kind];
  return horse(id, { coat: coats[i % coats.length], cloth, rider: rider(kind, { weapon, ph: i }) });
}

/* -------------------------------------------------------------- elephant */
// back at y=-300, ground 0, facing right
export function elephant(id, o = {}) {
  const g = o.color || '#8E8A86', far = shade(g, -0.18), cloth = o.cloth || '#7E2F3A';
  const leg = (n, x, col) => `<g transform="translate(${x} -150)"><g class="e-${n}u">${P('M-30 -14 C-34 24 -28 56 -23 84 L23 84 C28 56 34 24 30 -14 Z', col)}<g transform="translate(0 80)"><g class="e-${n}l">${P('M-23 -2 C-25 28 -28 48 -28 62 C-28 72 28 72 28 62 C28 48 25 28 23 -2 Z', col)}${L('M-24 52 C-8 56 8 56 24 52', 1.6, shade(col, -0.25))}${E(-13, 68, 5, 3, '#F2EEE4', false)}${E(0, 69, 5, 3, '#F2EEE4', false)}${E(13, 68, 5, 3, '#F2EEE4', false)}</g></g></g></g>`;
  let trunk = '';
  const seg = [[30, 24], [28, 20], [26, 16], [22, 13], [18, 10]];
  // nested chain
  let inner = '';
  for (let k = seg.length - 1; k >= 0; k--) {
    const [len, w] = seg[k];
    const w2 = w * 0.85;
    inner = `<g class="e-tr${k + 1}">${P(`M${-w} -4 L${w} -4 L${w2} ${len} C${w2} ${len + w2 * 0.9} ${-w2} ${len + w2 * 0.9} ${-w2} ${len} Z`, g)}${L(`M${-w2 + 3} ${len * 0.5} L${w2 - 3} ${len * 0.5}`, 1.2, shade(g, -0.25))}<g transform="translate(0 ${len})">${inner}</g></g>`;
  }
  trunk = `<g transform="translate(70 30)">${inner}</g>`;
  const head = `<g transform="translate(130 -230)"><g class="e-head">${P('M-40 -60 C-20 -96 40 -96 66 -60 C84 -30 82 20 70 40 L30 60 C0 40 -30 20 -40 -60 Z', g)}${trunk}${P('M50 40 C70 52 96 50 110 34 C96 58 66 66 44 54 Z', '#F2EEE4')}${C(34, -24, 5, OUT, false)}<g transform="translate(-6 -40)"><g class="e-ear">${P('M0 0 C-50 -10 -70 30 -60 80 C-50 110 -10 104 6 70 Z', shade(g, -0.08))}</g></g></g></g>`;
  const body = P('M140 -260 C120 -300 60 -310 -10 -306 C-90 -302 -150 -270 -160 -200 C-166 -150 -150 -120 -120 -110 L120 -110 C150 -130 160 -200 140 -260 Z', g);
  const howdah = `${P('M-110 -296 C-60 -322 70 -322 110 -290 L120 -200 C60 -190 -80 -190 -130 -210 Z', cloth)}${L('M-126 -214 C-60 -198 60 -198 118 -208', 6, '#C9A24A')}${P('M-70 -320 L70 -320 L64 -380 L-64 -380 Z', '#C9A24A')}${o.rider ? `<g transform="translate(0 -340)">${o.rider}</g>` : ''}${P('M-64 -380 L64 -380 L60 -362 L-60 -362 Z', '#B8892E')}${L('M-60 -470 L-60 -380 M60 -470 L60 -380', 4, '#6A4A2E')}${P('M-84 -470 C-40 -510 40 -510 84 -470 Z', cloth)}`;
  const tail = `<g transform="translate(-156 -220)"><g class="e-tail">${L('M0 0 C-10 30 -12 60 -8 90', 5, far)}${P('M-14 88 L-2 88 L-4 104 L-12 104 Z', OUT)}</g></g>`;
  return `<g id="${id}" class="rig-elephant">${leg('LH', -100, far)}${leg('LF', 80, far)}<g class="e-body">${tail}${body}${howdah}${head}</g>${leg('RH', -70, g)}${leg('RF', 110, g)}</g>`;
}

/* ------------------------------------------------------------ cast list */
export const CAST = {
  babur: { skin: '#C8946A', robe: '#2F5D3A', trim: '#C9A24A', sash: '#C9A24A', beard: 'short', turban: { type: 'timurid', color: '#EDE6D6', color2: '#2F5D3A' }, coat: 'long', pants: '#C9C3B4', shoe: '#5A3A24' },
  lodi: { skin: '#B07B52', robe: '#8A5A2B', trim: '#C9A24A', sash: '#EDE6D6', beard: 'full', turban: { type: 'lodi', color: '#EDE6D6', color2: '#C9A24A', jewel: 1 } },
  akbar: { skin: '#C08A5E', robe: '#2F5D3A', trim: '#C9A24A', sash: '#C9A24A', build: 0.88, turban: { type: 'mughal', color: '#F2EEE4', plume: '#2B2622', jewel: 1 } },
  bairam: { skin: '#B88458', robe: '#4F6B4A', trim: '#C9A24A', beard: 'full', turban: { type: 'mughal', color: '#EDE6D6' }, coat: 'long' },
  hemu: { skin: '#9E6A45', robe: '#6E2E3A', trim: '#C9A24A', moustache: 'big', turban: { type: 'mughal', color: '#E8C07A', plume: '#F2EEE4', jewel: 1 } },
  abdali: { skin: '#C29068', robe: '#5B6770', trim: '#8E99A3', sash: '#3E464E', beard: 'short', coat: 'long', turban: { type: 'afghan', color: '#3E464E', color2: '#2E343A', jewel: 1, plume: '#2B2622' } },
  najib: { skin: '#A87650', robe: '#4E5560', trim: '#8E99A3', sash: '#2E343A', beard: 'long', beardColor: '#3A3330', eyes: 'sharp', coat: 'long', turban: { type: 'rohilla', color: '#2E2A28', color2: '#1F1B19' } },
  raghunath: { skin: '#9C6844', robe: '#EDE6D6', trim: '#D9822B', sash: '#D9822B', moustache: 'small', turban: { type: 'pagadi', color: '#D9822B', color2: '#B8651A', band: '#F2C66A' } },
  bhau: { skin: '#A06B46', robe: '#D9822B', trim: '#F2C66A', sash: '#B8651A', moustache: 'big', jaw: 'square', turban: { type: 'pagadi', color: '#B8651A', color2: '#8E4A12', band: '#F2C66A' } },
  vishwasrao: { skin: '#B07850', robe: '#EDE6D6', trim: '#D9822B', sash: '#D9822B', build: 0.86, earring: 1, turban: { type: 'pagadi', color: '#E79A45', color2: '#C7681C', band: '#F2C66A', jewel: 1 } },
  shuja: { skin: '#B88458', robe: '#7A4B6B', trim: '#C9A24A', sash: '#C9A24A', moustache: 'big', turban: { type: 'mughal', color: '#EDE6D6', jewel: 1 } },
  alamgir: { skin: '#C49A72', robe: '#2F5D3A', trim: '#C9A24A', sash: '#C9A24A', beard: 'long', beardColor: '#E8E4DA', age: 'old', legs: 'sit', turban: { type: 'mughal', color: '#F2EEE4', jewel: 1 } },
  emperor: { skin: '#BE9068', robe: '#2F5D3A', trim: '#C9A24A', sash: '#C9A24A', beard: 'short', legs: 'sit', turban: { type: 'mughal', color: '#F2EEE4', jewel: 1 } },
  madhavrao: { skin: '#A87450', robe: '#EDE6D6', trim: '#D9822B', sash: '#D9822B', build: 0.9, turban: { type: 'pagadi', color: '#D9822B', color2: '#B8651A', band: '#F2C66A', jewel: 1 } },
  mahadji: { skin: '#946240', robe: '#D9822B', trim: '#F2C66A', sash: '#8E4A12', moustache: 'big', turban: { type: 'pagadi', color: '#C7681C', color2: '#8E4A12', band: '#F2C66A' } },
  chief1: { skin: '#B07C54', robe: '#5B6770', beard: 'full', turban: { type: 'afghan', color: '#4A525A' }, coat: 'long' },
  chief2: { skin: '#C29068', robe: '#6B747C', beard: 'long', beardColor: '#8A8178', turban: { type: 'afghan', color: '#E8E4DA' }, coat: 'long' },
  chief3: { skin: '#9E6A45', robe: '#4E5862', beard: 'short', turban: { type: 'rohilla', color: '#3A3330' }, coat: 'long' },
  official: { skin: '#B88458', robe: '#2F5D3A', trim: '#C9A24A', beard: 'short', turban: { type: 'mughal', color: '#EDE6D6' } },
  envoy: { skin: '#B07C54', robe: '#5B6770', beard: 'full', turban: { type: 'afghan', color: '#3E464E' }, coat: 'long' },
  smith: { skin: '#8E5C3A', robe: '#8A7A62', trim: '#5A4E3E', sash: '#5A4E3E', moustache: 'small', turban: { type: 'cap', color: '#C9B48A' } },
  merchant: { skin: '#E2B898', robe: '#2B2622', trim: '#6B6F73', sash: '#2B2622', pants: '#E8E4DA', shoe: '#1C1815', coat: 'long', turban: { type: 'tricorne' } },
  redcoat: { skin: '#E0B090', robe: '#A8322D', trim: '#F2EEE4', pants: '#E8E4DA', shoe: '#1C1815', redcoat: 1, turban: { type: 'shako' } },
  drummer: { skin: '#9C6844', robe: '#D9822B', trim: '#F2C66A', turban: { type: 'pagadi', color: '#C7681C', band: '#F2C66A' } },
};
