"use strict";
/* MY LIFE 2027 - My Journal prototype: decoration artwork, drawn in code (no external images). */
const PAL = { forest: "#354B3B", sage: "#87977A", sageL: "#A9B89B", cream: "#F4EBDD", beige: "#E9DDC9",
  gold: "#C99B50", goldD: "#A9792F", goldL: "#E3B96A", blush: "#D9B6A0", rose: "#B5655A", kraft: "#CDAE86",
  white: "#FFFFFF", ink: "#26342B" };
const KAPPA = 0.5523;

function xf(d, o) {
  o = o || {};
  const r = o.r || 0, cx = o.cx || 0, cy = o.cy || 0, s = o.s == null ? 1 : o.s, tx = o.tx || 0, ty = o.ty || 0;
  const a = r * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a);
  const tokens = d.match(/[MLCQZ]|-?\d*\.?\d+/g) || [];
  let out = "", pend = null;
  for (const t of tokens) {
    if (/[MLCQZ]/.test(t)) { out += t; continue; }
    const n = parseFloat(t);
    if (pend === null) { pend = n; continue; }
    const dx = (pend - cx) * s, dy = (n - cy) * s;
    out += (cx + dx * cos - dy * sin + tx).toFixed(2) + " " + (cy + dx * sin + dy * cos + ty).toFixed(2) + " ";
    pend = null;
  }
  return out.trim();
}

function ell(cx, cy, rx, ry, deg) {
  const k = KAPPA;
  const d = "M" + (cx - rx) + " " + cy +
    "C" + (cx - rx) + " " + (cy - k * ry) + " " + (cx - k * rx) + " " + (cy - ry) + " " + cx + " " + (cy - ry) +
    "C" + (cx + k * rx) + " " + (cy - ry) + " " + (cx + rx) + " " + (cy - k * ry) + " " + (cx + rx) + " " + cy +
    "C" + (cx + rx) + " " + (cy + k * ry) + " " + (cx + k * rx) + " " + (cy + ry) + " " + cx + " " + (cy + ry) +
    "C" + (cx - k * rx) + " " + (cy + ry) + " " + (cx - rx) + " " + (cy + k * ry) + " " + (cx - rx) + " " + cy + "Z";
  return deg ? xf(d, { r: deg, cx: cx, cy: cy }) : d;
}

function star(cx, cy, R, r, n, rot) {
  n = n || 5; rot = rot == null ? -90 : rot;
  let d = "";
  for (let i = 0; i < n * 2; i++) {
    const rad = (i % 2 ? r : R), a = (rot + i * 180 / n) * Math.PI / 180;
    d += (i ? "L" : "M") + (cx + rad * Math.cos(a)).toFixed(2) + " " + (cy + rad * Math.sin(a)).toFixed(2);
  }
  return d + "Z";
}

function rrect(x, y, w, h, r) {
  return "M" + (x + r) + " " + y + "L" + (x + w - r) + " " + y + "Q" + (x + w) + " " + y + " " + (x + w) + " " + (y + r) +
    "L" + (x + w) + " " + (y + h - r) + "Q" + (x + w) + " " + (y + h) + " " + (x + w - r) + " " + (y + h) +
    "L" + (x + r) + " " + (y + h) + "Q" + x + " " + (y + h) + " " + x + " " + (y + h - r) +
    "L" + x + " " + (y + r) + "Q" + x + " " + y + " " + (x + r) + " " + y + "Z";
}

const P = (d, f, s, w, extra) => Object.assign({ d: d, f: f || null, s: s || null, w: w || 0 }, extra || {});
const LEAF = "M50 95C18 72 18 30 50 5C82 30 82 72 50 95Z";
const NL = "M0 0C10 -8 26 -9 40 0C26 9 10 8 0 0Z";
const HEART = "M50 88C10 58 12 22 32 18C42 16 50 24 50 30C50 24 58 16 68 18C88 22 90 58 50 88Z";
const nl = (angle, s, tx, ty, fill) => P(xf(NL, { r: angle, s: s, tx: tx, ty: ty }), fill, null, 0);

function daisy(cx, cy, sc, petal) {
  sc = sc || 1; petal = petal || PAL.cream;
  const parts = [];
  for (let i = 0; i < 10; i++) parts.push(P(xf(ell(cx, cy - 25 * sc, 8 * sc, 18 * sc), { r: i * 36, cx: cx, cy: cy }), petal, "#D8CBB0", 1.5 * sc));
  parts.push(P(ell(cx, cy, 10 * sc, 10 * sc), PAL.gold, PAL.goldD, 2 * sc));
  return parts;
}
function bloom(cx, cy, sc) {
  sc = sc || 1;
  const parts = [];
  for (let i = 0; i < 5; i++) parts.push(P(xf(ell(cx, cy - 24 * sc, 14 * sc, 24 * sc), { r: i * 72, cx: cx, cy: cy }), PAL.blush, PAL.rose, 2 * sc));
  parts.push(P(ell(cx, cy, 9 * sc, 9 * sc), PAL.gold, PAL.goldD, 1.5 * sc));
  return parts;
}
function goldBloom(cx, cy, sc) {
  sc = sc || 1;
  const parts = [];
  for (let i = 0; i < 16; i++) parts.push(P(xf(ell(cx, cy - 27 * sc, 5 * sc, 17 * sc), { r: i * 22.5, cx: cx, cy: cy }), PAL.goldL, PAL.goldD, 1 * sc));
  parts.push(P(ell(cx, cy, 15 * sc, 15 * sc), PAL.forest, PAL.goldD, 2 * sc));
  return parts;
}
function rose(cx, cy, sc) {
  sc = sc || 1;
  return [
    P(ell(cx, cy, 36 * sc, 32 * sc), PAL.blush, PAL.rose, 2 * sc),
    P(ell(cx, cy, 25 * sc, 22 * sc), "#E8C9B8", PAL.rose, 2 * sc),
    P(ell(cx, cy, 14 * sc, 12 * sc), PAL.blush, PAL.rose, 2 * sc),
    P(xf("M50 50C54 46 58 50 54 55C48 60 40 52 44 44C50 36 62 42 60 54", { cx: 50, cy: 50, s: sc, tx: cx - 50, ty: cy - 50 }), null, PAL.rose, 2 * sc)
  ];
}
function leafParts(fill) {
  return [P(LEAF, fill, PAL.forest, 2), P("M50 92L50 14", null, PAL.forest, 2),
    P("M50 72L33 54M50 72L67 54M50 50L36 34M50 50L64 34", null, PAL.forest, 1.5)];
}
function fern() {
  const parts = [P("M50 98C50 70 50 40 54 6", null, PAL.forest, 3)];
  for (let i = 0; i < 10; i++) {
    const y = 92 - i * 8.6, s = 0.95 - i * 0.06, x = 50 + (i / 10) * 3;
    parts.push(nl(200, s, x, y, i % 2 ? PAL.sage : PAL.sageL));
    parts.push(nl(-20, s, x, y, i % 2 ? PAL.sageL : PAL.sage));
  }
  parts.push(P(xf(LEAF, { r: 4, cx: 50, cy: 95, s: 0.16, tx: 4, ty: -85 }), PAL.sage, null, 0));
  return parts;
}
function eucalyptus() {
  const parts = [P("M50 98C47 70 53 40 50 14", null, PAL.forest, 3)];
  for (let i = 0; i < 6; i++) {
    const y = 88 - i * 12;
    parts.push(P(ell(35, y, 12, 10, -20), i % 2 ? PAL.sage : PAL.sageL, "#6F8264", 1.5));
    parts.push(P(ell(65, y - 6, 12, 10, 20), i % 2 ? PAL.sageL : PAL.sage, "#6F8264", 1.5));
  }
  parts.push(P(ell(50, 10, 8, 11), PAL.sage, "#6F8264", 1.5));
  return parts;
}
function olive() {
  const parts = [P("M10 92C30 72 55 45 92 12", null, PAL.forest, 3)];
  for (let i = 1; i < 9; i++) {
    const t = i / 9, x = 10 + 82 * t, y = 92 - 80 * t;
    parts.push(nl(-88, 0.62, x, y, PAL.sage));
    parts.push(nl(-6, 0.62, x, y, PAL.sageL));
  }
  parts.push(P(ell(60, 48, 3.5, 4.5), PAL.forest, null, 0), P(ell(34, 70, 3.5, 4.5), PAL.forest, null, 0));
  return parts;
}
function wreath() {
  const parts = [P(ell(50, 50, 36, 36), null, PAL.sage, 2)];
  for (let i = 0; i < 18; i++) {
    const th = i * 20, rad = th * Math.PI / 180, px = 50 + 36 * Math.cos(rad), py = 50 + 36 * Math.sin(rad);
    parts.push(nl(th + 90 + (i % 2 ? 28 : -28), 0.62, px, py, i % 2 ? PAL.sage : PAL.sageL));
  }
  for (let i = 0; i < 6; i++) {
    const rad = (i * 60 + 10) * Math.PI / 180;
    parts.push(P(ell(50 + 36 * Math.cos(rad), 50 + 36 * Math.sin(rad), 3.2, 3.2), PAL.gold, PAL.goldD, 1));
  }
  return parts;
}
function bouquet() {
  return [].concat(
    [P("M50 105C44 80 36 58 25 38", null, PAL.sage, 3), P("M50 105C50 80 50 50 52 24", null, PAL.sage, 3), P("M50 105C56 82 66 62 77 40", null, PAL.sage, 3)],
    [nl(-50, 0.5, 48, 92, PAL.sage), nl(-130, 0.5, 52, 84, PAL.sageL)],
    daisy(25, 34, 0.4), bloom(52, 19, 0.4), goldBloom(77, 36, 0.36));
}
function bow(main, dark) {
  return [
    P("M46 58L32 98L45 90L50 104L55 62Z", dark, null, 0), P("M54 58L68 98L55 90L50 104L45 62Z", main, dark, 1.5),
    P("M50 50C30 14 4 18 8 46C10 70 36 66 50 50Z", main, dark, 2), P("M50 50C70 14 96 18 92 46C90 70 64 66 50 50Z", main, dark, 2),
    P("M50 50C34 32 22 32 18 42", null, dark, 1.2), P("M50 50C66 32 78 32 82 42", null, dark, 1.2),
    P(ell(50, 52, 9, 11), dark, null, 0)];
}
function banner(main, dark) {
  return [P("M0 14L28 14L28 50L0 50L12 32Z", dark, null, 0), P("M120 14L92 14L92 50L120 50L108 32Z", dark, null, 0),
    P("M20 42L28 50L28 42Z", "rgba(0,0,0,0.25)", null, 0), P("M100 42L92 50L92 42Z", "rgba(0,0,0,0.25)", null, 0),
    P("M20 6L100 6L100 42L20 42Z", main, PAL.goldD, 1.5)];
}
function tape(fill, pattern, id) {
  const base = P("M0 0L100 0L97 4L100 8L97 12L100 16L97 20L100 24L0 24L3 20L0 16L3 12L0 8L3 4Z", fill, null, 0, { o: 0.9 });
  const parts = [base];
  if (pattern === "stripes") for (let x = 14; x < 100; x += 14) parts.push(P("M" + x + " 0L" + (x - 10) + " 24", null, "#FFFFFF", 3, { o: 0.4 }));
  if (pattern === "dots") for (let x = 10; x < 96; x += 14) parts.push(P(ell(x, 12, 2.6, 2.6), "#FFFFFF", null, 0, { o: 0.6 }));
  if (pattern === "dash") for (let x = 10; x < 92; x += 16) parts.push(P("M" + x + " 12L" + (x + 8) + " 12", null, PAL.goldD, 2.2, { o: 0.9 }));
  if (pattern === "grid") { parts.push(P("M0 8L100 8M0 16L100 16", null, "#FFFFFF", 1.4, { o: 0.45 })); for (let x = 16; x < 100; x += 16) parts.push(P("M" + x + " 0L" + x + " 24", null, "#FFFFFF", 1.4, { o: 0.45 })); }
  return parts;
}
function spiral() {
  let d = "";
  for (let i = 0; i <= 70; i++) {
    const a = i * 0.28, r = 2 + a * 3.1;
    d += (i ? "L" : "M") + (50 + r * Math.cos(a)).toFixed(1) + " " + (50 + r * Math.sin(a)).toFixed(1);
  }
  return d;
}
function lines(n, x0, y0, step, w, extra) {
  let d = "";
  for (let i = 0; i < n; i++) d += "M" + x0 + " " + (y0 + i * step) + "L" + (x0 + w) + " " + (y0 + i * step);
  return d;
}
function tornBottom(y) {
  const pts = [[98, y], [92, y + 4], [86, y - 1], [78, y + 5], [70, y], [62, y + 6], [54, y + 1], [46, y + 7], [38, y + 1], [30, y + 6], [22, y], [14, y + 5], [8, y], [2, y + 3]];
  return pts.map(p => "L" + p[0] + " " + p[1]).join("");
}
function corner(x, y, sx, sy) {
  return "M" + x + " " + (y + 24 * sy) + "L" + x + " " + y + "L" + (x + 24 * sx) + " " + y;
}

const ART = [
  { cat: "Flowers", id: "daisy", name: "Daisy", w: 100, h: 100, parts: daisy(50, 50, 1) },
  { cat: "Flowers", id: "bloom", name: "Blush bloom", w: 100, h: 100, parts: bloom(50, 50, 1) },
  { cat: "Flowers", id: "goldbloom", name: "Gold bloom", w: 100, h: 100, parts: goldBloom(50, 50, 1) },
  { cat: "Flowers", id: "rose", name: "Garden rose", w: 100, h: 100, parts: rose(50, 50, 1) },
  { cat: "Flowers", id: "tulip", name: "Tulip", w: 100, h: 100, parts: [
    P("M50 96C50 76 50 60 50 48", null, PAL.sage, 4), P("M50 82C34 80 26 70 24 58C38 60 48 68 50 82Z", PAL.sage, PAL.forest, 1.5),
    P("M50 76C64 74 72 66 74 54C62 56 52 62 50 76Z", PAL.sageL, PAL.forest, 1.5),
    P("M30 48C28 28 38 14 50 10C62 14 72 28 70 48C62 56 38 56 30 48Z", PAL.blush, PAL.rose, 2),
    P("M50 10C44 24 44 40 50 54M50 10C56 24 56 40 50 54", null, PAL.rose, 1.5)] },
  { cat: "Leaves", id: "leaf", name: "Leaf", w: 100, h: 100, parts: leafParts(PAL.sage) },
  { cat: "Leaves", id: "leafgold", name: "Gold leaf", w: 100, h: 100, parts: leafParts(PAL.goldL) },
  { cat: "Leaves", id: "leafpair", name: "Leaf pair", w: 100, h: 100, parts: [].concat(
    [P("M50 98L50 56", null, PAL.forest, 3)],
    [P(xf(LEAF, { r: -35, cx: 50, cy: 95, s: 0.62, ty: -8 }), PAL.sage, PAL.forest, 1.5), P(xf(LEAF, { r: 35, cx: 50, cy: 95, s: 0.62, ty: -8 }), PAL.sageL, PAL.forest, 1.5)]) },
  { cat: "Leaves", id: "eucalyptus", name: "Eucalyptus", w: 100, h: 100, parts: eucalyptus() },
  { cat: "Leaves", id: "fern", name: "Fern", w: 100, h: 100, parts: fern() },
  { cat: "Stars", id: "star", name: "Gold star", w: 100, h: 100, parts: [P(star(50, 53, 44, 18), PAL.gold, PAL.goldD, 2.5)] },
  { cat: "Stars", id: "starline", name: "Star outline", w: 100, h: 100, parts: [P(star(50, 53, 44, 18), null, PAL.gold, 3.5)] },
  { cat: "Stars", id: "sparkle", name: "Sparkle", w: 100, h: 100, parts: [P("M50 4C54 34 66 46 96 50C66 54 54 66 50 96C46 66 34 54 4 50C34 46 46 34 50 4Z", PAL.gold, PAL.goldD, 2)] },
  { cat: "Stars", id: "cluster", name: "Star trio", w: 100, h: 100, parts: [P(star(28, 66, 22, 9), PAL.gold, PAL.goldD, 2), P(star(66, 36, 28, 11), PAL.goldL, PAL.goldD, 2), P(star(76, 80, 15, 6), PAL.cream, PAL.goldD, 2)] },
  { cat: "Stars", id: "burst", name: "Burst", w: 100, h: 100, parts: [P(star(50, 50, 46, 32, 12), PAL.cream, PAL.gold, 2.5), P(ell(50, 50, 16, 16), PAL.gold, PAL.goldD, 1.5)] },
  { cat: "Hearts", id: "heart", name: "Blush heart", w: 100, h: 100, parts: [P(HEART, PAL.blush, PAL.rose, 2.5)] },
  { cat: "Hearts", id: "heartgold", name: "Gold heart", w: 100, h: 100, parts: [P(HEART, null, PAL.gold, 4)] },
  { cat: "Hearts", id: "heartsage", name: "Sage heart", w: 100, h: 100, parts: [P(HEART, PAL.sage, PAL.forest, 2.5), P("M30 34C34 28 40 26 44 28", null, PAL.cream, 3)] },
  { cat: "Hearts", id: "hearts3", name: "Heart trio", w: 100, h: 100, parts: [
    P(xf(HEART, { r: -14, cx: 50, cy: 50, s: 0.5, tx: -20, ty: 14 }), PAL.blush, PAL.rose, 2),
    P(xf(HEART, { r: 10, cx: 50, cy: 50, s: 0.62, tx: 14, ty: -12 }), PAL.rose, PAL.rose, 2),
    P(xf(HEART, { r: 4, cx: 50, cy: 50, s: 0.34, tx: 24, ty: 32 }), PAL.gold, PAL.goldD, 2)] },
  { cat: "Ribbons", id: "bowforest", name: "Forest bow", w: 100, h: 106, parts: bow(PAL.forest, "#26382C") },
  { cat: "Ribbons", id: "bowblush", name: "Blush bow", w: 100, h: 106, parts: bow(PAL.blush, PAL.rose) },
  { cat: "Ribbons", id: "bowgold", name: "Gold bow", w: 100, h: 106, parts: bow(PAL.goldL, PAL.goldD) },
  { cat: "Ribbons", id: "bannercream", name: "Banner", w: 120, h: 60, parts: banner(PAL.cream, PAL.beige) },
  { cat: "Ribbons", id: "bannerforest", name: "Forest banner", w: 120, h: 60, parts: banner(PAL.sage, PAL.forest) },
  { cat: "Ribbons", id: "curl", name: "Ribbon curl", w: 100, h: 100, parts: [P("M5 60C25 20 45 20 55 50C65 80 85 80 95 40L95 55C85 95 62 95 50 62C40 36 28 36 5 78Z", PAL.goldL, PAL.goldD, 2)] },
  { cat: "Doodles", id: "squiggle", name: "Squiggle", w: 100, h: 60, parts: [P("M5 30C15 10 25 50 35 30C45 10 55 50 65 30C75 10 85 50 95 30", null, PAL.gold, 4)] },
  { cat: "Doodles", id: "arrow", name: "Arrow", w: 100, h: 100, parts: [P("M10 78C30 22 62 20 86 54", null, PAL.forest, 3.5), P("M72 52L87 56L84 40", null, PAL.forest, 3.5)] },
  { cat: "Doodles", id: "spiral", name: "Spiral", w: 100, h: 100, parts: [P(spiral(), null, PAL.sage, 3)] },
  { cat: "Doodles", id: "scribble", name: "Scribble ring", w: 100, h: 100, parts: [P("M50 8C85 8 95 50 80 78C60 98 15 90 8 55C2 22 35 5 62 12C80 18 90 30 90 40", null, PAL.gold, 3.5)] },
  { cat: "Doodles", id: "sun", name: "Sun", w: 100, h: 100, parts: [P(ell(50, 50, 16, 16), null, PAL.gold, 3.5), P("M50 10L50 24M50 76L50 90M10 50L24 50M76 50L90 50M22 22L32 32M68 68L78 78M78 22L68 32M32 68L22 78", null, PAL.gold, 3.5)] },
  { cat: "Doodles", id: "check", name: "Check mark", w: 100, h: 100, parts: [P("M14 54C26 62 34 72 40 82C52 54 70 30 90 14", null, PAL.forest, 6)] },
  { cat: "Doodles", id: "swirl", name: "Swirl", w: 100, h: 60, parts: [P("M6 40C20 6 40 6 40 30C40 50 22 48 28 34C34 20 60 22 66 38C72 54 88 46 94 22", null, PAL.sage, 3.5)] },
  { cat: "Doodles", id: "flowerline", name: "Line flower", w: 100, h: 100, parts: [P(ell(50, 36, 7, 7), null, PAL.forest, 2.5), P(xf(ell(50, 18, 6, 11), { r: 0, cx: 50, cy: 36 }) + xf(ell(50, 18, 6, 11), { r: 72, cx: 50, cy: 36 }) + xf(ell(50, 18, 6, 11), { r: 144, cx: 50, cy: 36 }) + xf(ell(50, 18, 6, 11), { r: 216, cx: 50, cy: 36 }) + xf(ell(50, 18, 6, 11), { r: 288, cx: 50, cy: 36 }), null, PAL.forest, 2.5), P("M50 58C50 74 48 86 50 96", null, PAL.forest, 2.5), P("M50 80C60 76 66 70 66 62C58 64 52 70 50 80Z", null, PAL.forest, 2.5)] },
  { cat: "Botanical", id: "olive", name: "Olive branch", w: 100, h: 100, parts: olive() },
  { cat: "Botanical", id: "wreath", name: "Leaf wreath", w: 100, h: 100, parts: wreath() },
  { cat: "Botanical", id: "bouquet", name: "Wild bouquet", w: 100, h: 110, parts: bouquet() },
  { cat: "Botanical", id: "fern2", name: "Fern frond", w: 100, h: 100, parts: fern() },
  { cat: "Botanical", id: "euc2", name: "Eucalyptus sprig", w: 100, h: 100, parts: eucalyptus() },
  { cat: "Washi tape", id: "tapegold", name: "Gold stripes", w: 100, h: 24, parts: tape(PAL.goldL, "stripes") },
  { cat: "Washi tape", id: "tapesage", name: "Sage dots", w: 100, h: 24, parts: tape(PAL.sage, "dots") },
  { cat: "Washi tape", id: "tapeblush", name: "Blush grid", w: 100, h: 24, parts: tape(PAL.blush, "grid") },
  { cat: "Washi tape", id: "tapeforest", name: "Forest dots", w: 100, h: 24, parts: tape(PAL.forest, "dots") },
  { cat: "Washi tape", id: "tapecream", name: "Cream dash", w: 100, h: 24, parts: tape(PAL.cream, "dash") },
  { cat: "Paper", id: "kraft", name: "Kraft scrap", w: 100, h: 114, sh: 1, parts: [
    P("M2 2L98 2L98 104" + tornBottom(104) + "L2 104Z", PAL.kraft, "#B8946A", 1),
    P(ell(20, 30, 1.4, 1.4) + ell(70, 20, 1.2, 1.2) + ell(50, 60, 1.5, 1.5) + ell(82, 78, 1.2, 1.2) + ell(26, 84, 1.3, 1.3), "#A9855A", null, 0)] },
  { cat: "Paper", id: "lined", name: "Lined scrap", w: 100, h: 110, sh: 1, parts: [
    P("M2 2L98 2L98 108L2 108Z", "#FFFDF6", PAL.beige, 1.5), P(lines(8, 8, 22, 12, 84), null, PAL.gold, 1, { o: 0.55 }),
    P("M16 2L16 108", null, PAL.rose, 1, { o: 0.5 })] },
  { cat: "Paper", id: "card", name: "Index card", w: 120, h: 80, sh: 1, parts: [
    P(rrect(2, 2, 116, 76, 5), PAL.cream, PAL.beige, 1.5), P("M10 20L110 20", null, PAL.rose, 1.2, { o: 0.6 }), P(lines(4, 10, 34, 11, 100), null, PAL.sage, 1, { o: 0.6 })] },
  { cat: "Paper", id: "sagepaper", name: "Sage paper", w: 100, h: 110, sh: 1, parts: [
    P("M2 4L10 2L22 4L34 2L46 4L58 2L70 4L82 2L98 4L96 106L84 108L70 106L56 108L42 106L28 108L14 106L2 108Z", "#DCE4D0", PAL.sage, 1.2), P(lines(3, 14, 30, 22, 72), null, PAL.sage, 1, { o: 0.5 })] },
  { cat: "Paper", id: "tag", name: "Gift tag", w: 80, h: 110, sh: 1, parts: [
    P("M2 24L22 4L78 4L78 108L2 108Z", PAL.cream, PAL.gold, 2), P(ell(22, 24, 4.5, 4.5), PAL.beige, PAL.gold, 1.5), P("M22 20C20 8 10 2 4 2", null, PAL.gold, 1.5)] },
  { cat: "Paper", id: "news", name: "Clipping", w: 100, h: 110, sh: 1, parts: [
    P("M2 2L98 2L98 108L2 108Z", "#E8E2D2", "#BDB5A0", 1.2), P("M8 14L92 14", null, "#4A4A4A", 5), P("M8 24L92 24", null, "#4A4A4A", 1),
    P(lines(5, 8, 36, 6, 40) + lines(5, 54, 36, 6, 38) + lines(5, 8, 72, 6, 84), null, "#8A8576", 1.8)] },
  { cat: "Frames", id: "polaroid", name: "Polaroid", w: 100, h: 120, sh: 1, parts: [
    P("M0 0L100 0L100 120L0 120ZM8 8L8 92L92 92L92 8Z", PAL.white, PAL.beige, 1, { e: 1 })] },
  { cat: "Frames", id: "gold2", name: "Gold frame", w: 100, h: 100, parts: [P("M4 4L96 4L96 96L4 96Z", null, PAL.gold, 3.5), P("M11 11L89 11L89 89L11 89Z", null, PAL.gold, 1.5)] },
  { cat: "Frames", id: "corners", name: "Gold corners", w: 100, h: 100, parts: [P(corner(4, 4, 1, 1) + corner(96, 4, -1, 1) + corner(96, 96, -1, -1) + corner(4, 96, 1, -1), null, PAL.gold, 3.5)] },
  { cat: "Frames", id: "arch", name: "Arch", w: 100, h: 100, parts: [P("M10 98L10 46C10 8 90 8 90 46L90 98Z", null, PAL.gold, 3.5), P("M18 98L18 46C18 18 82 18 82 46L82 98Z", null, PAL.sage, 1.5)] },
  { cat: "Frames", id: "ring", name: "Round frame", w: 100, h: 100, parts: [P(ell(50, 50, 46, 46), null, PAL.gold, 3.5), P(ell(50, 50, 40, 40), null, PAL.gold, 1.2)] },
  { cat: "Frames", id: "leafframe", name: "Leaf corners", w: 100, h: 100, parts: [P(rrect(6, 6, 88, 88, 8), null, PAL.sage, 2.5),
    nl(10, 0.9, 4, 14, PAL.sage), nl(100, 0.9, 94, 6, PAL.sageL), nl(190, 0.9, 96, 86, PAL.sage), nl(280, 0.9, 6, 94, PAL.sageL)] }
];

const CATS = ["Flowers", "Leaves", "Stars", "Hearts", "Ribbons", "Doodles", "Botanical", "Washi tape", "Paper", "Frames"];

function artSVG(a) {
  const body = a.parts.map(p => '<path d="' + p.d + '" fill="' + (p.f || "none") + '" stroke="' + (p.s || "none") +
    '" stroke-width="' + (p.w || 0) + '" stroke-linecap="round" stroke-linejoin="round"' + (p.e ? ' fill-rule="evenodd"' : "") +
    (p.o != null ? ' opacity="' + p.o + '"' : "") + "/>").join("");
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 ' + (a.w + 12) + " " + (a.h + 12) + '">' + body + "</svg>";
}

const EMOJIS = ["\uD83C\uDF38", "\uD83C\uDF3C", "\uD83C\uDF37", "\uD83C\uDF39", "\uD83C\uDF3F", "\uD83C\uDF43", "\uD83C\uDF42", "\uD83C\uDF3B", "\uD83E\uDEB4", "\uD83C\uDF3E", "\uD83C\uDF40", "\uD83C\uDF19",
  "\u2600\uFE0F", "\u2B50", "\u2728", "\uD83D\uDC9B", "\uD83E\uDD0D", "\uD83E\uDDE1", "\uD83D\uDC9A", "\uD83E\uDD8B", "\uD83D\uDC1D", "\uD83D\uDC1E", "\u2615", "\uD83C\uDF75",
  "\uD83C\uDF70", "\uD83C\uDF53", "\uD83C\uDF4B", "\uD83C\uDF4A", "\uD83C\uDF4E", "\uD83D\uDCDA", "\u270F\uFE0F", "\uD83D\uDCF7", "\uD83C\uDF80", "\uD83D\uDD6F\uFE0F", "\uD83C\uDFE1", "\uD83C\uDF08",
  "\u2601\uFE0F", "\uD83C\uDFB5", "\uD83D\uDC8C", "\uD83C\uDF81", "\uD83D\uDD4A\uFE0F", "\uD83E\uDEB6", "\uD83C\uDF3A", "\uD83C\uDF6F", "\uD83E\uDD50", "\uD83E\uDDFA", "\uD83D\uDC51", "\uD83E\uDD0E"];

const BGS = [["lined", "Lined paper"], ["cream", "Cream"], ["dots", "Dot grid"], ["grid", "Grid"], ["botanical", "Botanical"], ["sage", "Sage linen"],
  ["blush", "Blush"], ["kraft", "Kraft"], ["gold", "Golden"], ["forest", "Forest"], ["news", "Newspaper"]];
