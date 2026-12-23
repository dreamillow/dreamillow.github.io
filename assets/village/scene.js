// Dreamillow homepage: a pop-up paper diorama of a storybook village where the game-making artisans live.
// harness.js is the papercraft kit's fixed harness (kept as it is); this file is the world.
//
// PAPER SPEC
// BRIEF    a fairy-tale village of game-making artisans for a small casual-games studio ("a game should feel like a
//          dream"); the studio's logo is an orange pillow with a gold crescent moon and stars, brown script ink.
//          Must: storybook, warm, dreamy, readable behind page text. Must not: sky / horizon, gloss, real brands.
// SUBJECT  a twilight village along a cobbled lane: the Dreamillow workshop (moon-pillow emblem on its ridge) by a
//          little plaza, and the artisans' workshops up the lane: a painter, a clockmaker's tower with turning
//          gears, a musician, a toy-and-board-game maker, a tester's arcade tent, and the post office (Contact).
// STOCK    smooth cream cardstock, quiet fibre; kraft backs.
// PALETTE  ground #c3bb9c / #b4b38f / lilac wash #bcb0ae; lane #efdfc4; lead family pillow orange #d9692e #c4532c
//          #e2893a (roofs, awnings); walls cream #f1e0c2, timber #7a4a2e; accents plum #6e4a8a and moon gold
//          #f2c14e (doors, banners, windows), teal #3f7f86 shutters; greens #6f8a4a #8a9a52 #4f6b47; ink #3a2216;
//          shadow leak lilac-navy #4b3f7a; haze #c9a7b6.
// LIGHT    golden dusk: key #ffbf8f from the left-front, ~32 deg up; violet fill ~0.4 of the key; lilac shadows;
//          lit windows and lanterns glow.
// LENS     fov 26, pitch 52 over the village (the scroll flies along it), 28-33 zoomed on a sign; big blurred trees at the bottom edge.
// FORMAT   the viewport, any shape (a phone page too): the lens keeps the short side.
// GROUND   meadow washes, a torn cobbled lane, a round cobbled plaza, garden plots, flower drifts.
// LAYOUT   the lane bends up the page from the bottom, through the plaza (hero station), the artisans' row
//          (About station) and on to the post office (Contact station). Groups of different pieces, clearings.
// MOTION   the world rises on load in flat-stack order; the camera glides between stations with the scroll; gears
//          turn on brass pins; idle sway on plants only.
// LIFE     fireflies, chimney smoke, a flock of letter-pigeons, drifting blossom.
// TYPES    box folds (houses), prism folds (tower, dice, drum, plinth, parcels), crosses (trees), layered cards
//          (bushes), single cards (people, props), a stepped relief (the moon emblem).
// SOUND    none (a homepage).
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, boxFold, prismFold, clusterLayout } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness, MOODS } from './harness.js';

const C = {
  ground: '#c3bb9c', wash: '#b4b38f', washLilac: '#bcb0ae', washWarm: '#cdc3a0', lane: '#efdfc4', cobble: '#d9c5a4',
  roofA: '#d9692e', roofB: '#c4532c', roofC: '#e2893a', roofPlum: '#7a4f8e', roofTeal: '#3f7f86',
  wall: '#f1e0c2', wallB: '#ead2b0', timber: '#7a4a2e', stone: '#b9a993', stoneDark: '#8f7f72',
  plum: '#6e4a8a', gold: '#f2c14e', teal: '#3f7f86', coral: '#d4553e', cream: '#f6ead2', window: '#ffc861',
  leaf: '#6f8a4a', leafB: '#8a9a52', moss: '#4f6b47', trunk: '#6e4329', ink: '#3a2216', blossom: '#f3c9b8',
};

// ---- the places the page shows: the plaza (top), the artisans' notice board (About), the post office (Contact) ----
// the plaza is a fixed view; the boards are framed by where they stand and how big they print (section 9)
// the high view over the village (section 9), and where the nav flies its aim: the plaza, the artisans' quarter,
// the post office
const VIEW = { ty: 1.5, dist: 92, pitch: 55, yaw: 0 };
const STATIONS = { hero: { tx: 0, tz: -14 }, about: { tx: -10, tz: -30 }, games: { tx: 5, tz: -60 }, contact: { tx: 12, tz: -86 } };
const BOARD_AT = { about: { x: -16.5, z: -30.5, yaw: -0.15 }, contact: { x: 9.5, z: -86.5, yaw: -0.1 } };
// the content pieces a click zooms into (section 9): name -> { read: { cx, cy, cz, w, h, yaw } | null, root, yaw, pitch }
const ZONES = {};
// what the high view can be dragged to see: the fill dresses all of it
const SEEN = [[0, -28, 150]];

const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const H = createHarness({
  ground: C.ground, bounds: { x0: -78, x1: 78, z0: -118, z1: 44 }, autoOpen: false, roam: true, crossTurn: 34,
  view: { pitch: VIEW.pitch, dist: VIEW.dist, target: [STATIONS.hero.tx, VIEW.ty, STATIONS.hero.tz] },
  moods: { ...MOODS, twilight: { ...MOODS.dusk, key: '#ffc396', ki: 3.5, fi: 1.25, fill: '#8a7cb8', leak: '#4b3f7a', glow: 1.0, lamp: 5,
    post: { ...MOODS.dusk.post, exposure: 1.08, haze: '#c9a7b6', hazeStart: 40, hazeEnd: 120, hazeAmount: 0.35, vignette: 0.1, vignetteColor: '#2a1630', shadowTint: '#2a2050' } } },
  mood: 'twilight',
  // a phone or a retina screen renders at most 1.5 px per CSS px, and a phone with a smaller shadow map: the lens
  // blurs most of the frame, so neither shows, and the GPU does about half the work
  maxPixelRatio: 1.5, light: { mapSize: matchMedia('(pointer: coarse)').matches ? 2048 : 4096 },
});
const D = P2.draw2;
let rnd = P2.rng(7);
const between = (a, b) => a + rnd() * (b - a);
const pick = (a) => a[Math.floor(rnd() * a.length)];

// ---- the lane and the places along it -----------------------------------------------------------------------------
const LANE_PTS = [[6, 46], [3, 24], [-1, 8], [1, -6], [-8, -17], [-11, -28], [-5, -40], [3, -48], [5, -60], [5, -74], [6, -86], [3, -100], [0, -118]];
const LANE = P2.pathLine(LANE_PTS);
const laneDist = (x, z) => LANE.dist(x, z);
const PLAZA = { x: 1.5, z: -6, r: 6.2 };
const keep = [];                       // [x, z, r]: landmarks keep the fill away
const mark = (x, z, r) => keep.push([x, z, r]);
const free = (x, z, m = 0) => laneDist(x, z) > 2.2 + m && Math.hypot(x - PLAZA.x, z - PLAZA.z) > PLAZA.r + 0.6 + m && keep.every(([kx, kz, r]) => Math.hypot(x - kx, z - kz) > r + m);
const GARDENS = [[-19, -6, 7, 4.5, 0.25], [24, -24, 8, 5, -0.2], [-26, -46, 7, 4.5, 0.15]];

H.printGround(({ g, ppu, X, Z, rnd: r, washes, torn, bandOf, line, drifts }) => {
  washes([C.wash, C.wash, C.washLilac, C.washWarm]);
  for (const [gx, gz, gw, gd, ga] of GARDENS) {                      // garden plots: torn soil with furrows
    const ca = Math.cos(ga), sa = Math.sin(ga), at = ([u, v]) => [gx + u * ca - v * sa, gz + u * sa + v * ca];
    torn([[-gw / 2, -gd / 2], [gw / 2, -gd / 2], [gw / 2, gd / 2], [-gw / 2, gd / 2]].map(at), P2.rgba('#a98a66', 0.85));
    g.save(); g.translate(X(gx), Z(gz)); g.rotate(ga);
    for (let k = -gd / 2 + 0.6; k < gd / 2 - 0.3; k += 0.8) {
      g.strokeStyle = P2.rgba('#7b5c40', 0.5); g.lineWidth = 0.22 * ppu; g.beginPath(); g.moveTo((-gw / 2 + 0.5) * ppu, k * ppu); g.lineTo((gw / 2 - 0.5) * ppu, (k + 0.15) * ppu); g.stroke();
      for (let u = -gw / 2 + 0.9; u < gw / 2 - 0.6; u += 0.9) { g.fillStyle = r() < 0.5 ? '#6f8a4a' : '#8a9a52'; g.beginPath(); g.ellipse(u * ppu, (k - 0.25) * ppu, 0.22 * ppu, 0.15 * ppu, 0, 0, 7); g.fill(); }
    }
    g.restore();
  }
  // the lane: a torn strip of pale paper with a darker fringe and printed cobbles
  torn(bandOf(LANE.pts, 1.9), P2.rgba('#a8a27e', 0.45), 'rgba(0,0,0,0)');
  torn(bandOf(LANE.pts, 1.6), C.lane);
  const plaza = Array.from({ length: 44 }, (_, i) => { const a = i / 44 * Math.PI * 2, w = 1 + 0.04 * Math.sin(a * 3 + 1); return [PLAZA.x + Math.cos(a) * PLAZA.r * w, PLAZA.z + Math.sin(a) * PLAZA.r * 0.86 * w]; });
  torn(plaza.map(([x, z]) => [PLAZA.x + (x - PLAZA.x) * 1.06, PLAZA.z + (z - PLAZA.z) * 1.06]), P2.rgba('#a8a27e', 0.45), 'rgba(0,0,0,0)');
  torn(plaza, C.lane);
  const cobble = (x, z, s) => {
    g.fillStyle = r() < 0.55 ? P2.rgba(C.cobble, 0.8) : P2.rgba(P2.shade(C.cobble, -0.12), 0.7);
    g.beginPath(); g.ellipse(X(x), Z(z), s * ppu, s * 0.78 * ppu, r() * 3, 0, 7); g.fill();
    g.fillStyle = P2.rgba('#fff7e6', 0.55); g.beginPath(); g.ellipse(X(x) - s * 0.25 * ppu, Z(z) - s * 0.2 * ppu, s * 0.45 * ppu, s * 0.3 * ppu, 0, 0, 7); g.fill();
  };
  for (let i = 0; i < LANE.pts.length; i += 1) {
    const [x, z] = LANE.pts[i];
    for (let k = 0; k < 3; k++) if (r() < 0.75) cobble(x + (r() - 0.5) * 2.6, z + (r() - 0.5) * 0.6, 0.2 + r() * 0.12);
  }
  for (let ring = 1; ring <= 4; ring++) {                                // the plaza: rings of cobbles round a star
    const n = ring * 12;
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + ring; cobble(PLAZA.x + Math.cos(a) * ring * 1.25, PLAZA.z + Math.sin(a) * ring * 1.08, 0.24 + r() * 0.08); }
  }
  // grass ticks and wildflowers gathered in drifts (lilac, cream and gold: a dream meadow)
  drifts((x, y) => {
    if (r() < 0.72) { g.strokeStyle = P2.rgba(r() < 0.5 ? '#6f7c4c' : '#8e9a5c', 0.7); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 3, y - 5 - r() * 5); g.stroke(); }
    else { g.fillStyle = pick(['#f3e6c8', '#b89ad0', '#f2c14e', '#e7a7a0']); for (let q = 0; q < 5; q++) { const t = q / 5 * 6.283; g.beginPath(); g.arc(x + Math.cos(t) * 2.1, y + Math.sin(t) * 2.1, 1.5, 0, 7); g.fill(); } }
  });
  line(LANE.pts, 0.05, 'rgba(0,0,0,0)');
});

// ---- 1. prints ------------------------------------------------------------------------------------------------------
// windows: a dark frame, shutters in an accent colour, four lit panes, a flower box
function windowAt(P, x, y, ww, wh, { shutter = C.teal, box = true, round = false } = {}) {
  const fr = ww * 0.13;
  P.layer((g) => {
    g.fillStyle = shutter; g.fillRect(x - ww / 2 - fr - ww * 0.42, y - fr, ww * 0.38, wh + 2 * fr); g.fillRect(x + ww / 2 + fr + ww * 0.04, y - fr, ww * 0.38, wh + 2 * fr);
    g.fillStyle = C.timber;
    if (round) { g.beginPath(); g.moveTo(x - ww / 2 - fr, y - fr); g.lineTo(x + ww / 2 + fr, y - fr); g.lineTo(x + ww / 2 + fr, y + wh * 0.6); g.arc(x, y + wh * 0.6, ww / 2 + fr, 0, Math.PI); g.closePath(); g.fill(); }
    else g.fillRect(x - ww / 2 - fr, y - fr, ww + 2 * fr, wh + 2 * fr);
  }, C.timber, { lip: 0.8, depth: 0.7 });
  P.draw((g) => {
    const gr = g.createRadialGradient(x, y + wh / 2, 0, x, y + wh / 2, ww * 0.8);
    gr.addColorStop(0, '#fff2c4'); gr.addColorStop(1, C.window);
    g.fillStyle = gr;
    if (round) { g.beginPath(); g.moveTo(x - ww / 2, y); g.lineTo(x + ww / 2, y); g.lineTo(x + ww / 2, y + wh * 0.6); g.arc(x, y + wh * 0.6, ww / 2, 0, Math.PI); g.closePath(); g.fill(); }
    else g.fillRect(x - ww / 2, y, ww, wh);
    g.fillStyle = C.timber; g.fillRect(x - fr / 3, y, fr * 0.66, wh * (round ? 1.08 : 1)); g.fillRect(x - ww / 2, y + wh / 2 - fr / 3, ww, fr * 0.66);
  });
  P.glow((gc) => { gc.fillRect(x - ww / 2, y, ww / 2 - fr / 3, wh / 2 - fr / 3); gc.fillRect(x + fr / 3, y, ww / 2 - fr / 3, wh / 2 - fr / 3); gc.fillRect(x - ww / 2, y + wh / 2 + fr / 3, ww / 2 - fr / 3, wh / 2 - fr / 3); gc.fillRect(x + fr / 3, y + wh / 2 + fr / 3, ww / 2 - fr / 3, wh / 2 - fr / 3); });
  if (box) P.layer((g) => {
    g.fillStyle = '#8a5634'; g.fillRect(x - ww / 2 - fr, y - fr - wh * 0.2, ww + 2 * fr, wh * 0.18);
    for (let k = 0; k < 4; k++) { g.fillStyle = k % 2 ? '#f6ead2' : C.coral; g.beginPath(); g.arc(x - ww * 0.42 + k * ww * 0.28, y - fr - wh * 0.01, ww * 0.1, 0, 7); g.fill(); }
  }, '#8a5634', { lip: 0.6, depth: 0.6 });
}
function doorAt(P, x, dw, dh, col) {
  P.layer((g) => { g.fillStyle = P2.shade(C.timber, -0.1); g.beginPath(); g.moveTo(x - dw / 2 - 0.1, 0); g.lineTo(x - dw / 2 - 0.1, dh - dw / 2); g.arc(x, dh - dw / 2, dw / 2 + 0.1, Math.PI, 0, false); g.lineTo(x + dw / 2 + 0.1, 0); g.closePath(); g.fill(); }, C.timber, { lip: 0.6 });
  P.layer((g) => { g.fillStyle = col; g.beginPath(); g.moveTo(x - dw / 2, 0); g.lineTo(x - dw / 2, dh - dw / 2); g.arc(x, dh - dw / 2, dw / 2, Math.PI, 0, false); g.lineTo(x + dw / 2, 0); g.closePath(); g.fill(); }, col, { lip: 0.8 });
  P.draw((g) => { g.fillStyle = P2.rgba(P2.shade(col, -0.4), 0.6); for (const f of [-0.17, 0.17]) g.fillRect(x + f * dw - 0.02, 0.05, 0.04, dh - dw * 0.45); g.fillStyle = C.gold; g.beginPath(); g.arc(x + dw * 0.3, dh * 0.45, dw * 0.06, 0, 7); g.fill(); });
}
// a half-timbered storybook wall: plaster, beams, a stone plinth, windows, a door, a climbing rose
const paintWall = ({ windows = 2, door = true, doorCol = C.plum, shutter = C.teal, wall = C.wall, round = false, wallH: wh0 = null } = {}) => (P) => {
  const { box } = P, cx = (box.x0 + box.x1) / 2, w = box.w, wallH = wh0 ?? box.h, wallTop = wallH;
  P.gradient(P2.shade(wall, 0.07), P2.shade(wall, -0.07), 0.5); P.felt(0.8);
  P.marks('dot', { color: P2.shade(wall, -0.2), alpha: 0.35, size: 0.03, density: 0.35 });
  P.layer((g) => {                                                   // the timber frame
    const t = Math.max(0.12, w * 0.035);
    g.fillRect(box.x0 - 1, Math.min(wallH, wallTop) - t, w + 2, t);
    g.fillRect(box.x0 - 1, wallH * 0.52, w + 2, t);
    for (const fx of [0.04, 0.96]) g.fillRect(box.x0 + w * fx - t / 2, 0, t, wallH);
    if (box.h > wallH + 0.5) g.fillRect(cx - t / 2, wallH, t, box.h - wallH);           // a king post in the gable
    if (w > 3.2) { g.fillRect(cx - t / 2, wallH * 0.52, t, wallH * 0.48);
      for (const s of [-1, 1]) { g.save(); g.translate(cx + s * w * 0.25, wallH * 0.76); g.rotate(s * 0.55); g.fillRect(-t / 2, -wallH * 0.3, t, wallH * 0.6); g.restore(); } }
  }, C.timber, { lip: 0.6, depth: 0.7 });
  P.layer((g) => g.fillRect(box.x0 - 1, -1, w + 2, wallH * 0.12 + 1), C.stone, { lip: 0.8, depth: 0.8 });
  P.marks('brick', { color: P2.shade(C.stone, -0.4), alpha: 0.5, size: 0.06, region: { x0: box.x0, x1: box.x1, y0: 0, y1: wallH * 0.12 } });
  const ww = Math.min(0.9, w * 0.16), wh = wallH * 0.22;
  const xs = windows === 1 ? [cx + (door ? -w * 0.24 : 0)] : Array.from({ length: windows }, (_, i) => box.x0 + w * (0.2 + 0.6 * i / Math.max(1, windows - 1)));
  for (const x of xs) windowAt(P, x, wallH * 0.62, ww, wh, { shutter, round });
  if (door) {
    const dw = Math.min(1.05, w * 0.2), dh = wallH * 0.42, dx = windows === 2 ? cx : cx + w * 0.24;
    doorAt(P, dx, dw, dh, doorCol);
    if (windows !== 2) for (const x of xs) windowAt(P, x, wallH * 0.18, ww * 0.9, wh * 0.85, { shutter, box: false });
  }
  P.layer((g) => {                                                   // a climbing rose at one corner
    const x0 = box.x0 + w * 0.06, r = P.r;
    g.fillStyle = C.moss; for (let k = 0; k < 9; k++) { const y = 0.2 + k * wallH * 0.07, x = x0 + Math.sin(k * 1.7) * 0.15; P2.fillLeaf(g, x, y, 0.28, 0.6 + (k % 2) * 1.9, 0.45); }
    g.fillStyle = C.coral; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x0 + Math.sin(k * 2.3) * 0.2, 0.5 + k * wallH * 0.14, 0.09, 0, 7); g.fill(); }
  }, C.moss, { lip: 0.5, depth: 0.6 });
  P.innerShade(P2.shade(wall, -0.6), { alpha: 0.28, blurPx: 10 });
};
const paintRoof = (col, { band = null } = {}) => (P) => {
  const { box } = P;
  P.gradient(P2.shade(col, 0.06), P2.shade(col, -0.1), 0.5); P.felt(0.6);
  P2.scallopTiles(P, { x0: box.x0, x1: box.x1, y0: box.y0, y1: box.y1 }, { color: col, rows: 5 });
  if (band) P.layer((g) => g.fillRect(box.x0 - 1, box.y0 + box.h * 0.42, box.w + 2, box.h * 0.1), band, { lip: 0.8, depth: 0.8 });
  P.innerShade(P2.shade(col, -0.6), { alpha: 0.3, blurPx: 10 });
};
const plain = (col, marks = 'dot') => (P) => { P.gradient(P2.shade(col, 0.1), P2.shade(col, -0.1), 0.4); P.felt(0.8); P.marks(marks, { color: P2.shade(col, -0.35), alpha: 0.35, size: 0.05, density: 0.5 }); P.innerShade(P2.shade(col, -0.6), { alpha: 0.35, blurPx: 8 }); };

// ---- 2. buildings ---------------------------------------------------------------------------------------------------
const LIFE = { chimneys: [], gears: [], flowers: [] };
function chimney(node, w, roofH, seed) {
  const cw = w * 0.12, chH = roofH * 0.7;
  const ch = makeCard(P2.shape.rect(cw, chH), { paper: H.paper, seed, folds: ['bottom'], pxPerUnit: 40, paint: (P) => {
    P.gradient('#a8583a', '#874530', 0.5); P.marks('brick', { color: '#4a2214', alpha: 0.5, size: 0.14 });
    P.layer((g) => g.fillRect(P.box.x0 - 1, P.box.y1 - P.box.h * 0.14, P.box.w + 2, P.box.h * 0.2), '#5a3020', { lip: 0.8 });
  } });
  ch.position.set(w * 0.26, -roofH * 0.2, 0); node.userData.ridge.add(ch);
  LIFE.chimneys.push({ object: ch, offset: [0, chH * 1.02, 0] });
}
function house(x, z, { w = 4.6, d = 3.6, wallH = 3.4, roofH = 2.5, roof = C.roofA, yaw = 0, seed = 1, front = {}, gable = {}, band = null, smoke = true, ridge = null, lamp = false } = {}) {
  const node = boxFold({ w, d, wallH, roofH, paper: H.paper, seed, print: H.cardOpts(x, z),
    paints: { front: paintWall({ wallH, ...front }), gable: paintWall({ windows: 1, door: false, wallH, ...gable }), roof: paintRoof(roof, { band }) } });
  if (smoke) chimney(node, w, roofH, seed + 50);
  if (ridge) ridge(node.userData.ridge);
  const h = H.popup(null, null, { node, height: wallH + roofH, x, z, yaw, solid: Math.max(w, d) * 0.5 });
  H.glowing(h.group);
  if (lamp) H.lamp(x + Math.sin(yaw) * (d / 2 + 1.4), 2.0, z + Math.cos(yaw) * (d / 2 + 1.4), 0.8, 9);
  mark(x, z, Math.max(w, d) * 0.72 + 0.6);
  return h;
}
// the clockmaker's tower: a hexagonal prism with a pointed roof
function tower(x, z, { r = 2.2, h = 6.4, roofH = 3.6, seed = 300 } = {}) {
  const fp = Array.from({ length: 6 }, (_, i) => { const a = Math.PI / 2 + Math.PI / 6 + i * Math.PI / 3; return [Math.cos(a) * r, -Math.sin(a) * r]; });
  const stoneWall = (win) => (P) => {
    const { box } = P;
    P.gradient(P2.shade(C.stone, 0.12), P2.shade(C.stone, -0.1), 0.5); P.felt(0.7);
    P.marks('brick', { color: P2.shade(C.stone, -0.45), alpha: 0.5, size: 0.09 });
    P.layer((g) => { g.fillRect(box.x0 - 1, box.y1 - 0.5, box.w + 2, 0.5); g.fillRect(box.x0 - 1, -1, box.w + 2, 0.6); }, P2.shade(C.stone, -0.18), { lip: 0.8 });
    if (win) { windowAt(P, (box.x0 + box.x1) / 2, h * 0.62, 0.7, 1.0, { shutter: C.plum, box: false, round: true }); windowAt(P, (box.x0 + box.x1) / 2, h * 0.3, 0.6, 0.8, { shutter: C.plum, box: false, round: true }); }
    P.innerShade(P2.shade(C.stone, -0.6), { alpha: 0.3, blurPx: 10 });
  };
  const node = prismFold(fp, { h, roof: 'pyramid', roofH, paper: H.paper, seed, print: H.cardOpts(x, z), paints: { wall: [stoneWall(true), stoneWall(false), stoneWall(true), stoneWall(false), stoneWall(true), stoneWall(false)], roof: paintRoof(C.roofPlum) } });
  const hd = H.popup(null, null, { node, height: h + roofH, x, z, solid: r * 1.1 });
  H.glowing(hd.group);
  mark(x, z, r + 1.2);
  return hd;
}
// a cube with printed faces (dice, parcels, crates): a prism on a square footprint with a flat lid
function cube(x, z, s, paint, { yaw = 0, seed = 400, top = paint } = {}) {
  const fp = [[-s / 2, 0], [s / 2, 0], [s / 2, -s], [-s / 2, -s]];
  const node = prismFold(fp, { h: s, roof: 'flat', paper: H.paper, seed, print: H.cardOpts(x, z), paints: { wall: paint, roof: top } });
  return H.popup(null, null, { node, height: s, x, z, yaw, solid: s * 0.6 });
}
const diceFace = (n) => (P) => {
  const { box } = P, s = Math.min(box.w, box.h), cx = (box.x0 + box.x1) / 2, cy = (box.y0 + box.y1) / 2;
  P.gradient('#f8eedb', '#e6d6bb', 0.5); P.felt(0.6);
  const pips = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[n];
  P.layer((g) => { for (const [u, v] of pips) { g.beginPath(); g.arc(cx + u * s * 0.27, cy + v * s * 0.27, s * 0.09, 0, 7); g.fill(); } }, n === 1 ? C.coral : C.plum, { lip: 0.5, depth: 0.6 });
  P.innerShade('#8a6a4a', { alpha: 0.3, blurPx: 8 });
};

// ---- 3. pieces: [outline, print] makers ----------------------------------------------------------------------------
// a storybook broadleaf: fat trunk, round lobed crown, leaves in two greens, blossoms or golden fruit
function treePiece(seed, { h = 8, blossom = C.blossom, fruit = null, crown = C.leaf } = {}) {
  const r = P2.rng(seed), w = h * (0.72 + r() * 0.12), cy = h * 0.6, rx = w / 2, ry = h * 0.38;
  const lobes = Array.from({ length: 7 }, (_, i) => { const a = Math.PI * (0.05 + 0.9 * i / 6); return [Math.cos(a) * rx * 0.72, cy + Math.sin(a) * ry * 0.55 - ry * 0.12, rx * (0.34 + r() * 0.08)]; });
  return P2.drawnPiece((g, ink) => {
    const q = P2.rng(seed + 1);
    g.fillStyle = ink(C.trunk); P2.fillLimb(g, 0, 0, 0.05, h * 0.25, 0, h * 0.5, w * 0.11, w * 0.06);
    g.fillStyle = ink(P2.shade(crown, -0.12)); D.ell(g, 0, cy, rx * 0.86, ry * 0.86);
    for (const [lx, ly, lr] of lobes) D.ell(g, lx, ly, lr, lr * 0.92);
    g.fillStyle = ink(crown); D.ell(g, -rx * 0.1, cy + ry * 0.12, rx * 0.62, ry * 0.6);
    g.fillStyle = ink(P2.shade(C.trunk, 0.1), 'print');
    for (let k = 0; k < 5; k++) { const a = Math.PI * (0.2 + 0.6 * k / 4); P2.fillLimb(g, 0, h * 0.42, Math.cos(a) * rx * 0.2, cy, Math.cos(a) * rx * 0.55, cy + Math.sin(a) * ry * 0.45, w * 0.035, w * 0.012); }
    for (let k = 0; k < 20; k++) {
      const a = q() * Math.PI * 2, rr = Math.sqrt(q()) * 0.82;
      g.fillStyle = ink(k % 3 === 0 ? P2.shade(crown, -0.22) : k % 2 ? C.leafB : '#9aa85e', 'print');
      P2.fillLeaf(g, Math.cos(a) * rx * rr, cy + Math.sin(a) * ry * rr, w / 7, a + 1.2, 0.42);
    }
    const dots = fruit || blossom;
    for (let k = 0; k < (fruit ? 9 : 14); k++) {
      const a = q() * Math.PI * 2, rr = 0.25 + Math.sqrt(q()) * 0.6, x = Math.cos(a) * rx * rr, y = cy + Math.sin(a) * ry * rr;
      g.fillStyle = ink(dots, 'print'); D.ell(g, x, y, w * (fruit ? 0.045 : 0.035), w * (fruit ? 0.045 : 0.035));
      if (!fruit) { g.fillStyle = ink('#fff4e4', 'print'); D.ell(g, x, y, w * 0.012, w * 0.012); }
    }
  }, { w: w * 1.15, h: h * 1.02, name: 'tree' });
}
// a tall cypress / poplar: stacked flame tiers
function cypressPiece(seed, h = 9) {
  const w = h * 0.3;
  return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(C.trunk); D.rect(g, -w * 0.08, 0, w * 0.16, h * 0.2, 0.04);
    const tones = [C.moss, P2.shade(C.moss, 0.12), P2.shade(C.leaf, -0.05), C.leaf];
    for (let k = 0; k < 4; k++) { const y0 = h * (0.1 + k * 0.2), hh = h * (0.9 - k * 0.2); g.fillStyle = ink(tones[k]); D.poly(g, [[-w / 2 * (1 - k * 0.14), y0], [w / 2 * (1 - k * 0.14), y0], [w * 0.05, y0 + hh], [-w * 0.05, y0 + hh]].map(([x, y], i) => i < 2 ? [x, y] : [x, Math.min(y, h)])); }
    g.fillStyle = ink(P2.shade(C.moss, 0.35), 'print');
    const q = P2.rng(seed); for (let k = 0; k < 16; k++) { const y = h * (0.15 + q() * 0.7), sp = (1 - y / h) * w * 0.4; P2.fillLeaf(g, (q() - 0.5) * sp, y, w * 0.18, 1.57 + (q() - 0.5), 0.35); }
  }, { w: w * 1.1, h, name: 'cypress' });
}
const BUSHES = [];
function bushNode(x, z, scale = 1) {
  if (BUSHES.length < 6) BUSHES.push(bushPrint());
  const v = BUSHES[Math.floor(rnd() * BUSHES.length)], o = H.cardOpts(x, z, scale), node = new THREE.Group();
  v.layers.forEach((L, i) => { const m = makeCard(L.pts, { ...o, materials: L.materials }); m.position.z = i * 0.4; node.add(m); });
  return H.popup(null, null, { node, height: v.h, x, z, scale, sway: 0.5, yaw: (rnd() - 0.5) * 0.4 });
}
function bushPrint() {
  const w = between(4.2, 5.6), col = pick([C.leaf, C.moss, '#7c8f52']), berry = pick([C.gold, C.coral, '#b89ad0', C.cream]);
  const back = P2.shape.mound(rnd, { w, h: w * 0.48, lobes: 6, depth: 0.2 }), front = P2.shape.mound(rnd, { w: w * 0.72, h: w * 0.32, lobes: 5, depth: 0.15 });
  const paintB = (c, dots) => (P) => {
    const { box, r } = P; P.gradient(P2.shade(c, 0.1), P2.shade(c, -0.12), 0.4); P.felt(0.7);
    P.layer((g) => { for (let k = 0; k < 10; k++) { g.fillStyle = k % 2 ? P2.shade(c, 0.18) : P2.shade(c, -0.15); P2.fillLeaf(g, box.x0 + r() * box.w, box.y0 + r() * box.h * 0.9, box.h * 0.32, r() * 6, 0.42); } }, c, { lip: 0.5 });
    if (dots) P.layer((g) => { g.fillStyle = berry; for (let k = 0; k < 9; k++) { const x = box.x0 + box.w * (0.12 + r() * 0.76), y = box.y0 + box.h * (0.3 + r() * 0.55); for (let q = 0; q < 3; q++) { g.beginPath(); g.arc(x + (q - 1) * box.h * 0.06, y + (q % 2) * box.h * 0.05, box.h * 0.05, 0, 7); g.fill(); } } }, berry, { lip: 0.6 });
    P.innerShade(P2.shade(c, -0.6), { alpha: 0.35, blurPx: 8 });
  };
  const layers = [[P2.roughen(back, rnd), paintB(P2.shade(col, -0.1), false)], [P2.roughen(front, rnd), paintB(P2.mix(col, '#e8dcae', 0.35), true)]];
  return { h: w * 0.48, layers: layers.map(([pts, paint]) => ({ pts, materials: H.printed(pts, paint) })) };
}
const toadstool = (s) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(C.cream); D.rect(g, -0.16 * s, 0, 0.32 * s, 0.7 * s, 0.1 * s);
  g.fillStyle = ink(C.coral); D.ell(g, 0, 0.72 * s, 0.6 * s, 0.38 * s); g.fillStyle = ink(P2.shade(C.coral, -0.2)); D.rect(g, -0.6 * s, 0.6 * s, 1.2 * s, 0.12 * s, 0.05 * s);
  g.fillStyle = ink(C.cream, 'print'); for (const [u, v, rr] of [[-0.3, 0.85, 0.09], [0.05, 0.98, 0.08], [0.32, 0.8, 0.1], [-0.05, 0.76, 0.06]]) D.ell(g, u * s, v * s, rr * s, rr * s);
}, { w: 1.3 * s, h: 1.15 * s, name: 'toadstool' });
const flowerPatch = (seed) => { const r = P2.rng(seed); const pts = P2.roughen(P2.shape.mound(r, { w: 4.4, h: 1.6, lobes: 9, depth: 0.28 }), r); return [pts, (P) => {
  const { box, r: q } = P; P.gradient('#7f9656', '#5f7a48', 0.4); P.felt(0.6);
  P.layer((g) => { for (let k = 0; k < 12; k++) { g.fillStyle = k % 2 ? '#93a764' : '#56703f'; P2.fillLeaf(g, box.x0 + q() * box.w, box.y0 + q() * box.h * 0.6, box.h * 0.5, 1.2 + (q() - 0.5) * 1.2, 0.3); } }, '#6f8a4a', { lip: 0.4 });
  const col = pick(['#b89ad0', C.cream, C.gold, '#e7a7a0']);
  P.layer((g) => { g.fillStyle = col; for (let k = 0; k < 11; k++) { const x = box.x0 + box.w * (0.08 + q() * 0.84), y = box.y0 + box.h * (0.35 + q() * 0.5); for (let p = 0; p < 5; p++) { const t = p / 5 * 6.283; g.beginPath(); g.arc(x + Math.cos(t) * 0.14, y + Math.sin(t) * 0.14, 0.1, 0, 7); g.fill(); } } }, col, { lip: 0.6 });
  P.draw((g) => { g.fillStyle = C.gold; for (let k = 0; k < 8; k++) { g.beginPath(); g.arc(box.x0 + box.w * (0.1 + q() * 0.8), box.y0 + box.h * (0.4 + q() * 0.4), 0.06, 0, 7); g.fill(); } });
}]; };
const tuftPiece = (seed) => { const r = P2.rng(seed); return [P2.shape.mound(r, { w: 2.8, h: 2.0, lobes: 7, depth: 0.45 }), plain(pick(['#86965a', '#728a4e', '#9aa264']), 'tick')]; };
const rockPiece = (seed) => { const r = P2.rng(seed), w = 2.6 + r() * 1.4; return [P2.roughen(P2.shape.mound(r, { w, h: w * 0.55, lobes: 4, depth: 0.1 }), r), (P) => {
  const { box } = P, col = P2.mix(C.stone, '#a79ab0', 0.4);
  P.gradient(P2.shade(col, 0.14), P2.shade(col, -0.1), 0.5); P.felt(0.6);
  P.layer((g) => { g.beginPath(); g.moveTo(box.x0 + box.w * 0.55, box.y0); g.lineTo(box.x1, box.y0); g.lineTo(box.x1, box.y1); g.lineTo(box.x0 + box.w * 0.7, box.y1); g.closePath(); g.fill(); }, P2.shade(col, -0.2), { lip: 0.5 });
  P.layer((g) => { g.beginPath(); g.ellipse(box.x0 + box.w * 0.4, box.y1, box.w * 0.3, box.h * 0.22, 0, 0, 7); g.fill(); }, '#7d9150', { lip: 0.6 });
  P.marks('dot', { color: P2.shade(col, -0.35), alpha: 0.4, size: 0.04, density: 0.4 });
}]; };
const lantern = () => [P2.fromDrawing((g) => { D.rect(g, -0.08, 0, 0.16, 2.6); D.rect(g, -0.26, 2.45, 0.52, 0.6, 0.08); D.poly(g, [[-0.34, 3.0], [0, 3.32], [0.34, 3.0]]); D.rect(g, -0.28, 0, 0.56, 0.16, 0.04); D.ell(g, 0, 3.36, 0.07, 0.07); }, { w: 0.8, h: 3.5, name: 'lantern' }),
  (P) => { const { box, g } = P; P.fill('#3e2c3e'); P.marks('dot', { color: '#6a5070', alpha: 0.4, size: 0.04 });
    P.draw(() => { const gr = g.createRadialGradient(0, 2.75, 0.02, 0, 2.75, 0.3); gr.addColorStop(0, '#fff3c0'); gr.addColorStop(1, C.window); g.fillStyle = gr; g.fillRect(-0.19, 2.52, 0.38, 0.46); g.fillStyle = '#3e2c3e'; g.fillRect(-0.03, 2.52, 0.06, 0.46); });
    P.glow((gc) => { gc.fillRect(-0.19, 2.52, 0.16, 0.46); gc.fillRect(0.03, 2.52, 0.16, 0.46); }); P.innerShade('#140a14', { alpha: 0.3, blurPx: 4 }); }];
const fencePiece = (w = 5) => [P2.fromDrawing((g) => { const n = Math.round(w / 0.7); for (let i = 0; i <= n; i++) { const x = -w / 2 + i * w / n; D.poly(g, [[x - 0.14, 0], [x + 0.14, 0], [x + 0.14, 1.4], [x, 1.62], [x - 0.14, 1.4]]); } D.rect(g, -w / 2, 0.45, w, 0.18); D.rect(g, -w / 2, 1.0, w, 0.18); }, { w: w + 0.4, h: 1.7, name: 'fence' }), plain('#c9a27a', 'hatch')];
const barrel = () => [P2.fromDrawing((g) => { D.ell(g, 0, 0.8, 0.62, 0.82); D.rect(g, -0.5, 0, 1.0, 1.6, 0.1); }, { w: 1.4, h: 1.7, name: 'barrel' }), (P) => {
  const { box } = P; P.gradient('#a8683a', '#7c4a2a', 0.2); P.felt(0.5); P.marks('hatch', { color: '#4a2a14', alpha: 0.35, size: 0.08, angle: 1.57 });
  P.layer((g) => { for (const y of [0.25, 1.3]) g.fillRect(box.x0 - 1, y, box.w + 2, 0.12); }, '#55565a', { lip: 0.7 }); P.innerShade('#3a1e0e', { alpha: 0.4, blurPx: 8 }); }];
const crate = () => [P2.shape.rect(1.5, 1.3), (P) => { const { box } = P; P.gradient('#c49460', '#9c6c40', 0.4); P.felt(0.5); P.marks('hatch', { color: '#5a3a1c', alpha: 0.3, size: 0.06 });
  P.layer((g) => { g.fillRect(box.x0, box.y0, box.w, 0.16); g.fillRect(box.x0, box.y1 - 0.16, box.w, 0.16); g.save(); g.translate(0, 0.65); g.rotate(0.7); g.fillRect(-1, -0.08, 2, 0.16); g.restore(); }, '#8a5a32', { lip: 0.7 });
  P.innerShade('#3a1e0e', { alpha: 0.35, blurPx: 6 }); }];
const signpost = () => [P2.fromDrawing((g) => { D.rect(g, -0.1, 0, 0.2, 3.0); D.poly(g, [[-1.2, 2.2], [0.9, 2.2], [1.3, 2.5], [0.9, 2.8], [-1.2, 2.8]]); D.poly(g, [[1.1, 1.5], [-0.8, 1.5], [-1.2, 1.8], [-0.8, 2.1], [1.1, 2.1]]); }, { w: 2.8, h: 3.1, name: 'signpost' }),
  (P) => { P.gradient('#b9844f', '#8a5a32', 0.4); P.felt(0.5); P.marks('hatch', { color: '#5a3a1c', alpha: 0.3, size: 0.06 });
    P.layer((g) => { g.fillStyle = C.plum; g.fillRect(-0.9, 2.32, 0.5, 0.36); g.fillStyle = C.teal; g.fillRect(0.3, 1.62, 0.5, 0.36); }, C.plum, { lip: 0.6 });
    P.draw((g) => { g.fillStyle = C.gold; for (const [x, y] of [[-0.65, 2.5], [0.55, 1.8]]) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 0.07 : 0.16; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); } }); }];
const bench = () => [P2.fromDrawing((g) => { D.rect(g, -1.2, 0.7, 2.4, 0.2, 0.04); D.rect(g, -1.2, 1.15, 2.4, 0.5, 0.06); D.rect(g, -1.05, 0, 0.18, 1.6); D.rect(g, 0.87, 0, 0.18, 1.6); }, { w: 2.6, h: 1.7, name: 'bench' }), plain('#a4683e', 'hatch')];

// ---- 4. the artisans: people cards (one drawnPiece each), each with the tool of the trade --------------------------
function person({ coat, trim = C.cream, hat = null, hatCol = C.plum, skin = '#f1d6b4', hair = '#7a4426', legs = '#4a3a4a', prop = null, apron = null, s = 1.25 }) {
  return P2.drawnPiece((g, ink) => {
    g.save(); g.scale(s, s);
    if (prop?.back) prop.back(g, ink);
    g.fillStyle = ink(legs); D.rect(g, -0.28, 0.12, 0.22, 0.75, 0.06); D.rect(g, 0.06, 0.12, 0.22, 0.75, 0.06);
    g.fillStyle = ink('#3a2418'); D.rect(g, -0.34, 0, 0.32, 0.18, 0.07); D.rect(g, 0.02, 0, 0.32, 0.18, 0.07);
    g.fillStyle = ink(coat); D.poly(g, [[-0.5, 0.75], [0.5, 0.75], [0.36, 1.75], [-0.36, 1.75]]); D.rect(g, -0.38, 1.55, 0.76, 0.3, 0.12);
    if (apron) { g.fillStyle = ink(apron); D.rect(g, -0.28, 0.8, 0.56, 0.78, 0.06); g.fillStyle = ink(P2.shade(apron, -0.25), 'print'); D.rect(g, -0.16, 1.05, 0.32, 0.18, 0.03); }
    g.fillStyle = ink(trim, 'print'); D.rect(g, -0.5, 0.75, 1.0, 0.07); D.poly(g, [[-0.16, 1.85], [0.16, 1.85], [0, 1.62]]);
    g.fillStyle = ink(coat); D.rect(g, -0.62, 1.0, 0.2, 0.78, 0.09); D.rect(g, 0.42, 1.0, 0.2, 0.78, 0.09);
    g.fillStyle = ink(skin); D.ell(g, -0.52, 1.0, 0.1, 0.1); D.ell(g, 0.52, 1.0, 0.1, 0.1);
    g.fillStyle = ink(skin); D.ell(g, 0, 2.2, 0.4, 0.42);
    g.fillStyle = ink(hair); D.ell(g, 0, 2.45, 0.42, 0.24); D.rect(g, -0.42, 2.1, 0.12, 0.38, 0.05); D.rect(g, 0.3, 2.1, 0.12, 0.38, 0.05);
    g.fillStyle = ink('#2a1608', 'print'); D.ell(g, -0.14, 2.18, 0.045, 0.06); D.ell(g, 0.14, 2.18, 0.045, 0.06);
    g.fillStyle = ink('#e39a86', 'print'); D.ell(g, -0.24, 2.04, 0.07, 0.05); D.ell(g, 0.24, 2.04, 0.07, 0.05);
    g.fillStyle = ink('#8a3a22', 'print'); D.rect(g, -0.07, 1.98, 0.14, 0.035, 0.015);
    if (hat) { g.fillStyle = ink(hatCol); hat(g, ink); }
    if (prop?.front) prop.front(g, ink);
    g.restore();
  }, { w: 2.6 * s, h: 3.2 * s, name: 'artisan' });
}
const HATS = {
  beret: (g) => { D.ell(g, 0.06, 2.62, 0.46, 0.16, -0.12); D.ell(g, 0.28, 2.76, 0.05, 0.08); },
  cap: (g, ink) => { D.rect(g, -0.4, 2.52, 0.8, 0.24, 0.12); D.rect(g, -0.1, 2.5, 0.62, 0.08, 0.03); },
  pointy: (g) => { D.poly(g, [[-0.48, 2.5], [0.48, 2.5], [0.12, 3.15], [0.02, 3.18]]); },
  goggles: (g, ink) => { D.rect(g, -0.4, 2.36, 0.8, 0.12); g.fillStyle = ink('#9ac0c0'); D.ell(g, -0.16, 2.42, 0.13, 0.11); D.ell(g, 0.16, 2.42, 0.13, 0.11); },
  bow: (g) => { D.ell(g, 0.3, 2.62, 0.13, 0.09, 0.4); D.ell(g, 0.5, 2.7, 0.13, 0.09, -0.4); },
};
const PROPS = {
  brush: { front: (g, ink) => { g.fillStyle = ink('#a8683a'); D.rect(g, 0.48, 0.95, 0.07, 0.8); g.fillStyle = ink(C.coral); D.ell(g, 0.515, 1.8, 0.08, 0.11); g.fillStyle = ink('#e7c79a'); D.ell(g, -0.78, 1.05, 0.34, 0.24, 0.3); g.fillStyle = ink(C.teal, 'print'); D.ell(g, -0.9, 1.1, 0.06, 0.05); g.fillStyle = ink(C.gold, 'print'); D.ell(g, -0.74, 1.18, 0.06, 0.05); g.fillStyle = ink(C.coral, 'print'); D.ell(g, -0.6, 1.08, 0.06, 0.05); } },
  wrench: { front: (g, ink) => { g.fillStyle = ink('#9aa0a6'); D.rect(g, 0.47, 0.95, 0.09, 0.85, 0.03); D.ell(g, 0.515, 1.82, 0.16, 0.13); g.fillStyle = ink(C.gold); D.ell(g, -0.62, 0.95, 0.24, 0.24); g.fillStyle = ink('#c48a2a', 'print'); D.ell(g, -0.62, 0.95, 0.09, 0.09); } },
  lute: { front: (g, ink) => { g.fillStyle = ink('#b0703a'); D.ell(g, -0.1, 1.15, 0.36, 0.3, 0.5); D.rect(g, 0.05, 1.2, 0.1, 0.75, 0.03); g.fillStyle = ink('#5a3020', 'print'); D.ell(g, -0.1, 1.15, 0.09, 0.09); g.fillStyle = ink(C.plum); D.rect(g, 0.0, 1.9, 0.2, 0.14, 0.04); } },
  hammer: { front: (g, ink) => { g.fillStyle = ink('#a8683a'); D.rect(g, 0.48, 0.9, 0.08, 0.8); g.fillStyle = ink('#7c7f86'); D.rect(g, 0.34, 1.68, 0.36, 0.16, 0.03); g.fillStyle = ink(C.coral); D.rect(g, -0.85, 0.8, 0.3, 0.3, 0.04); g.fillStyle = ink(C.gold); D.ell(g, -0.7, 1.22, 0.13, 0.13); } },
  letter: { front: (g, ink) => { g.fillStyle = ink(C.cream); D.rect(g, 0.38, 0.92, 0.5, 0.34, 0.03); g.fillStyle = ink(C.coral, 'print'); D.ell(g, 0.63, 1.06, 0.06, 0.06); g.fillStyle = ink('#8a5a34'); D.rect(g, -0.7, 0.75, 0.24, 0.7, 0.06); D.rect(g, -0.76, 0.75, 0.36, 0.4, 0.06); } },
  gamepad: { front: (g, ink) => { g.fillStyle = ink(C.plum); D.rect(g, -0.42, 1.0, 0.84, 0.3, 0.15); D.ell(g, -0.38, 1.08, 0.18, 0.15); D.ell(g, 0.38, 1.08, 0.18, 0.15); g.fillStyle = ink(C.gold, 'print'); D.rect(g, -0.32, 1.12, 0.16, 0.05); D.rect(g, -0.265, 1.065, 0.05, 0.16); g.fillStyle = ink(C.coral, 'print'); D.ell(g, 0.26, 1.16, 0.045, 0.045); D.ell(g, 0.36, 1.1, 0.045, 0.045); } },
};

// ---- 5. landmark details ---------------------------------------------------------------------------------------------
// a crescent: the part of circle 1 outside circle 2, as one outline
function crescent(x1, y1, r1, x2, y2, r2, n = 64) {
  const ang0 = Math.atan2(y2 - y1, x2 - x1), outer = [], inner = [];
  for (let i = 0; i <= n; i++) { const a = ang0 + i / n * Math.PI * 2, x = x1 + Math.cos(a) * r1, y = y1 + Math.sin(a) * r1; if (Math.hypot(x - x2, y - y2) > r2) outer.push([x, y]); }
  for (let i = 0; i <= n; i++) { const a = ang0 + Math.PI + i / n * Math.PI * 2, x = x2 + Math.cos(a) * r2, y = y2 + Math.sin(a) * r2; if (Math.hypot(x - x1, y - y1) < r1) inner.push([x, y]); }
  const end = outer[outer.length - 1], d0 = Math.hypot(inner[0][0] - end[0], inner[0][1] - end[1]), d1 = Math.hypot(inner[inner.length - 1][0] - end[0], inner[inner.length - 1][1] - end[1]);
  return outer.concat(d0 < d1 ? inner : inner.reverse());
}
const star = (cx, cy, r1, r0 = r1 * 0.45) => Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r0 : r1; return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]; });
// the studio's emblem: a pillow-orange cushion card, the crescent moon and stars as a stepped relief on top of it
function moonEmblem(s = 1) {
  const pillow = P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(C.roofA);
    D.rect(g, -1.5 * s, 0, 3.0 * s, 1.9 * s, 0.6 * s);
    for (const [x, y] of [[-1.45, 0.24], [1.45, 0.24], [-1.45, 1.82], [1.45, 1.82]]) D.ell(g, x * s, y * s, 0.28 * s, 0.22 * s);
    g.fillStyle = ink(C.roofC, 'print'); D.rect(g, -1.5 * s, 0.36 * s, 3.0 * s, 0.16 * s); D.rect(g, -1.5 * s, 1.42 * s, 3.0 * s, 0.16 * s);
    g.fillStyle = ink(C.gold);
    D.poly(g, crescent(-0.15 * s, 0.95 * s, 0.68 * s, 0.15 * s, 1.15 * s, 0.56 * s));
    for (const [x, y, r] of [[0.75, 1.4, 0.24], [1.1, 0.95, 0.16], [0.6, 0.62, 0.14]]) D.poly(g, star(x * s, y * s, r * s));
    g.fillStyle = ink('#d99a2a', 'print'); D.ell(g, -0.45 * s, 0.7 * s, 0.09 * s, 0.07 * s); D.ell(g, -0.6 * s, 1.05 * s, 0.06 * s, 0.05 * s);
  }, { w: 4.0 * s, h: 2.2 * s, name: 'moon emblem' });
  return pillow;
}
function gearOutline(r, teeth = 10, hole = 0.28) {
  const pts = [];
  for (let i = 0; i < teeth * 4; i++) { const a = i / (teeth * 4) * Math.PI * 2, k = i % 4, rr = k === 0 || k === 1 ? r : r * 0.8; pts.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
  return { pts, hole: Array.from({ length: 16 }, (_, i) => { const a = -i / 16 * Math.PI * 2; return [Math.cos(a) * r * hole, Math.sin(a) * r * hole]; }) };
}
// a turning gear on a brass pin, mounted on a post card: the post stands on its hinge, the gear rides it
function gearPost(x, z, { r = 1.3, h = 2.6, teeth = 10, col = C.gold, speed = 0.25, yaw = 0, extra = null } = {}) {
  const group = new THREE.Group();
  const post = makeCard(P2.shape.rect(0.3, h), { paper: H.paper, seed: 800 + LIFE.gears.length, pxPerUnit: 40, paint: plain('#7a4a2e', 'hatch') });
  group.add(post);
  const mk = (rr, n, c, px, py, pz, sp) => {
    const { pts, hole } = gearOutline(rr, n);
    const m = makeCard(pts, { paper: H.paper, seed: 820 + LIFE.gears.length, pxPerUnit: 40, folds: [], holes: [hole], back: 'mirror', contact: null, paint: (P) => {
      P.gradient(P2.shade(c, 0.12), P2.shade(c, -0.12), 0.6); P.felt(0.6);
      P.layer((g) => { g.beginPath(); g.arc(0, 0, rr * 0.62, 0, 7); g.arc(0, 0, rr * 0.4, 0, 7, true); g.fill('evenodd'); }, P2.shade(c, -0.15), { lip: 0.7 });
      P.marks('rivet', { color: P2.shade(c, -0.5), alpha: 0.5, size: 0.05 });
    } });
    m.position.set(px, py, pz); group.add(m); LIFE.gears.push([m, sp]);
  };
  mk(r, teeth, col, 0, h, 0.12, speed);
  if (extra) mk(extra.r, extra.teeth, extra.col, extra.x, h + extra.y, 0.2, -speed * r / extra.r);
  const hd = H.popup(null, null, { node: group, height: h + r, x, z, yaw, solid: 0.4 });
  return hd;
}
const easel = () => [P2.fromDrawing((g) => { D.poly(g, [[-0.8, 0], [-0.6, 0], [0.05, 2.9], [-0.05, 2.9]]); D.poly(g, [[0.8, 0], [0.6, 0], [-0.05, 2.9], [0.05, 2.9]]); D.rect(g, -0.95, 1.1, 1.9, 1.5, 0.04); D.rect(g, -0.9, 1.0, 1.8, 0.12); }, { w: 2.0, h: 3.0, name: 'easel' }),
  (P) => { P.fill('#9a6a40'); P.marks('hatch', { color: '#5a3a1c', alpha: 0.3, size: 0.05 });
    P.layer((g) => g.fillRect(-0.85, 1.18, 1.7, 1.34), C.cream, { lip: 0.8 });
    P.layer((g) => { g.fillStyle = '#9fb7c9'; g.fillRect(-0.85, 1.9, 1.7, 0.62); g.fillStyle = '#7f9656'; g.beginPath(); g.moveTo(-0.85, 1.18); g.lineTo(-0.85, 1.8); g.quadraticCurveTo(-0.2, 2.25, 0.3, 1.85); g.quadraticCurveTo(0.6, 1.65, 0.85, 1.9); g.lineTo(0.85, 1.18); g.closePath(); g.fill(); }, '#7f9656', { lip: 0.6 });
    P.layer((g) => { g.fillStyle = C.gold; g.beginPath(); g.arc(0.45, 2.25, 0.16, 0, 7); g.fill(); g.fillStyle = C.roofA; g.beginPath(); g.moveTo(-0.45, 1.5); g.lineTo(-0.1, 1.5); g.lineTo(-0.27, 1.75); g.closePath(); g.fill(); }, C.gold, { lip: 0.5 }); }];
const paletteSign = () => [P2.fromDrawing((g) => { D.rect(g, -0.1, 0, 0.2, 2.6); D.ell(g, 0, 2.9, 1.0, 0.7, 0.15); }, { w: 2.2, h: 3.7, name: 'palette sign' }),
  (P) => { P.gradient('#e9cc9c', '#c9a274', 0.4); P.felt(0.5); P.layer((g) => g.fillRect(-0.1, 0, 0.2, 2.3), '#7a4a2e', { lip: 0.5 });
    P.layer((g) => { const cols = [C.coral, C.gold, C.teal, C.plum, '#7f9656']; cols.forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(-0.55 + i * 0.26, 2.95 + Math.sin(i * 1.3) * 0.22, 0.13, 0, 7); g.fill(); }); }, C.coral, { lip: 0.6 }); P.innerShade('#5a3a1c', { alpha: 0.3, blurPx: 6 }); }];
const noteSign = () => [P2.fromDrawing((g) => { D.rect(g, -0.1, 0, 0.2, 2.2); D.ell(g, -0.25, 2.3, 0.42, 0.32, -0.4); D.rect(g, 0.04, 2.3, 0.16, 1.4); D.poly(g, [[0.04, 3.7], [0.75, 3.3], [0.75, 2.95], [0.2, 3.25]]); }, { w: 1.8, h: 3.8, name: 'note sign' }),
  (P) => { P.gradient(P2.shade(C.plum, 0.15), P2.shade(C.plum, -0.12), 0.4); P.felt(0.6); P.layer((g) => g.fillRect(-0.1, 0, 0.2, 1.95), '#7a4a2e', { lip: 0.5 }); P.layer((g) => { g.beginPath(); g.ellipse(-0.25, 2.3, 0.2, 0.14, -0.4, 0, 7); g.fill(); }, C.gold, { lip: 0.6 }); }];
const meeple = (col) => [P2.fromDrawing((g) => { D.ell(g, 0, 1.25, 0.28, 0.28); D.poly(g, [[-0.5, 0], [0.5, 0], [0.25, 0.75], [0.62, 0.95], [0.55, 1.08], [0, 1.0], [-0.55, 1.08], [-0.62, 0.95], [-0.25, 0.75]]); }, { w: 1.4, h: 1.6, name: 'meeple' }), plain(col, 'hatch')];
const playingCard = (suit) => [P2.shape.roundedRect(1.5, 2.1, 0.18), (P) => {
  const { box } = P; P.gradient('#f8efdd', '#e8d8bc', 0.5); P.felt(0.5);
  P.layer((g) => g.fillRect(box.x0 + 0.12, box.y0 + 0.12, box.w - 0.24, box.h - 0.24), P2.shade(C.cream, -0.04), { lip: 0.5 });
  const cx = (box.x0 + box.x1) / 2, cy = (box.y0 + box.y1) / 2, col = suit === 'heart' || suit === 'diamond' ? C.coral : C.plum;
  P.layer((g) => { g.beginPath();
    if (suit === 'heart') { g.moveTo(cx, cy - 0.38); g.bezierCurveTo(cx - 0.6, cy + 0.05, cx - 0.25, cy + 0.5, cx, cy + 0.2); g.bezierCurveTo(cx + 0.25, cy + 0.5, cx + 0.6, cy + 0.05, cx, cy - 0.38); }
    else if (suit === 'diamond') { g.moveTo(cx, cy - 0.45); g.lineTo(cx + 0.32, cy); g.lineTo(cx, cy + 0.45); g.lineTo(cx - 0.32, cy); }
    else { for (const [u, v] of [[0, 0.18], [-0.2, -0.08], [0.2, -0.08]]) { g.moveTo(cx + u + 0.17, cy + v); g.arc(cx + u, cy + v, 0.17, 0, 7); } g.moveTo(cx - 0.06, cy - 0.1); g.lineTo(cx + 0.06, cy - 0.1); g.lineTo(cx + 0.14, cy - 0.42); g.lineTo(cx - 0.14, cy - 0.42); }
    g.fill(); }, col, { lip: 0.6 });
}];
const tent = () => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(C.cream); D.poly(g, [[-2.2, 0], [2.2, 0], [1.8, 1.9], [0, 3.4], [-1.8, 1.9]]);
  g.fillStyle = ink(C.plum); for (let k = -2; k <= 1; k++) D.poly(g, [[k * 1.1 + 0.55, 0], [k * 1.1 + 1.1, 0], [0.12 * k + 0.12, 3.3], [0.12 * k + 0.02, 3.3]].map(([x, y]) => [Math.max(-2.2, Math.min(2.2, x)), y]));
  g.fillStyle = ink(C.roofA); D.poly(g, [[-2.3, 1.75], [2.3, 1.75], [2.1, 2.1], [-2.1, 2.1]]);
  g.fillStyle = ink('#3a2a3a'); D.poly(g, [[-0.6, 0], [0.6, 0], [0, 1.4]]);
  g.fillStyle = ink('#7a4a2e'); D.rect(g, -0.05, 3.2, 0.1, 0.8); g.fillStyle = ink(C.gold); D.poly(g, [[0.05, 3.95], [0.75, 3.75], [0.05, 3.55]]);
  g.fillStyle = ink(C.gold, 'print'); for (let k = -4; k <= 4; k++) D.ell(g, k * 0.48, 1.92, 0.08, 0.08);
}, { w: 4.8, h: 4.1, name: 'arcade tent' });
const mailbox = () => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink('#7a4a2e'); D.rect(g, -0.12, 0, 0.24, 1.6);
  g.fillStyle = ink(C.coral); D.rect(g, -0.55, 1.4, 1.1, 0.9, 0.08); D.ell(g, 0, 2.3, 0.55, 0.36);
  g.fillStyle = ink('#3a1a14', 'print'); D.rect(g, -0.32, 2.05, 0.64, 0.08, 0.03);
  g.fillStyle = ink(C.gold); D.rect(g, 0.5, 1.9, 0.1, 0.7); D.poly(g, [[0.58, 2.6], [1.05, 2.48], [0.58, 2.32]]);
  g.fillStyle = ink(C.cream, 'print'); D.rect(g, -0.3, 1.55, 0.6, 0.35, 0.03); g.fillStyle = ink(C.coral, 'print'); D.poly(g, [[-0.3, 1.9], [0, 1.68], [0.3, 1.9]]);
}, { w: 2.3, h: 2.8, name: 'mailbox' });
const drumPiece = () => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(C.coral); D.rect(g, -0.75, 0, 1.5, 1.2, 0.08);
  g.fillStyle = ink(C.cream); D.ell(g, 0, 1.2, 0.75, 0.22);
  g.fillStyle = ink(C.gold, 'print'); for (let k = 0; k < 6; k++) { const x = -0.65 + k * 0.26; D.poly(g, [[x, 0.12], [x + 0.06, 0.12], [x + 0.19, 1.05], [x + 0.13, 1.05]]); }
  g.fillStyle = ink('#7a4a2e'); D.rect(g, 0.3, 1.25, 0.06, 0.6, 0.02); D.ell(g, 0.33, 1.85, 0.08, 0.08);
}, { w: 1.7, h: 2.0, name: 'drum' });

// ---- 5b. the page's content, printed on paper in the village -------------------------------------------------------
// The words come from the page's own HTML (so the English and Korean pages print their own text); the HTML stays in
// the page for screen readers, keyboards and browsers without WebGL.
const $ = (s, el = document) => el.querySelector(s);
const clean = (t) => (t || '').replace(/\s+/g, ' ').trim();
const TXT = {
  logoAlt: $('.hero-logo')?.alt || 'Dreamillow',
  tagline: clean($('.tagline')?.textContent),
  about: { title: clean($('#about h2')?.textContent), paras: [...document.querySelectorAll('#about p:not(.store-links)')].map((p) => clean(p.textContent)),
    links: [...document.querySelectorAll('#about .store-links a')].map((a) => ({ label: clean(a.textContent), href: a.href, icon: a.querySelector('path')?.getAttribute('d') })) },
  contact: { title: clean($('#contact h2')?.textContent), paras: [...document.querySelectorAll('#contact p')].filter((p) => !p.querySelector('a')).map((p) => clean(p.textContent)),
    links: [...document.querySelectorAll('#contact a.pill-button')].map((a) => ({ label: clean(a.textContent), href: a.href, icon: null })) },
  games: [...document.querySelectorAll('#games .game-card')].map((c) => ({ slug: c.dataset.slug, title: clean(c.querySelector('h3')?.textContent), tagline: clean(c.querySelector('.game-tagline')?.textContent),
    genre: clean(c.querySelector('.game-genre')?.textContent), art: c.dataset.art,
    links: [...c.querySelectorAll('.store-badge')].map((a) => ({ label: a.dataset.store === 'play' ? 'Google Play' : 'App Store', href: a.href, icon: a.querySelector('path')?.getAttribute('d') })) })),
  legal: [...document.querySelectorAll('.footer nav a')].map((a) => ({ label: clean(a.textContent), href: a.href })),
  copy: clean($('.footer p')?.textContent),
};
const FONT = 'Quicksand, "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", system-ui, sans-serif';
await Promise.all(['500', '700'].map((w) => document.fonts?.load(`${w} 32px Quicksand`))).catch(() => {});
const LOGO = new Image(); LOGO.src = '/assets/dreamillow.png';
// each game's banner (assets/games/*.svg), printed on its shop sign
const ART = Object.fromEntries(TXT.games.map((g) => { const im = new Image(); im.src = g.art; return [g.slug, im]; }));
await Promise.all([LOGO, ...Object.values(ART)].map((im) => im.decode().catch(() => {})));
const NARROW = innerWidth / innerHeight < 0.85;   // a phone held upright: the boards are printed tall and narrow

// text layout in shape units: wrap each block to the width, then draw it into a print at its own resolution
const measure = document.createElement('canvas').getContext('2d');
function wrap(ctx, text, maxW) {
  const out = []; let line = '';
  for (const word of text.split(' ')) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width <= maxW || !line) line = test; else { out.push(line); line = word; }
    while (ctx.measureText(line).width > maxW && line.length > 1) {        // a word longer than the line: break it
      let k = line.length - 1; while (k > 1 && ctx.measureText(line.slice(0, k)).width > maxW) k--;
      out.push(line.slice(0, k)); line = line.slice(k);
    }
  }
  if (line) out.push(line);
  return out;
}
function layoutText(items, w) {
  const S = 100; let h = 0;
  const blocks = items.map((it) => { measure.font = `${it.weight} ${it.size * S}px ${FONT}`; const lines = wrap(measure, it.text, w * S); const b = { ...it, lines }; h += lines.length * it.size * 1.5 + (it.gap ?? 0); return b; });
  return { blocks, h, w };
}
const textWidth = (text, size, weight = 700) => { measure.font = `${weight} ${size * 100}px ${FONT}`; return measure.measureText(text).width / 100; };
// the print's transform maps shape units (y up) to its pixels: read it, then draw text and images in pixels
const pixels = (g) => { const m = g.getTransform(); return { ppu: Math.abs(m.a), X: (u) => m.a * u + m.e, Y: (v) => m.d * v + m.f }; };
function drawText(P, L, x0, ytop, align = 'left') {
  P.draw((g) => {
    const { ppu, X, Y } = pixels(g); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.textBaseline = 'alphabetic'; g.textAlign = align;
    let y = ytop;
    for (const blk of L.blocks) {
      g.font = `${blk.weight} ${blk.size * ppu}px ${FONT}`; g.fillStyle = blk.color;
      for (const line of blk.lines) { g.fillText(line, X(x0), Y(y - blk.size * 1.12)); y -= blk.size * 1.5; }
      y -= blk.gap ?? 0;
    }
    g.restore();
  });
}
const PIN = (P, pts, col = C.coral) => P.layer((g) => { for (const [x, y] of pts) { g.beginPath(); g.arc(x, y, 0.13, 0, 7); g.fill(); } }, col, { lip: 0.9, shadow: 1 });
const woodPrint = (P) => { P.gradient('#b07443', '#83502e', 0.4); P.felt(0.5); P.marks('hatch', { color: '#4a2a14', alpha: 0.3, size: 0.04, angle: 1.57 }); };

// a pill button card: an icon (the page's own SVG path) and the label
function buttonCard(link, size) {
  const ic = link.icon ? size * 1.15 : 0, padX = size * 1.1, bh = size * 2.5, bw = padX * 2 + ic + (ic ? size * 0.5 : 0) + textWidth(link.label.toUpperCase(), size);
  const pts = P2.shape.roundedRect(bw, bh, bh * 0.5, 8);
  const paint = (P) => {
    P.gradient('#e47a3c', '#c95a26', 0.5); P.felt(0.4);
    P.layer((g) => g.fillRect(-bw / 2, 0, bw, bh * 0.16), '#a8461c', { lip: 0.4 });
    P.draw((g) => {
      const { ppu, X, Y } = pixels(g), x0 = -bw / 2 + padX; g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
      if (ic) { g.save(); g.translate(X(x0), Y(bh / 2 + ic / 2)); g.scale(ic * ppu / 24, ic * ppu / 24); g.fillStyle = '#fff6e6'; g.fill(new Path2D(link.icon)); g.restore(); }
      g.font = `700 ${size * ppu}px ${FONT}`; g.fillStyle = '#fff6e6'; g.textBaseline = 'middle'; g.textAlign = 'left';
      if ('letterSpacing' in g) g.letterSpacing = `${size * ppu * 0.08}px`;
      g.fillText(link.label.toUpperCase(), X(x0 + ic + (ic ? size * 0.5 : 0)), Y(bh * 0.54));
      g.restore();
    });
  };
  const m = makeCard(pts, { paper: H.paper, seed: 900 + Math.round(bw * 10), pxPerUnit: 140, paint, folds: [], contact: null });
  return { mesh: m, w: bw, h: bh };
}

// a notice board on two legs under a little shingled roof: the title, the paragraphs, buttons pinned at the foot
function noticeBoard({ title, paras, links, w, size, roof = C.roofPlum, seed, art = null, ppu = NARROW ? 170 : 125, titleScale = 1.75 }) {
  const pad = 0.42 + size * 1.4, legH = 1.1, artH = art ? (w - pad * 2) * 9 / 16 + size * 0.8 : 0, items = [{ text: title, size: size * titleScale, weight: 700, color: '#c4532c', gap: size * 0.45 }, ...paras.map((t) => ({ text: t, size, weight: 500, color: '#3a2216', gap: size * 0.5 }))];
  const L = layoutText(items, w - pad * 2);
  const btns = links.map((l) => buttonCard(l, size * 0.92)), gapB = size * 0.8;
  const rowW = btns.reduce((s, b) => s + b.w, 0) + gapB * Math.max(0, btns.length - 1), oneRow = rowW <= w - pad * 2;
  const btnArea = !btns.length ? 0 : oneRow ? btns[0].h + size * 0.9 : btns.reduce((s, b) => s + b.h + size * 0.6, size * 0.3);
  const bh = pad + artH + L.h + btnArea + pad * 0.6, top = legH + bh;
  const pts = P2.fromDrawing((g) => {
    D.rect(g, -w / 2 + 0.35, 0, 0.36, legH + 0.6); D.rect(g, w / 2 - 0.71, 0, 0.36, legH + 0.6);
    D.rect(g, -w / 2, legH, w, bh, 0.18);
    D.poly(g, [[-w / 2 - 0.35, top - 0.1], [w / 2 + 0.35, top - 0.1], [w / 2 - 0.3, top + 0.75], [-w / 2 + 0.3, top + 0.75]]);
  }, { w: w + 1, h: top + 0.85, res: 30, name: 'notice board' });
  const paint = (P) => {
    woodPrint(P);
    P.layer((g) => g.fillRect(-w / 2 + 0.22, legH + 0.22, w - 0.44, bh - 0.44), '#c9a27a', { lip: 0.6 });   // the cork
    P.layer((g) => g.fillRect(-w / 2 + 0.42, legH + 0.42, w - 0.84, bh - 0.84), '#f8eedb', { lip: 0.9, shadow: 1.2 });   // the paper
    P.layer((g) => { g.beginPath(); g.moveTo(-w / 2 - 0.35, top - 0.1); g.lineTo(w / 2 + 0.35, top - 0.1); g.lineTo(w / 2 - 0.3, top + 0.75); g.lineTo(-w / 2 + 0.3, top + 0.75); g.closePath(); g.fill(); }, roof, { lip: 0.8 });
    P2.scallopTiles(P, { x0: -w / 2 - 0.35, x1: w / 2 + 0.35, y0: top - 0.1, y1: top + 0.75 }, { color: roof, rows: 2 });
    PIN(P, [[-w / 2 + 0.32, top - 0.32], [w / 2 - 0.32, top - 0.32], [-w / 2 + 0.32, legH + 0.32], [w / 2 - 0.32, legH + 0.32]]);
    if (art?.naturalWidth) {   // the picture, a print on the paper with a thin frame
      const aw = w - pad * 2, ah = aw * 9 / 16, ax = -aw / 2, ay = top - pad * 0.8 - ah;
      P.layer((g) => g.fillRect(ax - 0.06, ay - 0.06, aw + 0.12, ah + 0.12), '#fffaf0', { lip: 0.5, shadow: 0.8 });
      P.draw((g) => { const { ppu, X, Y } = pixels(g); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(art, X(ax), Y(ay + ah), aw * ppu, ah * ppu); g.restore(); });
    }
    drawText(P, L, -w / 2 + pad, top - pad * 0.95 - artH);
  };
  const board = makeCard(pts, { paper: H.paper, seed, pxPerUnit: ppu, paint, back: 'kraft' });
  // the buttons, pinned just in front of the paper at its foot
  let by = legH + pad * 0.6 + (oneRow ? 0 : btnArea - size * 0.3 - btns[0]?.h);
  let bx = -rowW / 2;
  for (const b of btns) {
    // hinged at its top edge: on hover the foot swings out and the face turns up toward the camera above
    b.pivot = new THREE.Group(); b.pivot.add(b.mesh); b.mesh.position.set(0, -b.h, 0);
    if (oneRow) { b.pivot.position.set(bx + b.w / 2, by + b.h, 0.09); bx += b.w + gapB; }
    else { b.pivot.position.set(0, by + b.h, 0.09); by -= b.h + size * 0.6; }
  }
  return { board, btns, w, h: top + 0.75, bh, legH };
}
// stand a board in the village: leaning back a little so it faces the looking-down camera; returns where it reads
function placeBoard(nb, x, z, yaw, lean = 0.3) {
  const node = new THREE.Group(), tilt = new THREE.Group(); tilt.rotation.x = -lean; node.add(tilt); tilt.add(nb.board);
  for (const b of nb.btns) tilt.add(b.pivot);
  const h = H.popup(null, null, { node, height: nb.h, x, z, yaw, solid: nb.w * 0.4 });
  const cy = nb.legH + nb.bh / 2, wy = cy * Math.cos(lean), back = cy * Math.sin(lean);
  mark(x, z, nb.w * 0.6 + 0.5);
  for (let k = 1; k <= 5; k++) mark(x + Math.sin(yaw) * k * 2.6, z + Math.cos(yaw) * k * 2.6, Math.min(nb.w * 0.55, 2 + k * 0.5));   // nothing tall between it and the reader
  return { handle: h, tilt, read: { cx: x - Math.sin(yaw) * back, cy: wy, cz: z - Math.cos(yaw) * back, w: nb.w, h: nb.bh + 0.8, yaw } };
}

// the big signboard behind the plaza: the logo and the tagline
function logoSign(x, z) {
  const w = NARROW ? 9 : 11, logo = w * 0.58, size = w * 0.042, legH = 1.4;
  const L = layoutText([{ text: TXT.tagline.toUpperCase(), size, weight: 700, color: '#6b4a36' }], w - 1.2);
  const bh = logo * 0.86 + L.h + 0.6, top = legH + bh;
  const pts = P2.fromDrawing((g) => {
    D.rect(g, -w / 2 - 0.2, 0, 0.45, top + 0.6); D.rect(g, w / 2 - 0.25, 0, 0.45, top + 0.6);
    D.ell(g, -w / 2 + 0.02, top + 0.7, 0.32, 0.32); D.ell(g, w / 2 + 0.02, top + 0.7, 0.32, 0.32);
    D.rect(g, -w / 2, legH, w, bh, 0.5);
  }, { w: w + 1.4, h: top + 1.1, res: 24, name: 'logo sign' });
  const paint = (P) => {
    woodPrint(P);
    P.layer((g) => { g.beginPath(); g.roundRect(-w / 2 + 0.3, legH + 0.3, w - 0.6, bh - 0.6, 0.4); g.fill(); }, '#f8eedb', { lip: 0.9, shadow: 1.2 });
    P.layer((g) => { g.beginPath(); g.roundRect(-w / 2 + 0.55, legH + 0.55, w - 1.1, bh - 1.1, 0.3); g.lineWidth = 0.09; g.strokeStyle = C.roofA; g.stroke(); }, C.roofA, { lip: 0.3, shadow: 0.4 });
    P.layer((g) => { g.fillStyle = C.gold; for (const s of [-1, 1]) g.fill(new Path2D(svgStar(s * (w / 2 - 0.02), top + 0.7, 0.32))); }, C.gold, { lip: 0.8 });
    P.draw((g) => {
      const { ppu, X, Y } = pixels(g); g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
      if (LOGO.naturalWidth) g.drawImage(LOGO, X(-logo / 2), Y(top - 0.25), logo * ppu, logo * ppu);
      g.restore();
    });
    drawText(P, L, 0, legH + L.h + 0.45, 'center');
  };
  const card = makeCard(pts, { paper: H.paper, seed: 950, pxPerUnit: 70, paint, back: 'kraft' });
  const node = new THREE.Group(), tilt = new THREE.Group(); tilt.rotation.x = -0.32; node.add(tilt); tilt.add(card);
  const h = H.popup(null, null, { node, height: top + 1, x, z, yaw: 0, solid: w * 0.4 });
  mark(x, z, w * 0.55 + 0.5);
  return { handle: h, tilt };
}
function svgStar(cx, cy, r) { return 'M' + star(cx, cy, r).map(([x, y]) => `${x},${y}`).join('L') + 'Z'; }

// the signpost to the small print: one arrow per legal page, the copyright on a plaque at its foot
function legalSign(x, z) {
  const size = 0.4, postH = 3.6 + TXT.legal.length * 0.9;
  const post = makeCard(P2.fromDrawing((g) => { D.rect(g, -0.16, 0, 0.32, postH); D.rect(g, -1.5, 0.35, 3.0, 0.75, 0.12); }, { w: 3.2, h: postH + 0.1, res: 40, name: 'legal post' }),
    { paper: H.paper, seed: 960, pxPerUnit: 120, paint: (P) => { woodPrint(P); P.layer((g) => g.fillRect(-1.38, 0.45, 2.76, 0.55), '#f8eedb', { lip: 0.6 }); drawText(P, layoutText([{ text: TXT.copy, size: 0.26, weight: 600, color: '#6b4a36' }], 2.7), 0, 0.98, 'center'); } });
  const node = new THREE.Group(); node.add(post);
  const arrows = TXT.legal.map((l, i) => {
    const aw = textWidth(l.label, size) + 1.3, dir = i % 2 ? -1 : 1, ah = 0.85;
    const pts = dir > 0 ? [[-aw / 2, 0], [aw / 2 - 0.4, 0], [aw / 2, ah / 2], [aw / 2 - 0.4, ah], [-aw / 2, ah]] : [[-aw / 2 + 0.4, 0], [aw / 2, 0], [aw / 2, ah], [-aw / 2 + 0.4, ah], [-aw / 2, ah / 2]];
    const col = i % 2 ? C.teal : C.plum;
    const m = makeCard(pts, { paper: H.paper, seed: 970 + i, pxPerUnit: 140, folds: [], contact: null, paint: (P) => {
      P.gradient(P2.shade(col, 0.12), P2.shade(col, -0.1), 0.5); P.felt(0.4);
      drawText(P, layoutText([{ text: l.label, size, weight: 700, color: '#fff6e6' }], aw), -dir * 0.2, ah / 2 + size * 0.78, 'center');
    } });
    const pivot = new THREE.Group(); pivot.add(m); m.position.set(0, -ah, 0);   // hinged at its top edge, like the buttons
    pivot.position.set(dir * (aw / 2 - 0.3), postH - 1.1 - i * 0.95 + ah, 0.08 + i * 0.02);
    node.add(pivot);
    return { mesh: m, pivot, link: l };
  });
  const h = H.popup(null, null, { node, height: postH, x, z, yaw: 0.15, solid: 0.5 });
  mark(x, z, 2.6);
  return { handle: h, arrows };
}

// ---- 5c. interaction: things you can point at and click --------------------------------------------------------------
// Every clickable thing registers its root object. Hover leans a card back on its fold (a spring, rotation only);
// click runs its action. Artisans answer with a thought bubble that pops up on its own fold.
const ACTS = [];
// zone: the content piece it belongs to; from afar a click on it zooms there first (zoneLean: its hover lean then)
function interactive(root, { click = () => {}, lean = root, amount = -0.16, zone = null, zoneLean, label = '' } = {}) {
  const a = { root, click, lean, base: lean.rotation.x, amount, zone, zoneLean, label };
  root.userData.act = a; ACTS.push(a); return a;
}
const ANIMS = [];   // small springs and wiggles run on the harness clock
const springTo = (obj, key, to, { k = 170, c = 11, sub = 'rotation', done = null } = {}) => ANIMS.push({ obj: obj[sub], key, to, k, c, v: 0, done });
function wiggle(obj, amp = 0.35, dur = 1.0) { ANIMS.push({ wig: obj, amp, dur, t: 0, base: obj.rotation.y }); }
function bubble(parentCard, icon, at) {
  const r = 0.85, pts = P2.fromDrawing((g) => { D.ell(g, 0, 1.0, r, r * 0.82); D.poly(g, [[-0.25, 0.35], [0.2, 0.35], [-0.5, 0]]); D.ell(g, -0.5, 0.12, 0.12, 0.1); }, { w: 2.1, h: 1.95, res: 60, name: 'bubble' });
  const m = makeCard(pts, { paper: H.paper, seed: 990 + ANIMS.length, pxPerUnit: 90, folds: [], contact: null, back: 'mirror',
    paint: (P) => { P.gradient('#fffaf0', '#efe2cc', 0.5); P.felt(0.4); P.layer((g) => icon(g), C.gold, { lip: 0.6, shadow: 0.8 }); } });
  m.position.set(at[0], at[1], 0.12); m.rotation.x = Math.PI / 2; m.visible = false; parentCard.add(m);
  let timer = 0;
  return () => {
    m.visible = true; m.rotation.x = 1.3; springTo(m, 'x', 0);
    clearTimeout(timer); timer = setTimeout(() => springTo(m, 'x', Math.PI / 2, { k: 60, c: 14, done: () => (m.visible = false) }), 2600);
  };
}
const ICONS = {
  paint: (g) => { g.fillStyle = '#e7c79a'; D.ell(g, 0, 1.0, 0.52, 0.38, 0.2); g.fillStyle = C.coral; D.ell(g, -0.22, 1.08, 0.1, 0.09); g.fillStyle = C.teal; D.ell(g, 0.04, 1.2, 0.1, 0.09); g.fillStyle = C.plum; D.ell(g, 0.26, 1.04, 0.1, 0.09); },
  gear: (g) => { g.fillStyle = C.gold; D.poly(g, gearOutline(0.5, 9, 0).pts.map(([x, y]) => [x, y + 1.0])); g.fillStyle = '#fffaf0'; D.ell(g, 0, 1.0, 0.16, 0.16); },
  note: (g) => { g.fillStyle = C.plum; D.ell(g, -0.15, 0.78, 0.2, 0.15, -0.4); D.rect(g, 0.0, 0.8, 0.08, 0.65); D.poly(g, [[0.04, 1.45], [0.4, 1.25], [0.4, 1.1], [0.08, 1.28]]); },
  dice: (g) => { g.fillStyle = '#f8eedb'; D.rect(g, -0.4, 0.62, 0.8, 0.76, 0.12); g.fillStyle = C.coral; for (const [u, v] of [[-0.2, 0.82], [0, 1.0], [0.2, 1.18]]) D.ell(g, u, v, 0.08, 0.08); },
  letter: (g) => { g.fillStyle = '#f8eedb'; D.rect(g, -0.48, 0.7, 0.96, 0.62, 0.05); g.fillStyle = C.coral; D.poly(g, [[-0.48, 1.32], [0, 0.98], [0.48, 1.32], [0.48, 1.22], [0, 0.88], [-0.48, 1.22]]); },
  play: (g) => { g.fillStyle = C.plum; D.rect(g, -0.5, 0.82, 1.0, 0.38, 0.18); g.fillStyle = C.gold; D.rect(g, -0.36, 0.98, 0.2, 0.06); D.rect(g, -0.29, 0.91, 0.06, 0.2); g.fillStyle = C.coral; D.ell(g, 0.25, 1.04, 0.06, 0.06); D.ell(g, 0.38, 0.97, 0.06, 0.06); },
  star: (g) => { g.fillStyle = C.gold; D.poly(g, star(0, 1.0, 0.5)); },
};
// an artisan: a person card that turns to say hello and shows what it makes
function artisan(look, icon, x, z, o = {}) {
  const h = popupAt(person(look), x, z, o), card = h.pivot.children[0];
  const pop = bubble(card, ICONS[icon], [1.15, 4.25]);
  interactive(card, { click: () => { wiggle(card); pop(); }, amount: -0.12 });
  return h;
}

// ---- 6. the world ----------------------------------------------------------------------------------------------------
const lp = (z) => { let best = LANE.pts[0]; for (const p of LANE.pts) if (Math.abs(p[1] - z) < Math.abs(best[1] - z)) best = p; return best[0]; };
const popupAt = (piece, x, z, o = {}) => { mark(x, z, 1.3); return H.popup(piece[0], piece[1], { x, z, yaw: (rnd() - 0.5) * 0.4, ...o }); };
function scene() {
  rnd = P2.rng(11);
  // the page's content, on paper: the logo sign, the About and Contact boards, the signpost to the small print
  {
    const ls = logoSign(1.5, -14.5);
    ZONES.sign = { root: ls.tilt, yaw: 0, pitch: 30 };
    interactive(ls.tilt, { click: () => wiggle(ls.tilt, 0.12, 0.9), amount: -0.05, zone: 'sign' });
    const lg = legalSign(-9.5, -12.5), lgNode = lg.handle.pivot.children[0];
    ZONES.legal = { root: lgNode, yaw: 0.15, pitch: 28 };
    interactive(lgNode, { amount: -0.04, zone: 'legal' });
    for (const a of lg.arrows) interactive(a.mesh, { click: () => { location.href = a.link.href; }, lean: a.pivot, amount: -0.25, zone: 'legal', zoneLean: 0 });
    const size = NARROW ? 0.3 : 0.24, w = NARROW ? 5.6 : 8.2;
    for (const [name, roof, seed] of [['about', C.roofPlum, 930], ['contact', C.roofB, 940]]) {
      const t = TXT[name], at = BOARD_AT[name];
      if (!t.title) continue;
      const nb = noticeBoard({ title: t.title, paras: t.paras, links: t.links, w: name === 'contact' && !NARROW ? w * 0.8 : w, size, roof, seed });
      const pb = placeBoard(nb, at.x, at.z, at.yaw);
      ZONES[name] = { read: pb.read, root: pb.tilt, yaw: at.yaw, pitch: 33 };
      interactive(pb.tilt, { amount: -0.03, zone: name });
      nb.btns.forEach((b, i) => interactive(b.mesh, { click: () => { const href = t.links[i].href; if (href.startsWith('mailto:')) location.href = href; else window.open(href, '_blank', 'noopener'); }, lean: b.pivot, amount: -0.35, zone: name, zoneLean: 0 }));
    }
  }
  // the games street: one house per released game, between the artisans' quarter and the post office. Each house has
  // its shop sign in front (the game's banner, name, line and store buttons); a click on the sign zooms in to read it.
  {
    // the game signs in rows across the lane: four to a row, the lane running down the middle between them
    const roofs = [C.roofA, C.roofTeal, C.roofPlum, C.roofC, C.roofB];
    const ROWS = [-50, -59, -68, -77], COLS = [-15, -6.8, 6.8, 15];
    const slots = ROWS.flatMap((z) => COLS.map((dx) => [lp(z) + dx, z]));
    // with fewer games than slots, the last row keeps its middle pair
    const order = slots.map((_, k) => k).sort((a, b) => (Math.floor(a / 4) - Math.floor(b / 4)) || (Math.abs((a % 4) - 1.5) - Math.abs((b % 4) - 1.5)));
    TXT.games.forEach((g, i) => {
      const k = order[i], [hx, hz] = slots[k], side = (k % 4) < 2 ? -1 : 1;
      const roof = roofs[i % roofs.length];
      // a sign on its own, one per game (no shop behind it)
      const name = 'game:' + g.slug, at = { x: hx, z: hz + 2, yaw: -side * 0.06 };
      const nb = noticeBoard({ title: g.title, paras: [g.tagline], links: g.links, w: NARROW ? 4.4 : 4.8, size: 0.19, roof, seed: 1000 + i * 3, art: ART[g.slug], ppu: NARROW ? 120 : 90, titleScale: 1.45 });
      const pb = placeBoard(nb, at.x, at.z, at.yaw, 0.32);
      ZONES[name] = { read: pb.read, root: pb.tilt, yaw: at.yaw, pitch: 34 };
      interactive(pb.tilt, { amount: -0.03, zone: name });
      nb.btns.forEach((b, k) => interactive(b.mesh, { click: () => window.open(g.links[k].href, '_blank', 'noopener'), lean: b.pivot, amount: -0.35, zone: name, zoneLean: 0 }));
    });
  }
  // the Dreamillow workshop on the plaza: the biggest house, a pillow-orange roof with a gold band and the moon emblem
  {
    const x = 11, z = -2.5;
    house(x, z, { w: 7.2, d: 5, wallH: 4.4, roofH: 3.3, roof: C.roofA, band: C.gold, yaw: -0.5, seed: 21, lamp: true, front: { windows: 2, doorCol: C.plum }, gable: { shutter: C.plum },
      ridge: (ridge) => { const [pts, paint] = moonEmblem(0.95); const m = makeCard(pts, { paper: H.paper, seed: 23, pxPerUnit: 48, paint, back: 'mirror' }); m.position.set(-0.6, -0.1, 0.05); ridge.add(m); } });
    H.spots.studio = [x, z];
    artisan({ coat: C.roofB, apron: C.cream, hat: HATS.pointy, hatCol: C.plum, prop: PROPS.gamepad }, 'star', x - 5.2, z + 4.2, { yaw: 0.1 });
    popupAt(barrel(), x + 4.6, z + 2.6); popupAt(crate(), x + 5.6, z + 1.4, { yaw: -0.5 });
  }
  // the plaza: a stone plinth with a pillow-moon on it, lanterns round it, a bench
  {
    const fp = Array.from({ length: 8 }, (_, i) => { const a = Math.PI / 2 + Math.PI / 8 + i * Math.PI / 4; return [Math.cos(a) * 1.4, -Math.sin(a) * 1.4]; });
    const plinth = prismFold(fp, { h: 1.3, roof: 'flat', paper: H.paper, seed: 41, print: H.cardOpts(PLAZA.x, PLAZA.z),
      paints: { wall: (P) => { P.gradient(P2.shade(C.stone, 0.12), P2.shade(C.stone, -0.1), 0.5); P.felt(0.6); P.marks('brick', { color: P2.shade(C.stone, -0.45), alpha: 0.5, size: 0.14 }); P.layer((g) => g.fillRect(P.box.x0 - 1, P.box.y1 - 0.22, P.box.w + 2, 0.22), P2.shade(C.stone, 0.15), { lip: 0.8 }); }, roof: plain(C.stone) } });
    const ph = H.popup(null, null, { node: plinth, height: 1.3, x: PLAZA.x, z: PLAZA.z, solid: 1.6 });
    const [pts, paint] = moonEmblem(0.8);
    H.popup(pts, paint, { parent: plinth.userData.top, x: 0, z: 0, yaw: 0, order: ph.order + 0.5 });
    for (const [dx, dz] of [[-5.2, 1.6], [4.8, 3.4], [-3.4, -4.2]]) { popupAt(lantern(), PLAZA.x + dx, PLAZA.z + dz, { scale: 1.2 }); H.lamp(PLAZA.x + dx, 3.6, PLAZA.z + dz + 0.3, 0.8, 10); }
    popupAt(bench(), PLAZA.x - 3.8, PLAZA.z + 4.6, { yaw: 0.35 });
    mark(PLAZA.x, PLAZA.z, PLAZA.r);
  }
  // the tester's arcade tent beside the plaza
  { const x = -8.5, z = -1.5; popupAt(tent(), x, z, { yaw: 0.3, solid: 2 }); artisan({ coat: C.teal, hat: HATS.cap, hatCol: C.gold, hair: '#3a2418', prop: PROPS.gamepad, legs: '#5a4060' }, 'play', x + 3.0, z + 1.8, { yaw: 0.2 }); popupAt(playingCard('heart'), x - 2.6, z + 1.6, { yaw: 0.5 }); mark(x, z, 3.2); }
  // the painter's atelier
  {
    const x = -29, z = -28;
    house(x, z, { w: 5.2, d: 4, wallH: 3.7, roofH: 2.7, roof: C.roofPlum, yaw: 0.4, seed: 51, lamp: true, front: { windows: 1, doorCol: C.teal, shutter: C.gold, round: true }, gable: { shutter: C.gold } });
    popupAt(easel(), x + 4.6, z + 2.2, { yaw: 0.25 });
    artisan({ coat: '#f0d8b8', apron: '#d9c6e8', hat: HATS.beret, hatCol: C.coral, hair: '#c26a32', prop: PROPS.brush }, 'paint', x + 6.2, z + 3.4, { yaw: 0.1 });
    popupAt(paletteSign(), x - 3.2, z + 3.6, { yaw: 0.4 });
  }
  // the clockmaker's tower and its gears
  {
    const x = -4.2, z = -33;
    tower(x, z);
    const gp = gearPost(x + 3.6, z + 2.6, { r: 1.25, teeth: 10, col: C.gold, extra: { r: 0.8, teeth: 7, col: '#c9a07a', x: 1.45, y: 0.75 } });
    artisan({ coat: '#4a5a7a', apron: '#a8683a', hat: HATS.goggles, hatCol: '#5a3a24', hair: '#d8d0c8', prop: PROPS.wrench }, 'gear', x - 3.4, z + 3.0, { yaw: 0.25 });
    popupAt(crate(), x + 1.2, z + 3.8, { yaw: -0.3 });
    mark(x + 2, z + 3, 3.2);
    interactive(gp.pivot.children[0], { click: () => { GEAR.boost = 6; }, amount: -0.08 });
  }
  // the musician's workshop
  {
    const x = -27, z = -40;
    house(x, z, { w: 4.6, d: 3.6, wallH: 3.3, roofH: 2.4, roof: C.roofTeal, yaw: 0.35, seed: 61, front: { windows: 2, doorCol: C.coral, shutter: C.plum } });
    popupAt(noteSign(), x + 5.6, z + 3.0, { yaw: 0.3 });
    artisan({ coat: C.plum, trim: C.gold, hat: HATS.bow, hatCol: C.gold, hair: '#4a2a1a', prop: PROPS.lute }, 'note', x + 3.4, z + 5.2, { yaw: 0.25 });
    popupAt(drumPiece(), x - 1.6, z + 3.6, { yaw: 0.4 });
  }
  // the toymaker and board-game maker: dice, meeples, cards
  {
    const x = -2, z = -19.5;
    house(x, z, { w: 5, d: 3.8, wallH: 3.5, roofH: 2.6, roof: C.roofC, yaw: -0.15, seed: 71, lamp: true, front: { windows: 2, doorCol: C.teal, shutter: C.coral } });
    const dA = cube(x - 4.2, z + 2.8, 1.5, [diceFace(5), diceFace(3), diceFace(2), diceFace(4)], { yaw: 0.5, seed: 401, top: diceFace(1) });
    const dB = cube(x - 2.6, z + 4.0, 1.1, [diceFace(6), diceFace(2), diceFace(1), diceFace(5)], { yaw: -0.4, seed: 403, top: diceFace(3) });
    popupAt(meeple(C.coral), x + 3.6, z + 3.0, { scale: 1.2 }); popupAt(meeple(C.teal), x + 4.6, z + 3.6); popupAt(meeple(C.gold), x + 2.8, z + 4.1, { scale: 0.9 });
    artisan({ coat: C.roofC, apron: '#7a5a3e', hat: HATS.cap, hatCol: C.teal, hair: '#5a2e1a', prop: PROPS.hammer }, 'dice', x + 0.8, z + 3.6, { yaw: 0 });
    for (const d of [dA, dB]) { const node = d.pivot.children[0]; let turn = 0; interactive(node, { click: () => { turn += Math.PI / 2; springTo(node, 'y', turn, { k: 90, c: 9 }); }, amount: -0.1 }); }
    popupAt(playingCard('spade'), x - 5.6, z + 1.4, { yaw: 0.7 });
    mark(x - 3.4, z + 3.4, 1.8); mark(x + 3.6, z + 3.5, 1.8);
  }
  // the post office (Contact): a mailbox, parcels, the postmaster
  {
    const x = 18.5, z = -92;
    house(x, z, { w: 6, d: 4.2, wallH: 3.8, roofH: 2.8, roof: C.roofB, band: C.cream, yaw: -0.3, seed: 81, lamp: true, front: { windows: 2, doorCol: C.plum, shutter: C.coral }, gable: { shutter: C.coral },
      ridge: (ridge) => { const pts = [[-0.75, 0], [0.75, 0], [0.75, 1.0], [-0.75, 1.0]]; const m = makeCard(pts, { paper: H.paper, seed: 83, pxPerUnit: 48, back: 'mirror', paint: (P) => { P.gradient(C.cream, '#e6d4b6', 0.4); P.felt(0.5); P.layer((g) => { g.beginPath(); g.moveTo(-0.75, 1.0); g.lineTo(0, 0.42); g.lineTo(0.75, 1.0); g.lineTo(0.75, 0.88); g.lineTo(0, 0.3); g.lineTo(-0.75, 0.88); g.closePath(); g.fill(); }, C.coral, { lip: 0.6 }); P.layer((g) => { g.beginPath(); g.arc(0, 0.42, 0.14, 0, 7); g.fill(); }, C.plum, { lip: 0.6 }); } }); m.position.set(-0.5, 0.05, 0.05); ridge.add(m); } });
    H.spots.post = [x, z];
    const mb = popupAt(mailbox(), x - 1.3, z + 6.2, { yaw: 0.1, scale: 1.2 });
    const mail = TXT.contact.links[0]?.href;
    if (mail) interactive(mb.pivot.children[0], { click: () => { wiggle(mb.pivot.children[0], 0.2, 0.7); location.href = mail; } });
    artisan({ coat: '#3f5f86', trim: C.gold, hat: HATS.cap, hatCol: '#2f4a6a', hair: '#8a5a34', prop: PROPS.letter }, 'letter', x + 0.8, z + 6.8, { yaw: -0.05 });
    const parcel = (P) => { P.gradient('#c9a074', '#a77c52', 0.4); P.felt(0.5); P.layer((g) => { g.fillRect(-0.09, P.box.y0, 0.18, P.box.h); }, C.coral, { lip: 0.5 }); };
    cube(x + 3.8, z + 2.6, 1.2, parcel, { yaw: 0.3, seed: 405 }); cube(x + 4.9, z + 3.3, 0.9, parcel, { yaw: -0.4, seed: 407 });
    mark(x - 1, z + 6.5, 2.4); mark(x + 4.3, z + 3, 1.8);
  }
  // cottages: the artisans' homes, scattered along the lane
  const COTTAGES = [[-16, 4, C.roofB, 0.3], [16, 6, C.roofC, -0.4], [22, -18, C.roofPlum, -0.25], [-27, -12, C.roofA, 0.45], [3, -34.5, C.roofTeal, -0.1], [-32, -52, C.roofA, 0.2], [27, -36, C.roofC, -0.5], [-32, -72, C.roofB, 0.1], [28, -74, C.roofA, -0.3], [-30, -28, C.roofC, 0.5], [12, 18, C.roofPlum, -0.2], [-12, 20, C.roofTeal, 0.25]];
  COTTAGES.forEach(([x, z, roof, yaw], i) => {
    if (!free(x, z, 1.2)) return;
    house(x, z, { w: between(4.2, 5), d: between(3.4, 3.9), wallH: between(3.1, 3.5), roofH: between(2.3, 2.7), roof, yaw, seed: 100 + i * 9,
      front: { windows: pick([1, 2]), doorCol: pick([C.plum, C.teal, C.coral]), shutter: pick([C.teal, C.plum, C.gold, C.coral]), wall: pick([C.wall, C.wallB]) } });
  });
  // lanterns along the lane
  for (let z = 30; z > -80; z -= 9) { const side = (Math.round(z / 9) % 2) ? 1 : -1, x = lp(z) + side * 2.6; if (!free(x, z, -1.0) || Math.hypot(x - PLAZA.x, z - PLAZA.z) < PLAZA.r + 1) continue; popupAt(lantern(), x, z, { scale: 1.15 }); mark(x, z, 0.8); }
  // a few signposts and fences
  for (const [x, z] of [[lp(-26) + 3, -26], [lp(-44) - 3, -44], [lp(10) + 3, 10]]) { if (free(x, z, -0.5)) { popupAt(signpost(), x, z); mark(x, z, 1.2); } }
  for (const [gx, gz, gw, gd, ga] of GARDENS) { const zf = gz + gd / 2 + 0.6; if (free(gx, zf, -1)) popupAt(fencePiece(gw * 0.9), gx, zf, { yaw: -ga * 0.6 }); mark(gx, gz, Math.max(gw, gd) * 0.55); }
}

// ---- 7. the fill: woods, groups and clearings across everything the scroll can show --------------------------------
function fill() {
  rnd = P2.rng(202);
  const seen = (x, z) => SEEN.some(([sx, sz, d]) => Math.abs(x - sx) < d * 0.62 + 6 && z > sz - d * 0.8 && z < sz + d * 0.42);
  const ph = [rnd() * 6.28, rnd() * 6.28, rnd() * 6.28];
  const lush = (x, z) => 0.5 + 0.26 * Math.sin(x * 0.11 + ph[0]) * Math.sin(z * 0.13 + ph[1]) + 0.18 * Math.sin(x * 0.2 + z * 0.14 + ph[2]);
  // print once, stamp many: a few seeded variants per kind
  const variants = (n, make, o = {}) => Array.from({ length: n }, (_, i) => { const [pts, paint] = make(i); return { pts, materials: H.printed(pts, paint, o) }; });
  const TREES = variants(5, (i) => treePiece(500 + i * 17, { h: 7 + i * 0.5, blossom: [C.blossom, C.cream, '#d9c6e8'][i % 3], fruit: i === 3 ? C.gold : null, crown: [C.leaf, C.leafB, '#7a9450'][i % 3] }), { cross: true });
  const CYPRESS = variants(3, (i) => cypressPiece(600 + i * 11, 8.5 + i), { cross: true });
  const SMALL = {
    toad: variants(3, (i) => toadstool(1.6 + i * 0.35)), flowers: variants(4, (i) => flowerPatch(700 + i)), tuft: variants(3, (i) => tuftPiece(720 + i)),
    rock: variants(4, (i) => rockPiece(740 + i)), barrel: variants(1, barrel), crate: variants(1, crate),
  };
  const stamp = (v, x, z, o = {}) => H.popup(v.pts, null, { materials: v.materials, x, z, ...o });
  const trees = [], placed = [];
  const okAll = (x, z, m) => free(x, z, m) && !(x > -60 && x < 60 && z > 34);
  for (let gz = -112; gz <= 34; gz += 4.6) for (let gx = -60; gx <= 60; gx += 4.6) {
    rnd = P2.rng((Math.imul(Math.round(gx * 10), 73856093) ^ Math.imul(Math.round(gz * 10), 19349663)) >>> 0);
    const x = gx + (rnd() - 0.5) * 3.2, z = gz + (rnd() - 0.5) * 3.2, l = lush(x, z);
    if (!seen(x, z) || l < 0.3 || !okAll(x, z, 1.2)) continue;
    if (l > 0.56 && free(x, z, 3) && trees.every(([tx, tz]) => Math.hypot(x - tx, z - tz) > 5.2)) {
      trees.push([x, z]);
      const v = rnd() < 0.25 ? pick(CYPRESS) : pick(TREES);
      stamp(v, x, z, { cross: true, sway: 0.6, scale: 0.85 + rnd() * 0.3 });
    } else if (placed.every(([px, pz]) => Math.hypot(x - px, z - pz) > 3.6)) {
      placed.push([x, z]);
      const kinds = ['bush', 'flowers', 'toad', 'rock', 'tuft', rnd() < 0.3 ? 'barrel' : 'flowers'].sort(() => rnd() - 0.5).slice(0, 3 + Math.floor(rnd() * 2));
      clusterLayout(x, z, { n: kinds.length, size: 5, seed: Math.round(x * 13 + z * 7) & 1023 }).forEach((c, i) => {
        if (!free(c.x, c.z, 0.2)) return;
        const k = kinds[i];
        if (k === 'bush') bushNode(c.x, c.z, c.scale);
        else stamp(pick(SMALL[k]), c.x, c.z, { yaw: c.yaw, scale: c.scale * (0.85 + rnd() * 0.3), sway: k === 'flowers' || k === 'tuft' ? 0.5 : 0 });
        if (k === 'flowers') LIFE.flowers.push([c.x, c.z]);
      });
    }
  }
}

if (H.flags.TEST) {
  house(3, -6, { roof: C.roofA, seed: 5, ridge: (ridge) => { const [pts, paint] = moonEmblem(0.7); const m = makeCard(pts, { paper: H.paper, seed: 6, pxPerUnit: 48, paint, back: 'mirror' }); m.position.set(-0.4, 0, 0.05); ridge.add(m); } });
  H.popup(...treePiece(9), { x: -3, z: -8, cross: true });
  popupAt(person({ coat: C.plum, hat: HATS.beret, hatCol: C.coral, prop: PROPS.brush }), 7.5, -2);
} else { scene(); fill(); }

// ---- 8. life: fireflies at dusk, chimney smoke, letter-pigeons, drifting blossom; gears on their pins --------------
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 41, wind: [0.9, 0.4] });
const near = LIFE.flowers.filter(([x, z]) => Object.values(STATIONS).some((s) => Math.hypot(x - s.tx, z - s.tz) < 18));
life.flyers({ count: 14, colors: ['#ffe9a0', '#fff3c8'], glow: 1, size: 0.09, roam: 1.6, height: [0.5, 1.8], anchors: near.length ? near.slice(0, 14) : null, day: 1, night: 1 });
life.puffs({ at: LIFE.chimneys, perEmitter: 2, life: 4, rise: 0.35, size: [0.14, 0.3], colors: ['#d9cbc6', '#cdbdbc'], day: 1, night: 1 });
life.flock({ size: 4, every: 22, height: 4.2, colors: ['#f6f1e6', '#ece4dc'], day: 1, night: 1 });
life.fallers({ count: 30, cut: 'leaf', colors: [C.blossom, C.cream, '#d9c6e8'], size: [0.16, 0.24], land: 8 });
const GEAR = { a: 0, boost: 0 };   // a click on the gears winds them up for a few seconds
const gearSpin = () => { for (const [m, sp] of LIFE.gears) m.rotation.z = GEAR.a * sp; };
H.onStep((t, dt) => { life.update(dt, H.target); GEAR.a += dt * (1 + GEAR.boost); GEAR.boost *= Math.exp(-dt * 0.8); gearSpin(); });
H.onRestart(() => { life.reset(H.target); GEAR.a = 0; GEAR.boost = 0; gearSpin(); });

// ---- 9. the camera: drag to fly over the village; a click zooms into a sign ----------------------------------------
// A high camera looks down on the whole village. Dragging carries it around (with a little glide after the release);
// the nav's About and Contact fly it to the artisans' quarter and the post office. A click on a content piece (the
// logo sign, the signpost, a notice board) brings the camera down to read it; inside, its buttons work. A drag, Esc,
// the back button or a click on the meadow fly back up. Clickable pieces show an outline under the pointer.
const ORDER = ['hero', 'about', 'contact'];
const canvas = H.renderer.domElement;
canvas.setAttribute('aria-hidden', 'true');
const navLinks = [...document.querySelectorAll('.nav nav a[href^="#"]')];
const backBtn = document.querySelector('.village-back');
const PAN = { x0: -44, x1: 42, z0: -90, z1: 12 };   // how far the drag may carry the camera's aim
const aim = { x: 0, z: 0 }, vel = { x: 0, z: 0 };
const clampAim = () => { aim.x = Math.min(PAN.x1, Math.max(PAN.x0, aim.x)); aim.z = Math.min(PAN.z1, Math.max(PAN.z0, aim.z)); };
function flyTo(name, { replace = true } = {}) {
  const s = STATIONS[name] || STATIONS.hero;
  aim.x = s.tx; aim.z = s.tz; vel.x = vel.z = 0; clampAim();
  if (zoomed) zoom(null);
  if (replace) history.replaceState(null, '', name && name !== 'hero' ? '#' + name : location.pathname);
  navLinks.forEach((a) => (a.getAttribute('href') === '#' + name ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current')));
}
navLinks.forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); flyTo(a.getAttribute('href').slice(1)); hint.dismiss(); }));
document.querySelector('.wordmark')?.addEventListener('click', (e) => { if (location.pathname === new URL(e.currentTarget.href).pathname) { e.preventDefault(); flyTo('hero'); } });
addEventListener('hashchange', () => flyTo(location.hash.slice(1) || 'hero', { replace: false }));
const overview = () => ({ tx: aim.x, ty: VIEW.ty, tz: aim.z, dist: VIEW.dist * (H.camera.aspect < 0.85 ? 1.1 : 1), pitch: VIEW.pitch, yaw: VIEW.yaw, near: 0 });

// a content piece, framed so its print reads at any screen shape
const _box = new THREE.Box3(), _v = new THREE.Vector3();
function zonePose(name) {
  const z = ZONES[name];
  let b = z.read;
  if (!b) {   // measured once, standing: its box in the world
    _box.setFromObject(z.root); _box.getCenter(_v); const s = _box.getSize(new THREE.Vector3());
    b = z.read = { cx: _v.x, cy: _v.y, cz: _v.z, w: Math.max(s.x, s.z * 0.3), h: s.y, yaw: z.yaw };
  }
  const t = 2 * Math.tan(H.camera.fov * Math.PI / 360), a = H.camera.aspect, narrow = a < 0.85;
  const dist = Math.max(b.w * (narrow ? 1.12 : 1.75) / (t * a), b.h * (narrow ? 1.36 : 1.45) / t, 7.5);
  // on a phone the nav takes the top of the screen: the sheet sits a little lower
  return { tx: b.cx, ty: b.cy + (narrow ? b.h * 0.07 : 0), tz: b.cz, dist, pitch: z.pitch, yaw: b.yaw * 180 / Math.PI, near: 1 };
}
let zoomed = null;
function zoom(name) {
  if (name) { const r = zonePose(name); aim.x = Math.min(PAN.x1, Math.max(PAN.x0, r.tx)); aim.z = Math.min(PAN.z1, Math.max(PAN.z0, r.tz + 6)); vel.x = vel.z = 0; }
  zoomed = name;
  document.documentElement.classList.toggle('village-zoomed', !!name);
  if (backBtn) backBtn.hidden = !name;
  hint.dismiss();
}
backBtn?.addEventListener('click', () => zoom(null));
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && zoomed) { zoom(null); return; }
  if (e.target.closest?.('input, textarea, [contenteditable], a, button') || e.metaKey || e.ctrlKey || e.altKey) return;
  const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (d) { e.preventDefault(); if (zoomed) zoom(null); aim.x += d[0] * 6; aim.z += d[1] * 6; clampAim(); }
});
// keyboard users reach the page's own links (hidden until focused): the camera flies to the place they belong to
document.addEventListener('focusin', (e) => { const sec = e.target.closest?.('#about, #contact'); if (sec) flyTo(sec.id, { replace: false }); });

const KEYS = ['tx', 'ty', 'tz', 'dist', 'pitch', 'yaw', 'near'];
const cur = {};
let started = false;
H.setCameraController((time, dt, ctx) => {
  if (!started) installOutline(ctx.post);
  // the glide after a drag
  if (!dragging && (vel.x || vel.z)) {
    aim.x += vel.x * dt; aim.z += vel.z * dt; clampAim();
    const f = Math.exp(-dt * 4); vel.x *= f; vel.z *= f; if (Math.hypot(vel.x, vel.z) < 0.05) vel.x = vel.z = 0;
  }
  const goal = zoomed ? zonePose(zoomed) : overview();
  if (!started) { Object.assign(cur, goal); started = true; }
  const k = REDUCED ? 1 : 1 - Math.exp(-dt * (dragging ? 14 : zoomed || cur.near > 0.02 ? 2.6 : 4));
  for (const key of KEYS) cur[key] += (goal[key] - cur[key]) * k;
  const drift = REDUCED ? 0 : Math.sin(time * 0.11) * 1.0 * (1 - cur.near * 0.8);
  const yaw = (cur.yaw + drift) * Math.PI / 180, pitch = cur.pitch * Math.PI / 180, hd = cur.dist * Math.cos(pitch);
  ctx.target.set(cur.tx, cur.ty, cur.tz);
  ctx.camera.position.set(cur.tx + Math.sin(yaw) * hd, cur.ty + cur.dist * Math.sin(pitch), cur.tz + Math.cos(yaw) * hd);
  ctx.camera.lookAt(ctx.target);
  ctx.setFocus(cur.tx, cur.ty, cur.tz);
  // up close the lens keeps the whole sheet sharp; over the village it is the miniature tilt-shift
  Object.assign(ctx.post.o, { focusBand: 0.4 + cur.near * 0.36, ramp: 0.32 + cur.near * 0.13, maxBlur: 15 - cur.near * 4 });
  ctx.fitShadow(ctx.lights, ctx.target);
  OUTLINE.a += ((OUTLINE.objs.length ? 1 : 0) - OUTLINE.a) * (1 - Math.exp(-dt * 14));
});

// ---- the hover outline: the hovered piece drawn alone into a mask, its rim laid over the finished frame --------------
const OUTLINE_LAYER = 7;
const OUTLINE = { objs: [], a: 0, rt: null, size: new THREE.Vector2() };
const maskMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
const rimMat = new THREE.ShaderMaterial({
  uniforms: { tMask: { value: null }, uPx: { value: new THREE.Vector2() }, uCol: { value: new THREE.Color('#fff4d6') }, uInk: { value: new THREE.Color('#d9692e') }, uA: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `uniform sampler2D tMask; uniform vec2 uPx; uniform vec3 uCol; uniform vec3 uInk; uniform float uA; varying vec2 vUv;
    void main() {
      float c = texture2D(tMask, vUv).r, inner = 0.0, outer = 0.0;
      for (int i = 0; i < 16; i++) {
        vec2 d = vec2(cos(float(i) * 0.3927), sin(float(i) * 0.3927)) * uPx;
        inner = max(inner, texture2D(tMask, vUv + d * 2.5).r);
        outer = max(outer, texture2D(tMask, vUv + d * 4.5).r);
        outer = max(outer, texture2D(tMask, vUv + d * 7.0).r);
      }
      float rim = clamp(inner - c, 0.0, 1.0), halo = clamp(outer - c, 0.0, 1.0) * (1.0 - rim);
      // a cream cut line hugging the piece, a soft pillow-orange glow just outside it
      gl_FragColor = vec4(mix(uInk, uCol, rim), (rim + halo * 0.75) * uA);
    }`,
  transparent: true, depthTest: false, depthWrite: false,
});
const rimQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), rimMat), rimCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
rimQuad.frustumCulled = false;
const _cc = new THREE.Color();
function installOutline(post) {
  const render = post.render.bind(post), R = H.renderer, S = H.scene;
  post.render = (time) => {
    render(time);
    if (OUTLINE.a < 0.01 || !OUTLINE.objs.length) return;
    R.getDrawingBufferSize(OUTLINE.size);
    const { x: w, y: h } = OUTLINE.size;
    if (!OUTLINE.rt || OUTLINE.rt.width !== w || OUTLINE.rt.height !== h) { OUTLINE.rt?.dispose(); OUTLINE.rt = new THREE.WebGLRenderTarget(w, h); }
    const bg = S.background, fog = S.fog, ov = S.overrideMaterial, su = R.shadowMap.autoUpdate, cm = H.camera.layers.mask, ca = R.getClearAlpha(); R.getClearColor(_cc);
    S.background = null; S.fog = null; S.overrideMaterial = maskMat; R.shadowMap.autoUpdate = false; H.camera.layers.set(OUTLINE_LAYER);
    R.setRenderTarget(OUTLINE.rt); R.setClearColor(0x000000, 1); R.clear(); R.render(S, H.camera);
    S.background = bg; S.fog = fog; S.overrideMaterial = ov; R.shadowMap.autoUpdate = su; H.camera.layers.mask = cm; R.setClearColor(_cc, ca);
    rimMat.uniforms.tMask.value = OUTLINE.rt.texture; rimMat.uniforms.uPx.value.set(R.getPixelRatio() / w, R.getPixelRatio() / h); rimMat.uniforms.uA.value = OUTLINE.a;
    R.setRenderTarget(null); const ac = R.autoClear; R.autoClear = false; R.render(rimQuad, rimCam); R.autoClear = ac;
  };
}
function outline(root) {
  for (const o of OUTLINE.objs) o.layers.disable(OUTLINE_LAYER);
  OUTLINE.objs = [];
  root?.traverse((o) => { if (o.isMesh && o.visible) { o.layers.enable(OUTLINE_LAYER); OUTLINE.objs.push(o); } });
}

// ---- pointer: drag to fly, hover and click on what is clickable ----------------------------------------------------
// The ray tests only the clickable pieces (a few dozen, not the whole village), at most once a frame.
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
let hovered = null, down = null, dragging = false, hoverReq = 0, lastMove = null;
function actAt(cx, cy) {
  const r = canvas.getBoundingClientRect();
  ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, H.camera);
  for (const hit of ray.intersectObjects(ACTS.map((a) => a.root), true)) {
    if (!hit.object.visible) continue;
    for (let o = hit.object; o; o = o.parent) if (o.userData.act) return o.userData.act;
  }
  return null;
}
// what a click on it does now: far away a content piece zooms in; zoomed in, its buttons work
const willZoom = (a) => a.zone && zoomed !== a.zone;
function setHover(a) {
  if (a === hovered) return;
  if (hovered) springTo(hovered.lean, 'x', hovered.base, { k: 120, c: 10 });
  hovered = a;
  if (a) springTo(a.lean, 'x', a.base + (willZoom(a) && a.zoneLean !== undefined ? a.zoneLean : a.amount), { k: 220, c: 12 });
  outline(a ? (willZoom(a) ? ZONES[a.zone].root : a.root) : null);
  canvas.style.cursor = a ? (willZoom(a) ? 'zoom-in' : 'pointer') : '';
}
canvas.addEventListener('pointerdown', (e) => {
  if (down) return;
  down = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, id: e.pointerId, t: performance.now() };
  canvas.setPointerCapture?.(e.pointerId);
  vel.x = vel.z = 0;
});
canvas.addEventListener('pointermove', (e) => {
  if (down && down.id === e.pointerId) {
    const dx = e.clientX - down.x, dy = e.clientY - down.y, now = performance.now();
    if (!dragging && Math.abs(e.clientX - down.sx) + Math.abs(e.clientY - down.sy) > 8) {
      dragging = true; document.documentElement.classList.add('village-dragging'); setHover(null); hint.dismiss();
      if (zoomed) zoom(null);
    }
    if (dragging) {
      // the ground under the pointer follows it: screen px to world units at the aim, the depth axis foreshortened
      const wpp = 2 * cur.dist * Math.tan(H.camera.fov * Math.PI / 360) / canvas.getBoundingClientRect().height, fk = 1 / Math.sin(cur.pitch * Math.PI / 180);
      const mx = -dx * wpp, mz = -dy * wpp * fk;
      aim.x += mx; aim.z += mz; clampAim();
      const ddt = Math.max(8, now - down.t) / 1000; vel.x = vel.x * 0.5 + (mx / ddt) * 0.5; vel.z = vel.z * 0.5 + (mz / ddt) * 0.5;
    }
    down.x = e.clientX; down.y = e.clientY; down.t = now;
    return;
  }
  if (e.pointerType !== 'mouse') return;
  lastMove = e;
  if (!hoverReq) hoverReq = requestAnimationFrame(() => { hoverReq = 0; if (lastMove && !down) setHover(actAt(lastMove.clientX, lastMove.clientY)); });
});
const release = (e) => {
  if (!down || down.id !== e.pointerId) return;
  const wasDrag = dragging, still = performance.now() - down.t > 90;
  down = null; dragging = false; document.documentElement.classList.remove('village-dragging');
  if (wasDrag) { if (still) vel.x = vel.z = 0; return; }   // a drag that stopped before letting go does not glide
  vel.x = vel.z = 0;
  const a = actAt(e.clientX, e.clientY);
  if (!a) { if (zoomed) zoom(null); return; }
  if (willZoom(a)) zoom(a.zone); else { if (zoomed && a.zone !== zoomed) zoom(null); a.click(); }
  hint.dismiss();
  hovered = null; if (e.pointerType === 'mouse') setHover(a); else outline(null);
};
canvas.addEventListener('pointerup', release);
canvas.addEventListener('pointercancel', (e) => { if (down && down.id === e.pointerId) { down = null; dragging = false; document.documentElement.classList.remove('village-dragging'); } });
canvas.addEventListener('pointerleave', () => { lastMove = null; if (!down) setHover(null); });
addEventListener('wheel', (e) => { if (!e.ctrlKey) e.preventDefault(); }, { passive: false });   // the page does not scroll

// a one-line hint, gone after the first drag or click
const hint = (() => {
  const el = document.querySelector('.village-hint');
  let gone = false;
  if (el) { el.hidden = false; setTimeout(() => el.classList.add('is-shown'), 1600); }
  return { dismiss() { if (gone || !el) return; gone = true; el.classList.remove('is-shown'); setTimeout(() => el.remove(), 700); } };
})();
flyTo(location.hash.slice(1) || 'hero', { replace: false });

// the little springs: hover leans, bubbles, wiggles
H.onStep((t, dt) => {
  for (let i = ANIMS.length - 1; i >= 0; i--) {
    const a = ANIMS[i];
    if (a.wig) { a.t += dt; const u = a.t / a.dur; a.wig.rotation.y = a.base + a.amp * Math.sin(u * Math.PI * 5) * (1 - u) * (1 - u); if (u >= 1) { a.wig.rotation.y = a.base; ANIMS.splice(i, 1); } continue; }
    // a newer spring on the same property replaces an older one
    if (ANIMS.some((b, j) => j > i && b.obj === a.obj && b.key === a.key)) { ANIMS.splice(i, 1); continue; }
    const x = a.obj[a.key]; a.v += (a.k * (a.to - x) - a.c * a.v) * dt; a.obj[a.key] = x + a.v * dt;
    if (Math.abs(a.to - a.obj[a.key]) < 1e-3 && Math.abs(a.v) < 1e-3) { a.obj[a.key] = a.to; ANIMS.splice(i, 1); a.done?.(); }
  }
});

H.cue(0.15, () => H.setOpen(true));
H.start();
if (REDUCED && window.__papercraft) { window.__papercraft.step(3); window.__papercraft.resume(); }
document.documentElement.classList.add('village-ready');
// for the page's tests: where a content piece is on screen (CSS px)
window.__village = { flyTo, aim, zoneScreen(name) { const p = zonePose(name), v = new THREE.Vector3(p.tx, p.ty, p.tz).project(H.camera), r = canvas.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; } };
