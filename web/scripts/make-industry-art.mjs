/**
 * Draws one isometric illustration per industry card, each taken from the
 * card's own words and showing the hardware together with the software.
 *
 *   node scripts/make-industry-art.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'art', 'industry');

const CARBON = '#0A0908';
const COPPER = '#B8430F';
const HI = '#F2895C';
const CREAM = '#FFD9BF';

/* ── projection ──────────────────────────────────────────────────── */
const COS = Math.cos(Math.PI / 6);
const CX = 180;
const CY = 205;
const P = (x, y, z = 0) => [CX + (x - y) * COS, CY + (x + y) * 0.5 - z];
const pts = (a) => a.map((p) => P(...p).map((n) => n.toFixed(1)).join(',')).join(' ');

/* ── primitives ──────────────────────────────────────────────────── */
const poly = (a, fill, stroke = COPPER, sw = 1.3, extra = '') =>
  `<polygon points="${pts(a)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${extra}/>`;
const line = (a, stroke = HI, sw = 1.6, extra = '') =>
  `<polyline points="${pts(a)}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const dot = (p, r = 3, fill = HI) => {
  const [x, y] = P(...p);
  return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${fill}"/>`;
};

/** A solid block: top lit, left mid, right dark. */
const box = (x, y, z, w, d, h, o = {}) =>
  poly([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], o.left ?? 'url(#l)', o.edge) +
  poly([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], o.right ?? 'url(#r)', o.edge) +
  poly([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], o.top ?? 'url(#t)', o.edge);

/* Faces to draw on: `front` is the plane at constant y, `side` at constant x. */
const front = (y) => (u, v) => [u, y, v];
const side = (x) => (u, v) => [x, u, v];
const flat = (z) => (u, v) => [u, v, z];
const rect = (f, u, v, w, h, fill, stroke = 'none', sw = 1) =>
  poly([f(u, v), f(u + w, v), f(u + w, v + h), f(u, v + h)], fill, stroke, sw);
const path = (f, uv, stroke = HI, sw = 1.6, extra = '') => line(uv.map(([u, v]) => f(u, v)), stroke, sw, extra);
/** A circle lying in any of those planes. */
const ring = (f, u, v, r, fill, stroke = COPPER, sw = 1.3) =>
  poly(Array.from({ length: 28 }, (_, i) => f(u + r * Math.cos((i / 28) * 6.2832), v + r * Math.sin((i / 28) * 6.2832))), fill, stroke, sw);

/** Radio arcs, in screen space so they read as signal from any device. */
const signal = (p, dir = -90, n = 3) => {
  const [x, y] = P(...p);
  return Array.from({ length: n }, (_, i) => {
    const r = 9 + i * 8;
    const a = ((dir - 42) * Math.PI) / 180;
    const b = ((dir + 42) * Math.PI) / 180;
    return `<path d="M${(x + r * Math.cos(a)).toFixed(1)} ${(y + r * Math.sin(a)).toFixed(1)}A${r} ${r} 0 0 1 ${(x + r * Math.cos(b)).toFixed(1)} ${(y + r * Math.sin(b)).toFixed(1)}" fill="none" stroke="${HI}" stroke-width="1.8" stroke-linecap="round" opacity="${1 - i * 0.28}"/>`;
  }).join('');
};
const dashed = 'stroke-dasharray="2 7"';

/* ── scenes ──────────────────────────────────────────────────────── */
const scenes = {
  // Healthcare — "Clinics & platforms": a patient monitor and a wearable feeding it.
  healthcare: () =>
    box(-70, -35, 0, 90, 60, 7) +
    box(-33, -12, 7, 14, 14, 34) +
    box(-90, -8, 40, 128, 16, 96) +
    rect(front(8), -81, 49, 110, 78, CARBON, COPPER) +
    path(front(8), [[-75, 92], [-55, 92], [-49, 99], [-42, 78], [-32, 118], [-24, 86], [-16, 92], [23, 92]], CREAM, 2) +
    [0, 1, 2].map((i) => rect(front(8), -74 + i * 34, 57, 26, 9, i ? 'none' : COPPER, COPPER)).join('') +
    line([[20, 8, 6], [20, 70, 0], [62, 70, 0]], COPPER, 1.4) +
    box(48, 52, 0, 44, 44, 12) +
    ring(flat(12), 70, 74, 13, CARBON, HI) +
    path(flat(12), [[65, 69], [75, 79]], CREAM, 3) + path(flat(12), [[65, 79], [75, 69]], CREAM, 3) +
    signal([70, 74, 26]),

  // Logistics — "Fleet & telematics": a truck reporting its position along a route.
  logistics: () =>
    line([[-140, 62, 0], [-40, 62, 0], [10, 100, 0], [130, 100, 0]], COPPER, 1.8, dashed) +
    box(-100, -30, 14, 176, 50, 6, { top: COPPER }) +
    box(-100, -30, 20, 128, 50, 66) +
    [-84, -56, -28, 0].map((u) => path(front(20), [[u, 28], [u, 78]], COPPER, 1)).join('') +
    box(34, -30, 20, 42, 50, 46) +
    rect(side(76), -22, 42, 34, 18, CARBON, HI) +
    [-76, -46, 52].map((u) => ring(front(21), u, 14, 14, CARBON, HI, 2) + ring(front(21), u, 14, 5, COPPER)).join('') +
    line([[-36, -5, 86], [-36, -5, 122]], HI, 1.2, dashed) +
    (() => {
      const [x, y] = P(-36, -5, 150);
      return `<path d="M${x} ${y + 24}C${x - 6} ${y + 12} ${x - 16} ${y + 6} ${x - 16} ${y - 4}a16 16 0 1 1 32 0C${x + 16} ${y + 6} ${x + 6} ${y + 12} ${x} ${y + 24}Z" fill="url(#t)" stroke="${HI}" stroke-width="1.5"/><circle cx="${x}" cy="${y - 4}" r="5.5" fill="${CARBON}" stroke="${CREAM}"/>`;
    })(),

  // Manufacturing — "Industrial IoT": a robot arm over a conveyor, sensor attached.
  manufacturing: () =>
    box(-130, 24, 0, 250, 46, 14) +
    Array.from({ length: 11 }, (_, i) => path(flat(14), [[-120 + i * 23, 28], [-120 + i * 23, 66]], COPPER, 1)).join('') +
    box(-112, 32, 14, 30, 30, 22) + box(58, 32, 14, 30, 30, 22) +
    box(-34, -58, 0, 50, 46, 20) +
    ring(flat(20), -9, -35, 17, CARBON, HI) +
    (() => {
      const arm = [[-9, -35, 22], [-42, -30, 96], [-4, 22, 122], [-4, 44, 82]];
      return line(arm, COPPER, 15) + line(arm, CARBON, 8) + line(arm, HI, 1.4) +
        arm.slice(0, 3).map((p) => dot(p, 9, COPPER) + dot(p, 3.5, CREAM)).join('');
    })() +
    line([[-16, 44, 68], [-4, 44, 82], [8, 44, 68]], CREAM, 3) +
    box(-18, 32, 14, 28, 28, 20, { top: COPPER }) +
    box(76, -40, 0, 22, 22, 44) + dot([87, -29, 50], 3.5, CREAM) + signal([87, -29, 54]),

  // E-commerce — "D2C & retail": the storefront on a phone and the order in a parcel.
  ecommerce: () =>
    box(-105, -20, 0, 74, 12, 150) +
    rect(front(-8), -99, 8, 62, 132, CARBON, COPPER) +
    rect(front(-8), -92, 120, 30, 6, HI) +
    [0, 1].flatMap((c) => [0, 1].map((r) => rect(front(-8), -92 + c * 26, 48 + r * 34, 22, 28, 'url(#l)', COPPER) + rect(front(-8), -92 + c * 26, 40 + r * 34, 15, 3, CREAM))).join('') +
    rect(front(-8), -92, 17, 48, 13, COPPER, HI) +
    box(-5, -5, 0, 86, 74, 58) +
    path(flat(58), [[38, -5], [38, 69]], CREAM, 7, 'opacity=".55"') +
    path(front(69), [[38, 58], [38, 40]], CREAM, 7, 'opacity=".55"') +
    rect(front(69), 4, 12, 30, 20, CARBON, HI) +
    [8, 11, 16, 19, 25, 28].map((u) => path(front(69), [[u, 16], [u, 27]], CREAM, 1.3)).join('') +
    line([[-35, -12, 66], [10, -12, 100], [38, 30, 72]], HI, 1.4, dashed) + dot([38, 30, 66], 3.5),

  // Education — "Schools & LMS": course progress on a laptop beside the books.
  education: () =>
    box(-86, -40, 0, 132, 88, 8) +
    [0, 1, 2].flatMap((r) => Array.from({ length: 9 }, (_, c) => rect(flat(8), -76 + c * 13, -26 + r * 14, 9, 9, CARBON, COPPER))).join('') +
    rect(flat(8), -42, 22, 44, 18, 'none', COPPER) +
    box(-86, -48, 8, 132, 8, 92) +
    rect(front(-40), -80, 14, 120, 80, CARBON, COPPER) +
    rect(front(-40), -72, 78, 46, 7, HI) +
    [0.82, 0.55, 0.3].map((p, i) => rect(front(-40), -72, 60 - i * 17, 104, 6, 'none', COPPER) + rect(front(-40), -72, 60 - i * 17, 104 * p, 6, i ? COPPER : CREAM)).join('') +
    box(62, 20, 0, 56, 70, 13) + box(66, 24, 13, 50, 64, 12, { top: COPPER }) + box(60, 18, 25, 54, 68, 13) +
    path(flat(38), [[72, 32], [102, 32]], CREAM, 2),

  // Energy — "Metering & monitoring": panels feeding a meter that reads them.
  energy: () => {
    const panel = (x) => {
      const q = (u, v) => [x + u, -50 + v * 0.82, 82 - v * 0.62];
      return line([q(28, 45), [x + 28, -13, 0]], COPPER, 4) +
        poly([q(0, 0), q(56, 0), q(56, 92), q(0, 92)], 'url(#l)', HI, 1.6) +
        [19, 37].map((u) => line([q(u, 0), q(u, 92)], COPPER, 1)).join('') +
        [23, 46, 69].map((v) => line([q(0, v), q(56, v)], COPPER, 1)).join('');
    };
    return panel(-120) + panel(-56) +
      line([[-28, 25, 30], [-28, 70, 0], [40, 70, 0]], COPPER, 1.6) +
      box(40, 48, 0, 52, 34, 76) +
      rect(front(82), 46, 40, 40, 26, CARBON, HI) +
      path(front(82), [[50, 46], [57, 52], [64, 49], [72, 60], [82, 56]], CREAM, 1.8) +
      [0, 1, 2].map((i) => ring(front(82), 52 + i * 14, 22, 4, i ? CARBON : HI)).join('') +
      signal([66, 65, 84]);
  },

  // Fintech — "Payments & portals": a card tapping a terminal.
  fintech: () =>
    box(-55, -30, 0, 78, 120, 24) +
    rect(flat(24), -46, -20, 60, 46, CARBON, HI) +
    path(flat(24), [[-34, 4], [-25, 13], [-6, -8]], CREAM, 3) +
    [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => rect(flat(24), -45 + c * 21, 36 + r * 16, 15, 10, r === 2 && c === 2 ? COPPER : 'url(#r)', COPPER))).join('') +
    box(8, -108, 92, 96, 62, 5, { top: COPPER, edge: HI }) +
    rect(flat(97), 20, -92, 18, 14, CREAM) +
    [0, 1, 2, 3].map((i) => path(flat(97), [[20 + i * 20, -62], [34 + i * 20, -62]], CREAM, 3)).join('') +
    signal([-4, -34, 66], -45) +
    line([[23, 80, 10], [70, 80, 0], [118, 80, 0]], COPPER, 1.4, dashed) + dot([118, 80, 0]),

  // Agriculture — "Sensing & automation": a probe in the crop rows, radioing home.
  agriculture: () =>
    poly([[-110, -70, 0], [90, -70, 0], [90, 100, 0], [-110, 100, 0]], 'url(#r)') +
    [-46, -18, 10, 38, 66].map((y, i) =>
      line([[-100, y + 14, 0], [80, y + 14, 0]], COPPER, 1.2) +
      Array.from({ length: 7 }, (_, k) => {
        const x = -88 + k * 27;
        if (i === 2 && (k === 3 || k === 4)) return '';
        return line([[x, y, 0], [x, y, 15]], HI, 1.3) + line([[x - 6, y, 18], [x, y, 9], [x + 6, y, 20]], HI, 1.3);
      }).join(''),
    ).join('') +
    line([[5, 10, 0], [5, 10, 80]], COPPER, 6) +
    box(-13, -4, 72, 36, 28, 34) +
    ring(front(24), 5, 89, 6, CARBON, CREAM) +
    box(-18, -9, 114, 46, 38, 5, { top: COPPER }) +
    line([[15, 10, 119], [15, 10, 142]], HI, 1.6) + dot([15, 10, 142], 3.5, CREAM) + signal([15, 10, 146]),

  // Software — "Products & platforms": interface, services and data as layers.
  software: () => {
    const slab = (z, top) => box(-70, -55, z, 130, 110, 8, { top });
    const posts = [[-60, 45], [50, 45], [50, -45]].map(([x, y]) => line([[x, y, 8], [x, y, 118]], HI, 1.1, dashed)).join('');
    return slab(0, 'url(#l)') +
      [-36, 0, 36].map((u) => ring(flat(8), u - 5, 8, 14, CARBON, HI) + ring(flat(8), u - 5, 8, 6, COPPER)).join('') +
      posts +
      slab(56, 'url(#r)') +
      path(flat(64), [[-50, -30], [-20, -30], [-4, -4], [30, -4], [42, 30]], HI, 1.8) +
      path(flat(64), [[-50, 20], [-24, 20], [-4, -4]], HI, 1.8) +
      [[-50, -30], [-4, -4], [42, 30], [-50, 20]].map(([x, y]) => dot([x, y, 64], 4.5, CREAM)).join('') +
      slab(112, CARBON) +
      rect(flat(120), -60, -46, 118, 12, COPPER) +
      rect(flat(120), -60, -26, 28, 72, 'url(#l)', COPPER) +
      rect(flat(120), -24, -26, 82, 30, 'url(#r)', COPPER) +
      path(flat(120), [[-18, -2], [0, -14], [16, -8], [34, -20], [52, -18]], CREAM, 2) +
      rect(flat(120), -24, 12, 38, 34, 'url(#r)', COPPER) + rect(flat(120), 20, 12, 38, 34, 'url(#r)', COPPER);
  },
};

/* ── frame ───────────────────────────────────────────────────────── */
const grid = Array.from({ length: 17 }, (_, i) => {
  const t = -240 + i * 30;
  return line([[t, -240, 0], [t, 240, 0]], COPPER, 0.6) + line([[-240, t, 0], [240, t, 0]], COPPER, 0.6);
}).join('');

const svg = (scene) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 500" preserveAspectRatio="xMidYMid slice">
<defs>
<linearGradient id="t" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#7A2E0D"/><stop offset="1" stop-color="#35170A"/></linearGradient>
<linearGradient id="l" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#3A190A"/><stop offset="1" stop-color="#1C0F08"/></linearGradient>
<linearGradient id="r" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#22110A"/><stop offset="1" stop-color="#110B08"/></linearGradient>
<radialGradient id="glow" cx="50%" cy="36%" r="58%"><stop stop-color="${COPPER}" stop-opacity=".34"/><stop offset="1" stop-color="${COPPER}" stop-opacity="0"/></radialGradient>
<radialGradient id="fade" cx="50%" cy="42%" r="52%"><stop stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>
<mask id="m"><rect width="360" height="500" fill="url(#fade)"/></mask>
</defs>
<rect width="360" height="500" fill="${CARBON}"/>
<g mask="url(#m)" opacity=".3">${grid}</g>
<rect width="360" height="500" fill="url(#glow)"/>
<g transform="translate(180 218) scale(1.04) translate(-180 -190)">${scene}</g>
</svg>
`;

mkdirSync(OUT, { recursive: true });
for (const [name, draw] of Object.entries(scenes)) writeFileSync(join(OUT, `${name}.svg`), svg(draw()));
console.log(`wrote ${Object.keys(scenes).length} illustrations`);
