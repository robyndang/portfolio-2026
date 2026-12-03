// Generates assets/img/topo.svg — a topographic map background for the homepage.
//
//   node tools/generate-topo.mjs
//
// The terrain is built so that along the route (index.html #route-path) the ground height equals
// the Elevation Graph profile (script.js ELEV_D, 20 m → 2,408 m), with procedural relief, lakes and
// streams away from the trail. Contours every 20 m, index contours every 100 m. No labels.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(ROOT, 'index.html'), 'utf8');
const js = readFileSync(join(ROOT, 'script.js'), 'utf8');

/* ---------------- Map extent (canvas px; the 1440px canvas sits at x 0 → 1440) ---------------- */
const X0 = -400, X1 = 1840, Y0 = 0, Y1 = 5700;
const CELL = 8;
const ROUTE_ORIGIN = { x: 45.284, y: 994.874 };
// Must match script.js: scroll states (route distance from the top) ↔ Elevation Graph handle x
const S_STATE_PTS = [[144.617, 996.719], [144.617, 996.719], [152.996, 3433.813], [216.496, 4077.479]];
const X_STATES = [0, 0.04, 78.35, 112.26, 201.69];
const X_MAX = 201.69, START_ELEV = 20, MAX_ELEV = 2408;

/* ---------------- Seeded noise ---------------- */
let seed = 20261112;
const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const PERM = Array.from({ length: 512 }, () => 0);
{ const p = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) PERM[i] = p[i & 255]; }
const GRAD = Array.from({ length: 256 }, (_, i) => { const a = (i / 256) * Math.PI * 2; return [Math.cos(a), Math.sin(a)]; });
const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smoothstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function perlin(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const g = (ix, iy, dx, dy) => { const G = GRAD[PERM[(PERM[ix & 255] + iy) & 511] & 255]; return G[0] * dx + G[1] * dy; };
  const u = fade(xf), v = fade(yf);
  return lerp(lerp(g(xi, yi, xf, yf), g(xi + 1, yi, xf - 1, yf), u), lerp(g(xi, yi + 1, xf, yf - 1), g(xi + 1, yi + 1, xf - 1, yf - 1), u), v) * 1.4;
}
const fbm = (x, y, oct = 5) => { let s = 0, a = 1, f = 1, n = 0; for (let i = 0; i < oct; i++) { s += a * perlin(x * f + i * 17.3, y * f - i * 9.1); n += a; a *= 0.5; f *= 2.03; } return s / n; };

/* ---------------- SVG path (absolute M/L/H/V/C only) → polyline ---------------- */
function flatten(d) {
  const tok = d.match(/[MLHVCZ]|-?\d*\.?\d+(?:e-?\d+)?/gi);
  const pts = []; let i = 0, cmd = '', cx = 0, cy = 0;
  const num = () => parseFloat(tok[i++]);
  while (i < tok.length) {
    if (/[A-Za-z]/.test(tok[i])) cmd = tok[i++];
    if (cmd === 'M' || cmd === 'L') { cx = num(); cy = num(); pts.push([cx, cy]); }
    else if (cmd === 'H') { cx = num(); pts.push([cx, cy]); }
    else if (cmd === 'V') { cy = num(); pts.push([cx, cy]); }
    else if (cmd === 'C') {
      const x1 = num(), y1 = num(), x2 = num(), y2 = num(), x = num(), y = num();
      for (let k = 1; k <= 24; k++) {
        const t = k / 24, m = 1 - t;
        pts.push([m * m * m * cx + 3 * m * m * t * x1 + 3 * m * t * t * x2 + t * t * t * x, m * m * m * cy + 3 * m * m * t * y1 + 3 * m * t * t * y2 + t * t * t * y]);
      }
      cx = x; cy = y;
    } else if (/z/i.test(cmd)) { /* closed shape — not used */ } else throw new Error('Unsupported path command ' + cmd);
  }
  return pts;
}
function resample(pts, step) {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const L = cum[cum.length - 1], out = [];
  let j = 0;
  for (let s = 0; s <= L; s += step) {
    while (cum[j + 1] < s) j++;
    const t = (s - cum[j]) / ((cum[j + 1] - cum[j]) || 1);
    out.push([lerp(pts[j][0], pts[j + 1][0], t), lerp(pts[j][1], pts[j + 1][1], t)]);
  }
  return { L, pts: out };
}

/* ---------------- Elevation profile (same derivation as script.js) ---------------- */
const ELEV_D = js.match(/const ELEV_D = '([^']+)'/)[1];
const elevPts = flatten(ELEV_D).sort((a, b) => a[0] - b[0]);
const yAt = (sx) => { let j = elevPts.findIndex((p) => p[0] >= sx); if (j <= 0) return elevPts[Math.max(0, j)][1]; const a = elevPts[j - 1], b = elevPts[j]; return lerp(a[1], b[1], (sx - a[0]) / ((b[0] - a[0]) || 1)); };
const yBase = elevPts[0][1];
const rawH = []; for (let i = 0; i <= 400; i++) rawH.push(yBase - yAt((X_MAX * i) / 400 + 0.667));
const topH = Math.max(...rawH);
const elevAtX = (x) => { const f = clamp(x / X_MAX, 0, 1) * 400, i = Math.min(399, Math.floor(f)); return START_ELEV + (MAX_ELEV - START_ELEV) * clamp(lerp(rawH[i], rawH[i + 1], f - i) / topH, 0, 1); };

/* ---------------- Route samples with ground elevation ---------------- */
const routeD = html.match(/id="route-path"[^>]*\sd="([^"]+)"/)[1];
const { L, pts: rp } = resample(flatten(routeD).reverse(), 2); // top → bottom, s = index·2
const route = rp.map(([x, y]) => [x + ROUTE_ORIGIN.x, y + ROUTE_ORIGIN.y]);
const nearestS = (x, y) => { let b = 0, bd = Infinity; route.forEach((p, i) => { const d = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (d < bd) { bd = d; b = i; } }); return b * 2; };
const S_STATES = [...S_STATE_PTS.map(([x, y]) => nearestS(x, y)), L];
for (let i = 1; i < S_STATES.length; i++) S_STATES[i] = Math.max(S_STATES[i], S_STATES[i - 1] + 1); // as script.js (Start and Work share the Work pin)
const xForS = (s) => { for (let i = 0; i < 4; i++) if (s <= S_STATES[i + 1]) return lerp(X_STATES[i], X_STATES[i + 1], clamp((s - S_STATES[i]) / (S_STATES[i + 1] - S_STATES[i]), 0, 1)); return X_MAX; };
const routeE = route.map((_, i) => elevAtX(xForS(i * 2)));
const coarse = route.filter((_, i) => i % 4 === 0).map((p, k) => [p[0], p[1], routeE[k * 4]]);

/* ---------------- Lakes (kept well clear of the trail) ---------------- */
const distToRoute = (x, y) => { let bd = Infinity; for (const p of coarse) { const d = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (d < bd) bd = d; } return Math.sqrt(bd); };
const LAKE_CANDIDATES = [
  [1640, 430, 78], [1500, 1520, 52], [-150, 1150, 74], [1560, 2900, 66], [-210, 3650, 92], [1470, 4180, 58],
  [1700, 2150, 60], [-60, 520, 46], [-260, 2500, 64],
  // more water: tarns and ponds where they show — the hero, the gutters either side of the cards, the footer
  [430, 210, 54], [880, 120, 40], [160, 330, 30], [1080, 380, 34], [1420, 860, 44], [1395, 1210, 26],
  [30, 1450, 36], [300, 1270, 24], [-40, 1900, 50], [1430, 2440, 40], [1395, 3350, 46], [20, 3020, 34],
  [-110, 4180, 70], [360, 4560, 52], [760, 4620, 40], [1290, 4600, 44], [1780, 3250, 80], [1750, 1000, 66],
  [-330, 300, 70], [-330, 4400, 60], [1800, 4500, 70], [610, 3820, 60], [900, 2350, 70],
  // the longer page (Figma 508:186892 runs to 5510px)
  [-200, 5000, 72], [1500, 4950, 60], [320, 5560, 50], [1320, 5600, 52], [1760, 5300, 70], [-320, 5450, 60], [700, 5150, 44],
];
const lakes = LAKE_CANDIDATES.filter(([x, y, r]) => distToRoute(x, y) > r * 1.8 + 60);

/* ---------------- Height field ---------------- */
const NX = Math.ceil((X1 - X0) / CELL) + 1, NY = Math.ceil((Y1 - Y0) / CELL) + 1;
const H = new Float32Array(NX * NY), W = new Float32Array(NX * NY);
function baseHeight(x, y) {
  // Ground follows the trail's elevation (inverse-distance blend of nearby route heights)…
  let sw = 0, se = 0, dmin = Infinity;
  for (const [rx, ry, re] of coarse) {
    const d2 = (rx - x) ** 2 + (ry - y) ** 2; if (d2 < dmin) dmin = d2;
    const w = 1 / Math.pow(d2 + 160, 2.2); sw += w; se += w * re; // tight: the trail sits on its own contour
  }
  const d = Math.sqrt(dmin);
  // …and gains its own ridges and valleys the further it gets from it.
  const n = fbm(x / 520, y / 520) * 0.75 + fbm(x / 170 + 40, y / 170 - 12, 3) * 0.25;
  const ridge = 1 - Math.abs(fbm(x / 900 - 7, y / 900 + 3, 3)) * 2;
  const amp = 760 * smoothstep(18, 380, d);
  return clamp(se / sw + amp * (n + 0.35 * ridge), -40, 2900);
}
for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
  const x = X0 + i * CELL, y = Y0 + j * CELL;
  let h = baseHeight(x, y), water = -1;
  for (const [lx, ly, r] of lakes) {
    const ang = Math.atan2(y - ly, x - lx);
    const reff = r * (1 + 0.32 * fbm(Math.cos(ang) * 1.3 + lx, Math.sin(ang) * 1.3 + ly, 3));
    const dd = Math.hypot(x - lx, y - ly);
    const level = baseHeight(lx, ly) - 50;
    h = lerp(h, level, 1 - smoothstep(reff * 0.9, reff * 2.6, dd));
    water = Math.max(water, 1 - dd / reff); // > 0 inside the shoreline
  }
  H[j * NX + i] = h; W[j * NX + i] = water;
}

/* ---------------- Marching squares → joined polylines ---------------- */
function contours(F, level) {
  const segs = [];
  const key = (t, i, j) => t + (j * NX + i);
  const P = new Map();
  const pt = (t, i, j) => {
    const k = key(t, i, j); if (P.has(k)) return k;
    const a = F[j * NX + i], b = t === 'h' ? F[j * NX + i + 1] : F[(j + 1) * NX + i];
    const f = (level - a) / ((b - a) || 1e-9);
    P.set(k, t === 'h' ? [X0 + (i + f) * CELL, Y0 + j * CELL] : [X0 + i * CELL, Y0 + (j + f) * CELL]);
    return k;
  };
  for (let j = 0; j < NY - 1; j++) for (let i = 0; i < NX - 1; i++) {
    const a = F[j * NX + i], b = F[j * NX + i + 1], c = F[(j + 1) * NX + i + 1], d = F[(j + 1) * NX + i];
    const code = (a > level ? 8 : 0) | (b > level ? 4 : 0) | (c > level ? 2 : 0) | (d > level ? 1 : 0);
    if (code === 0 || code === 15) continue;
    const T = () => pt('h', i, j), R = () => pt('v', i + 1, j), B = () => pt('h', i, j + 1), Lf = () => pt('v', i, j);
    const center = (a + b + c + d) / 4 > level;
    switch (code) {
      case 1: case 14: segs.push([Lf(), B()]); break;
      case 2: case 13: segs.push([B(), R()]); break;
      case 3: case 12: segs.push([Lf(), R()]); break;
      case 4: case 11: segs.push([T(), R()]); break;
      case 6: case 9: segs.push([T(), B()]); break;
      case 7: case 8: segs.push([Lf(), T()]); break;
      case 5: if (center) { segs.push([Lf(), T()], [B(), R()]); } else { segs.push([Lf(), B()], [T(), R()]); } break;
      case 10: if (center) { segs.push([T(), R()], [Lf(), B()]); } else { segs.push([Lf(), T()], [B(), R()]); } break;
    }
  }
  // join segments that share an edge crossing
  const adj = new Map();
  segs.forEach((s, n) => s.forEach((k) => { if (!adj.has(k)) adj.set(k, []); adj.get(k).push(n); }));
  const used = new Uint8Array(segs.length), lines = [];
  const walk = (start, from) => { const out = [from]; let cur = start, k = from; while (true) { used[cur] = 1; const s = segs[cur]; const nk = s[0] === k ? s[1] : s[0]; out.push(nk); const next = (adj.get(nk) || []).find((m) => !used[m]); if (next == null) break; cur = next; k = nk; } return out; };
  for (let n = 0; n < segs.length; n++) {
    if (used[n]) continue;
    const fwd = walk(n, segs[n][0]);
    const other = (adj.get(segs[n][0]) || []).find((m) => !used[m]);
    let keys = fwd;
    if (other != null) { const back = walk(other, segs[n][0]); keys = back.reverse().concat(fwd.slice(1)); }
    lines.push({ pts: keys.map((k) => P.get(k)), closed: keys[0] === keys[keys.length - 1] });
  }
  return lines;
}
const chaikin = (p, closed) => {
  if (p.length < 3) return p;
  const out = closed ? [] : [p[0]];
  const n = closed ? p.length - 1 : p.length - 1;
  for (let i = 0; i < n; i++) { const a = p[i], b = p[i + 1]; out.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); }
  if (closed) out.push(out[0]); else out.push(p[p.length - 1]);
  return out;
};
const simplify = (p, tol = 1.6) => { // Radial-distance simplification keeps file size down
  const out = [p[0]]; for (let i = 1; i < p.length - 1; i++) { const q = out[out.length - 1]; if (Math.hypot(p[i][0] - q[0], p[i][1] - q[1]) > tol * 3) out.push(p[i]); } out.push(p[p.length - 1]); return out;
};
const len = (p) => p.reduce((s, q, i) => (i ? s + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0);
const toPath = (lines) => lines.map(({ pts, closed }) => {
  const p = simplify(chaikin(pts, closed));
  const ox = X0, r = (v) => Math.round(v * 10) / 10;
  let s = `M${r(p[0][0] - ox)} ${r(p[0][1])}`, px = r(p[0][0] - ox), py = r(p[0][1]);
  for (let i = 1; i < p.length; i++) { const x = r(p[i][0] - ox), y = r(p[i][1]); s += `l${r(x - px)} ${r(y - py)}`; px = x; py = y; }
  return s + (closed ? 'z' : '');
}).join('').replace(/ -/g, '-').replace(/(\D)0\./g, '$1.');

/* ---------------- Streams: trace downhill from springs, stopping short of the trail ---------------- */
const hAt = (x, y) => { const fx = clamp((x - X0) / CELL, 0, NX - 1.001), fy = clamp((y - Y0) / CELL, 0, NY - 1.001); const i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j; return lerp(lerp(H[j * NX + i], H[j * NX + i + 1], u), lerp(H[(j + 1) * NX + i], H[(j + 1) * NX + i + 1], u), v); };
const streams = [];
for (let n = 0; n < 60 && streams.length < 16; n++) {
  let x = X0 + rand() * (X1 - X0), y = Y0 + 120 + rand() * (Y1 - Y0 - 240);
  if (distToRoute(x, y) < 140) continue;
  const line = [[x, y]];
  for (let k = 0; k < 400; k++) {
    const e = 3, gx = hAt(x + e, y) - hAt(x - e, y), gy = hAt(x, y + e) - hAt(x, y - e), g = Math.hypot(gx, gy);
    if (g < 0.05) break;
    const wob = fbm(x / 60, y / 60, 2) * 0.6;
    const dx = -gx / g, dy = -gy / g, c = Math.cos(wob), s = Math.sin(wob);
    x += (dx * c - dy * s) * 4; y += (dx * s + dy * c) * 4;
    if (x < X0 || x > X1 || y < Y0 || y > Y1 || distToRoute(x, y) < 55) break;
    line.push([x, y]);
    if (lakes.some(([lx, ly, r]) => Math.hypot(x - lx, y - ly) < r * 0.9)) break;
  }
  if (len(line) > 160) streams.push({ pts: line, closed: false });
}

/* ---------------- Assemble ---------------- */
const levels = []; for (let z = 0; z <= 2900; z += 20) levels.push(z);
const minor = [], index = [];
for (const z of levels) for (const l of contours(H, z)) if (len(l.pts) > 24) (z % 100 === 0 ? index : minor).push(l);
const water = contours(W, 0).filter((l) => len(l.pts) > 20).map((l) => ({ ...l, closed: true }));

// Figma Color Use: base/background/topo-lines (Brown/200), topo-water-fill (Teal/100), topo-water-lines (Teal/200)
const C = { minor: '#e7dfcf', index: '#e7dfcf', water: '#e8f1f6', shore: '#bdd8e5', stream: '#bdd8e5' };
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${X1 - X0}" height="${Y1 - Y0}" viewBox="0 0 ${X1 - X0} ${Y1 - Y0}">
<!-- Generated by tools/generate-topo.mjs — contours 20 m, index 100 m. Map x 0 = canvas x ${X0}. -->
<g fill="none" stroke-linejoin="round" stroke-linecap="round">
<path stroke="${C.minor}" stroke-width="1" d="${toPath(minor)}"/>
<path stroke="${C.index}" stroke-width="1.5" d="${toPath(index)}"/>
<path stroke="${C.stream}" stroke-width="1.5" d="${toPath(streams)}"/>
</g>
<path fill="${C.water}" stroke="${C.shore}" stroke-width="1.25" d="${toPath(water)}"/>
</svg>
`;
writeFileSync(join(ROOT, 'assets/img/topo.svg'), svg);
// The same map as a script, so script.js can re-fit it to the layout without fetch() (which fails when the
// page is opened straight from the folder as a file:// address)
writeFileSync(join(ROOT, 'assets/img/topo-data.js'), `window.TOPO_SVG = ${JSON.stringify(svg)};\n`);
const along = route.filter((_, i) => i % 50 === 0).map(([x, y], k) => Math.round(hAt(x, y) - routeE[k * 50]));
console.log(`topo.svg ${(svg.length / 1024).toFixed(0)} KB · ${minor.length + index.length} contours · ${lakes.length} lakes · ${streams.length} streams`);
console.log('ground − graph elevation along the route (m), every 100 px:', along.join(' '));
