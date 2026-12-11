/**
 * PLACEHOLDER PHOTOGRAPHY GENERATOR
 * ---------------------------------
 * Renders a set of quiet, desaturated "plates" per property: graded tonal
 * landscape studies in the brand palette, standing in for commissioned
 * architectural photography. Not photographs, and not meant to pass as such.
 *
 *   exterior  the residence in its landscape          (16:10)
 *   window    the view framed by an interior opening  (4:5)
 *   facade    a close study of the elevation          (4:5)
 *   terrain   a contour drawing of the site           (1:1)
 *
 * Output: public/plates/<ref>-<view>.webp + lib/plates.json (blur placeholders)
 * Run:    npm run plates
 * Replace each file with real photography of the same name and aspect ratio.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const outDir = path.join(root, "public/plates");
fs.mkdirSync(outDir, { recursive: true });

// ---- inputs (kept in sync with content/properties.ts and content/journal.ts by regex) ----
function readSpecs() {
  const props = fs.readFileSync(path.join(root, "content/properties.ts"), "utf8");
  const out = [];
  const re = /ref:\s*"([^"]+)"[\s\S]*?plan:\s*"(\w+)"[\s\S]*?plate:\s*\{\s*scene:\s*"(\w+)",\s*seed:\s*(\d+)/g;
  let m;
  while ((m = re.exec(props))) out.push({ id: m[1].toLowerCase(), plan: m[2], scene: m[3], seed: +m[4], views: ["exterior", "window", "facade", "terrain"] });
  const journal = fs.readFileSync(path.join(root, "content/journal.ts"), "utf8");
  const jr = /slug:\s*"([^"]+)"[\s\S]*?plate:\s*\{\s*scene:\s*"(\w+)",\s*seed:\s*(\d+)/g;
  while ((m = jr.exec(journal))) out.push({ id: `journal-${m[1]}`, plan: "villa", scene: m[2], seed: +m[3], views: ["exterior"] });
  return out;
}

// ---- seeded noise ----
function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
function noise1D(seed) {
  const r = rng(seed);
  const pts = Array.from({ length: 512 }, () => r() * 2 - 1);
  const smooth = (t) => t * t * (3 - 2 * t);
  const n = (x) => {
    const i = Math.floor(x), f = x - i;
    const a = pts[((i % 512) + 512) % 512], b = pts[(((i + 1) % 512) + 512) % 512];
    return a + (b - a) * smooth(f);
  };
  return (x, oct = 5) => {
    let v = 0, amp = 0.5, fr = 1;
    for (let o = 0; o < oct; o++) { v += amp * n(x * fr); amp *= 0.5; fr *= 2.03; }
    return v;
  };
}
function noise2D(seed) {
  const r = rng(seed);
  const g = Array.from({ length: 256 }, () => r() * 2 - 1);
  const p = Array.from({ length: 256 }, (_, i) => i).sort(() => r() - 0.5);
  const h = (x, y) => g[(p[(x & 255)] + y) & 255];
  const s = (t) => t * t * (3 - 2 * t);
  const n = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1);
    const u = s(xf), v = s(yf);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  return (x, y, oct = 4) => {
    let v = 0, amp = 0.5, f = 1;
    for (let o = 0; o < oct; o++) { v += amp * n(x * f, y * f); amp *= 0.5; f *= 2; }
    return v;
  };
}

// ---- grade: everything is mixed between navy and stone, with a faint scene tint ----
const NAVY = [20, 28, 43], STONE = [237, 235, 230];
const TINTS = { lake: [-4, 0, 6], city: [0, 0, 2], hills: [6, 3, -4], sea: [-3, 1, 6], alpine: [-2, 1, 5] };
let TINT = [0, 0, 0];
const tone = (t, tint = 1) => {
  const c = NAVY.map((n, i) => Math.round(n + (STONE[i] - n) * t + TINT[i] * tint * (1 - Math.abs(t - 0.5) * 1.2)));
  return `rgb(${c.map((v) => Math.max(0, Math.min(255, v))).join(",")})`;
};

// ---- primitives ----
function ridge({ W, H, base, amp, freq, seed, sharp = false, step = 6, x0 = 0, x1 = W, slope = 0, taper = null, edgeY = null }) {
  const n = noise1D(seed);
  let d = `M${x0},${H} `;
  for (let x = x0; x <= x1 + step; x += step) {
    let v = n(x * freq + seed * 3.1);
    if (sharp) v = 1 - Math.abs(v) * 2.4;
    let y = base - v * amp + slope * (x - W / 2);
    if (taper) {
      // ease the silhouette down to edgeY at the open end(s), so it meets the water
      const t = Math.min(1, Math.max(0, (x - x0) / (x1 - x0)));
      const e = taper === "left" ? Math.min(1, t / 0.45) : taper === "right" ? Math.min(1, (1 - t) / 0.45) : Math.min(1, t / 0.3, (1 - t) / 0.3);
      const k = e * e * (3 - 2 * e);
      y = edgeY + (y - edgeY) * k;
    }
    d += `L${x.toFixed(1)},${y.toFixed(1)} `;
  }
  return d + `L${x1},${H} Z`;
}

function sky(W, H, top, bottom, id) {
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#${id})"/>`;
}

function windows(x, y, w, h, cols, rows, fill, lit = 0) {
  let s = "";
  const gx = w / cols, gy = h / rows;
  for (let c = 0; c < cols; c++)
    for (let r = 0; r < rows; r++)
      s += `<rect x="${(x + c * gx + gx * 0.3).toFixed(1)}" y="${(y + r * gy + gy * 0.22).toFixed(1)}" width="${(gx * 0.4).toFixed(1)}" height="${(gy * 0.56).toFixed(1)}" fill="${fill}" opacity="${(0.9 - lit * ((c + r) % 3) * 0.1).toFixed(2)}"/>`;
  return s;
}

/** A simple residential volume, lit from the left. */
function building({ x, y, w, h, roof = "hip", light, shade, win, cols = 5, rows = 2, side = 0.22 }) {
  const sw = w * side;
  let s = "";
  // shaded side
  s += `<polygon points="${x + w},${y} ${x + w + sw},${y - h * 0.06} ${x + w + sw},${y + h - h * 0.04} ${x + w},${y + h}" fill="${shade}"/>`;
  s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${light}"/>`;
  if (roof === "hip") s += `<polygon points="${x - w * 0.03},${y} ${x + w * 0.18},${y - h * 0.32} ${x + w * 0.9 + sw},${y - h * 0.36} ${x + w + sw * 1.05},${y - h * 0.06} ${x + w},${y}" fill="${shade}"/>`;
  if (roof === "gable") s += `<polygon points="${x - w * 0.06},${y + h * 0.02} ${x + w / 2},${y - h * 0.55} ${x + w * 1.06},${y + h * 0.02}" fill="${shade}"/>`;
  if (roof === "flat") s += `<rect x="${x - w * 0.015}" y="${y - h * 0.05}" width="${w * 1.03 + sw}" height="${h * 0.05}" fill="${shade}"/>`;
  s += windows(x + w * 0.04, y + h * 0.08, w * 0.92, h * 0.84, cols, rows, win, 1);
  return s;
}

function cypress(x, base, h, fill) {
  return `<ellipse cx="${x}" cy="${base - h / 2}" rx="${h * 0.09}" ry="${h / 2}" fill="${fill}"/>`;
}
function conifer(x, base, h, fill) {
  return `<polygon points="${x},${base - h} ${x - h * 0.26},${base} ${x + h * 0.26},${base}" fill="${fill}"/>`;
}
function pine(x, base, h, fill, r = Math.random) {
  let s = `<path d="M${x - 3} ${base} C ${x - 2} ${base - h * 0.5}, ${x + h * 0.08} ${base - h * 0.8}, ${x + h * 0.05} ${base - h}" stroke="${fill}" stroke-width="5" fill="none"/>`;
  for (let k = 0; k < 5; k++) s += `<ellipse cx="${x + h * 0.05 + (r() - 0.5) * h * 0.4}" cy="${base - h - (r() - 0.3) * h * 0.06}" rx="${h * (0.1 + r() * 0.1)}" ry="${h * (0.04 + r() * 0.03)}" fill="${fill}"/>`;
  return s;
}

function grain(W, H, seed, amount = 0.11) {
  return `<filter id="g${seed}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="${seed}" result="t"/><feColorMatrix type="saturate" values="0"/></filter><rect width="${W}" height="${H}" filter="url(#g${seed})" opacity="${amount}" style="mix-blend-mode:overlay"/>`;
}

// ---- scenes (return inner SVG for a W x H canvas) ----
function scene(kind, seed, W, H, plan) {
  const r = rng(seed);
  TINT = TINTS[kind] || [0, 0, 0];
  let s = "";
  const hz = H * (kind === "sea" ? 0.52 : kind === "city" ? 0.6 : 0.58);

  if (kind === "lake") {
    s += sky(W, H, tone(0.74), tone(0.93), `s${seed}`);
    s += `<path d="${ridge({ W, H, base: hz - H * 0.17, amp: H * 0.16, freq: 0.0021, seed: seed + 1, sharp: true })}" fill="${tone(0.8)}"/>`;
    s += `<path d="${ridge({ W, H, base: hz - H * 0.07, amp: H * 0.12, freq: 0.0032, seed: seed + 2, slope: -0.05 })}" fill="${tone(0.64)}"/>`;
    s += `<path d="${ridge({ W, H, base: hz + H * 0.01, amp: H * 0.06, freq: 0.006, seed: seed + 3, x0: 0, x1: W * 0.45, slope: 0.04, taper: "right", edgeY: hz + 2 })}" fill="${tone(0.44)}"/>`;
    s += `<path d="${ridge({ W, H, base: hz - H * 0.16, amp: H * 0.05, freq: 0.004, seed: seed + 4, x0: W * 0.44, x1: W, slope: -0.12, taper: "left", edgeY: hz + 4 })}" fill="${tone(0.3)}"/>`;
    // water
    s += `<rect y="${hz}" width="${W}" height="${H - hz}" fill="${tone(0.7)}"/>`;
    // reflection of the near hillside: broken horizontal strokes
    for (let i = 0; i < 26; i++) s += `<rect x="${(W * (0.5 + r() * 0.42)).toFixed(0)}" y="${(hz + 4 + i * 5).toFixed(0)}" width="${(W * (0.04 + r() * 0.14)).toFixed(0)}" height="2" fill="${tone(0.42)}" opacity="${(0.5 - i * 0.017).toFixed(2)}"/>`;
    for (let i = 0; i < 46; i++) {
      const y = hz + (H - hz) * (i / 46) ** 1.6;
      s += `<rect x="${r() * W * 0.8}" y="${y.toFixed(1)}" width="${(W * (0.1 + r() * 0.4)).toFixed(0)}" height="1.4" fill="${tone(0.86)}" opacity="${(0.25 + r() * 0.35).toFixed(2)}"/>`;
    }
    // near hillside, right, with villa and cypresses
    s += building({ x: W * 0.66, y: H * 0.45, w: W * 0.17, h: H * 0.13, roof: "hip", light: tone(0.9), shade: tone(0.55), win: tone(0.28), cols: 7, rows: 3 });
    for (let i = 0; i < 6; i++) s += cypress(W * (0.6 + i * 0.012), hz, H * (0.12 + r() * 0.05), tone(0.16));
    // terrace foreground
    s += `<rect y="${H * 0.86}" width="${W}" height="${H * 0.14}" fill="${tone(0.82)}"/><rect y="${H * 0.86}" width="${W}" height="3" fill="${tone(0.5)}"/>`;
    for (let x = 0; x < W; x += W / 38) s += `<rect x="${x}" y="${H * 0.8}" width="${W / 120}" height="${H * 0.06}" fill="${tone(0.72)}"/>`;
    s += `<rect y="${H * 0.795}" width="${W}" height="${H * 0.012}" fill="${tone(0.84)}"/>`;
  }

  if (kind === "city") {
    s += sky(W, H, tone(0.76), tone(0.94), `s${seed}`);
    s += `<path d="${ridge({ W, H, base: hz - H * 0.05, amp: H * 0.07, freq: 0.0028, seed: seed + 1, sharp: true })}" fill="${tone(0.86)}"/>`;
    // roofline layers
    for (let layer = 0; layer < 3; layer++) {
      let x = -20;
      const t = 0.72 - layer * 0.17;
      while (x < W) {
        const w = W * (0.04 + r() * 0.08);
        const h = H * (0.08 + r() * 0.14) + layer * H * 0.05;
        const y = hz + layer * H * 0.06 - h * 0.5;
        s += `<rect x="${x}" y="${y}" width="${w}" height="${H - y}" fill="${tone(t)}"/>`;
        s += windows(x + 4, y + 8, w - 8, Math.min(h, H * 0.18), Math.max(2, Math.round(w / 40)), 4 + layer, tone(t - 0.12), 0);
        if (r() > 0.75) s += `<rect x="${x + w * 0.3}" y="${y - H * 0.03}" width="${w * 0.08}" height="${H * 0.03}" fill="${tone(t)}"/>`;
        x += w + W * 0.004;
      }
    }
    // terrace: parapet, pergola, planter
    s += `<rect y="${H * 0.8}" width="${W}" height="${H * 0.2}" fill="${tone(0.86)}"/>`;
    s += `<rect y="${H * 0.74}" width="${W}" height="${H * 0.06}" fill="${tone(0.9)}"/><rect y="${H * 0.74}" width="${W}" height="2" fill="${tone(0.6)}"/>`;
    for (let x = W * 0.08; x < W; x += W * 0.42) s += `<rect x="${x}" y="0" width="${W * 0.006}" height="${H * 0.8}" fill="${tone(0.22)}"/>`;
    s += `<rect y="${H * 0.04}" width="${W}" height="${H * 0.008}" fill="${tone(0.22)}"/>`;
    for (let i = 0; i < 40; i++) s += `<rect x="${(i / 40) * W}" y="${H * 0.04}" width="2" height="${H * 0.025}" fill="${tone(0.3)}"/>`;
  }

  if (kind === "hills") {
    s += sky(W, H, tone(0.8), tone(0.95), `s${seed}`);
    const layers = 6;
    for (let i = 0; i < layers; i++) {
      const base = hz - H * 0.08 + i * H * 0.075;
      const t = 0.84 - i * 0.1;
      s += `<path d="${ridge({ W, H, base, amp: H * (0.05 + i * 0.012), freq: 0.0016 + i * 0.0005, seed: seed + i * 7 })}" fill="${tone(t)}"/>`;
      if (i === 2) {
        // farmhouse with tower on the ridge
        const bx = W * (0.36 + r() * 0.2), by = base - H * 0.08;
        s += building({ x: bx, y: by, w: W * 0.1, h: H * 0.06, roof: "hip", light: tone(0.88), shade: tone(0.56), win: tone(0.4), cols: 5, rows: 2 });
        if (plan === "tower" || plan === "farmhouse") s += building({ x: bx - W * 0.03, y: by - H * 0.07, w: W * 0.03, h: H * 0.13, roof: "flat", light: tone(0.86), shade: tone(0.52), win: tone(0.4), cols: 1, rows: 4 });
        for (let k = 0; k < 9; k++) s += cypress(bx + W * 0.12 + k * W * 0.018, by + H * 0.08 + k * H * 0.006, H * (0.07 + r() * 0.03), tone(0.22));
      }
      if (i === 4) {
        // field furrows
        for (let k = 0; k < 30; k++) s += `<rect x="0" y="${base + k * 5}" width="${W}" height="1" fill="${tone(t + 0.06)}" opacity="0.5"/>`;
      }
    }
  }

  if (kind === "sea") {
    s += sky(W, H, tone(0.72), tone(0.94), `s${seed}`);
    // headland, left
    s += `<path d="${ridge({ W, H, base: hz - H * 0.12, amp: H * 0.06, freq: 0.0035, seed: seed + 2, x0: 0, x1: W * 0.62, slope: 0.1, taper: "right", edgeY: hz + 6 })}" fill="${tone(0.32)}"/>`;
    s += `<rect y="${hz}" width="${W}" height="${H - hz}" fill="${tone(0.62)}"/>`;
    for (let i = 0; i < 60; i++) {
      const y = hz + (H - hz) * (i / 60) ** 1.5;
      s += `<rect x="${r() * W}" y="${y.toFixed(1)}" width="${(W * (0.05 + r() * 0.3)).toFixed(0)}" height="1.3" fill="${tone(0.8)}" opacity="${(0.2 + r() * 0.3).toFixed(2)}"/>`;
    }
    s += `<rect y="${hz - 1}" width="${W}" height="2" fill="${tone(0.82)}"/>`;
    s += building({ x: W * 0.2, y: H * 0.41, w: W * 0.13, h: H * 0.09, roof: "hip", light: tone(0.92), shade: tone(0.6), win: tone(0.34), cols: 6, rows: 2 });
    // foreground pines and stone terrace
    for (let i = 0; i < 3; i++) s += pine(W * (0.7 + i * 0.1 + r() * 0.03), H * 0.86, H * (0.42 + r() * 0.12), tone(0.16), r);
    s += `<rect y="${H * 0.86}" width="${W}" height="${H * 0.14}" fill="${tone(0.78)}"/><rect y="${H * 0.86}" width="${W}" height="3" fill="${tone(0.5)}"/>`;
  }

  if (kind === "alpine") {
    s += sky(W, H, tone(0.58), tone(0.84), `s${seed}`);
    // pale limestone peaks, light and shaded faces
    const peaks = ridge({ W, H, base: hz + H * 0.1, amp: H * 0.3, freq: 0.0017, seed: seed + 1, sharp: true, step: 5 });
    s += `<defs><clipPath id="pk${seed}"><path d="${peaks}"/></clipPath></defs>`;
    s += `<path d="${peaks}" fill="${tone(0.93)}"/>`;
    // rock faces: shaded right-hand flanks and vertical gullies
    let g = "";
    for (let x = 0; x < W; x += 9 + r() * 22) g += `<rect x="${x.toFixed(0)}" y="0" width="${(1 + r() * 4).toFixed(1)}" height="${H}" fill="${tone(0.66)}" opacity="${(0.35 + r() * 0.5).toFixed(2)}"/>`;
    for (let k = 0; k < 9; k++) { const x = r() * W; g += `<polygon points="${x},0 ${x + W * 0.06},0 ${x + W * 0.02},${H} ${x - W * 0.04},${H}" fill="${tone(0.74)}" opacity="0.7"/>`; }
    s += `<g clip-path="url(#pk${seed})">${g}<rect y="${hz}" width="${W}" height="${H}" fill="${tone(0.62)}" opacity="0.7"/></g>`;
    s += `<path d="${ridge({ W, H, base: hz + H * 0.02, amp: H * 0.1, freq: 0.0034, seed: seed + 3 })}" fill="${tone(0.4)}"/>`;
    // conifer band
    const n = noise1D(seed + 5);
    for (let x = 0; x < W; x += W / 140) {
      const base = hz + H * 0.1 + n(x * 0.004) * H * 0.04;
      s += conifer(x + r() * 8, base, H * (0.06 + r() * 0.05), tone(0.18 + r() * 0.06));
    }
    // meadow
    s += `<path d="${ridge({ W, H, base: H * 0.78, amp: H * 0.06, freq: 0.002, seed: seed + 6, slope: -0.06 })}" fill="${tone(0.66)}"/>`;
    if (plan !== "site") {
      s += building({ x: W * 0.58, y: H * 0.62, w: W * 0.15, h: H * 0.1, roof: "gable", light: tone(0.5), shade: tone(0.3), win: tone(0.2), cols: 5, rows: 2 });
      s += `<rect x="${W * 0.58}" y="${H * 0.69}" width="${W * 0.15}" height="${H * 0.03}" fill="${tone(0.82)}"/>`;
    } else {
      // staked plot outline on the meadow
      s += `<polygon points="${W * 0.5},${H * 0.82} ${W * 0.74},${H * 0.8} ${W * 0.8},${H * 0.9} ${W * 0.46},${H * 0.93}" fill="none" stroke="${tone(0.96)}" stroke-width="2" stroke-dasharray="10 8"/>`;
    }
  }
  return s;
}

function facade(kind, seed, W, H) {
  const r = rng(seed);
  TINT = TINTS[kind] || [0, 0, 0];
  const dark = kind === "alpine";
  let s = `<rect width="${W}" height="${H}" fill="${tone(dark ? 0.46 : 0.86)}"/>`;
  // sky strip
  s += `<rect width="${W}" height="${H * 0.12}" fill="${tone(0.94)}"/>`;
  s += `<rect y="${H * 0.12}" width="${W}" height="${H * 0.025}" fill="${tone(dark ? 0.28 : 0.6)}"/>`;
  const cols = dark ? 9 : 4 + Math.floor(r() * 2);
  const gx = W / cols;
  for (let c = 0; c < cols; c++) {
    if (dark) {
      // vertical larch boarding
      s += `<rect x="${c * gx}" y="${H * 0.145}" width="${gx * 0.96}" height="${H}" fill="${tone(0.4 + r() * 0.08)}"/>`;
      continue;
    }
    for (let row = 0; row < 3; row++) {
      const x = c * gx + gx * 0.22, y = H * (0.2 + row * 0.27), w = gx * 0.56, h = H * 0.19;
      s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${tone(0.3)}"/>`;
      // shutter leaves, one open
      s += `<rect x="${x - w * 0.28}" y="${y}" width="${w * 0.26}" height="${h}" fill="${tone(0.62)}"/>`;
      for (let k = 0; k < 14; k++) s += `<rect x="${x - w * 0.28}" y="${y + (k * h) / 14}" width="${w * 0.26}" height="1.5" fill="${tone(0.5)}"/>`;
      // sill + reveal shadow
      s += `<rect x="${x - 6}" y="${y + h}" width="${w + 12}" height="${H * 0.012}" fill="${tone(0.95)}"/>`;
      s += `<rect x="${x}" y="${y}" width="${w}" height="${h * 0.08}" fill="${tone(0.18)}"/>`;
    }
  }
  if (dark) {
    // a deep window with frame
    s += `<rect x="${W * 0.22}" y="${H * 0.36}" width="${W * 0.56}" height="${H * 0.38}" fill="${tone(0.16)}"/><rect x="${W * 0.22}" y="${H * 0.36}" width="${W * 0.56}" height="${H * 0.38}" fill="none" stroke="${tone(0.7)}" stroke-width="10"/><rect x="${W * 0.498}" y="${H * 0.36}" width="6" height="${H * 0.38}" fill="${tone(0.7)}"/>`;
  }
  // diagonal cast shadow from eaves (sun from upper left)
  s += `<polygon points="0,${H * 0.145} ${W},${H * 0.145} ${W},${H * 0.4} 0,${H * 0.22}" fill="${tone(0.1)}" opacity="0.18"/>`;
  return s;
}

function windowView(kind, seed, W, H, plan) {
  TINT = TINTS[kind] || [0, 0, 0];
  const EW = 2400, EH = 1500;
  const ox = W * 0.16, oy = H * 0.14, ow = W * 0.68, oh = H * 0.56;
  let s = `<rect width="${W}" height="${H}" fill="${tone(0.66)}"/>`;
  // floor
  s += `<polygon points="0,${H * 0.78} ${W},${H * 0.78} ${W},${H} 0,${H}" fill="${tone(0.52)}"/>`;
  s += `<rect y="${H * 0.78}" width="${W}" height="2" fill="${tone(0.4)}"/>`;
  // opening with view
  s += `<svg x="${ox}" y="${oy}" width="${ow}" height="${oh}" viewBox="${EW * 0.18} ${EH * 0.1} ${EW * 0.64} ${EH * 0.72}" preserveAspectRatio="xMidYMid slice">${scene(kind, seed, EW, EH, plan)}</svg>`;
  TINT = TINTS[kind] || [0, 0, 0];
  // reveal depth (jambs)
  s += `<polygon points="${ox - W * 0.03},${oy - H * 0.02} ${ox},${oy} ${ox},${oy + oh} ${ox - W * 0.03},${oy + oh + H * 0.04}" fill="${tone(0.74)}"/>`;
  s += `<polygon points="${ox + ow},${oy} ${ox + ow + W * 0.03},${oy - H * 0.02} ${ox + ow + W * 0.03},${oy + oh + H * 0.04} ${ox + ow},${oy + oh}" fill="${tone(0.56)}"/>`;
  // mullions
  s += `<rect x="${ox + ow / 2 - 3}" y="${oy}" width="6" height="${oh}" fill="${tone(0.2)}"/><rect x="${ox}" y="${oy + oh * 0.72}" width="${ow}" height="5" fill="${tone(0.2)}"/>`;
  s += `<rect x="${ox}" y="${oy}" width="${ow}" height="${oh}" fill="none" stroke="${tone(0.2)}" stroke-width="8"/>`;
  // sunlight patch on the floor
  s += `<polygon points="${ox + ow * 0.05},${H * 0.8} ${ox + ow * 0.95},${H * 0.8} ${ox + ow * 1.2},${H} ${ox + ow * 0.2},${H}" fill="${tone(0.82)}" opacity="0.55"/>`;
  // a low bench, for scale
  s += `<rect x="${W * 0.08}" y="${H * 0.84}" width="${W * 0.34}" height="${H * 0.035}" fill="${tone(0.3)}"/><rect x="${W * 0.1}" y="${H * 0.875}" width="${W * 0.02}" height="${H * 0.05}" fill="${tone(0.3)}"/><rect x="${W * 0.38}" y="${H * 0.875}" width="${W * 0.02}" height="${H * 0.05}" fill="${tone(0.3)}"/>`;
  return s;
}

function terrain(kind, seed, W, H, plan) {
  TINT = [0, 0, 0];
  const n = noise2D(seed);
  let s = `<rect width="${W}" height="${H}" fill="${tone(0.97)}"/>`;
  // contour lines via marching squares on a coarse grid
  const G = 6, nx = Math.ceil(W / G), ny = Math.ceil(H / G);
  const field = [];
  for (let j = 0; j <= ny; j++) {
    field[j] = [];
    for (let i = 0; i <= nx; i++) field[j][i] = n(i * G * 0.0018 + 5, j * G * 0.0018 + 9) + (j / ny) * 0.5;
  }
  const levels = 34;
  let min = Infinity, max = -Infinity;
  field.flat().forEach((v) => { min = Math.min(min, v); max = Math.max(max, v); });
  let d = "", dMajor = "";
  for (let L = 1; L < levels; L++) {
    const iso = min + ((max - min) * L) / levels;
    let path = "";
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        const a = field[j][i], b = field[j][i + 1], c = field[j + 1][i + 1], e = field[j + 1][i];
        const idx = (a > iso) * 8 + (b > iso) * 4 + (c > iso) * 2 + (e > iso) * 1;
        if (idx === 0 || idx === 15) continue;
        const x = i * G, y = j * G;
        const lerp = (p, q) => (iso - p) / (q - p);
        const T = [x + G * lerp(a, b), y], R = [x + G, y + G * lerp(b, c)], B = [x + G * lerp(e, c), y + G], Lf = [x, y + G * lerp(a, e)];
        const segs = { 1: [Lf, B], 2: [B, R], 3: [Lf, R], 4: [T, R], 5: [Lf, T, B, R], 6: [T, B], 7: [Lf, T], 8: [Lf, T], 9: [T, B], 10: [T, R, Lf, B], 11: [T, R], 12: [Lf, R], 13: [B, R], 14: [Lf, B] }[idx];
        for (let k = 0; k < segs.length; k += 2) path += `M${segs[k][0].toFixed(1)} ${segs[k][1].toFixed(1)}L${segs[k + 1][0].toFixed(1)} ${segs[k + 1][1].toFixed(1)}`;
      }
    if (L % 5 === 0) dMajor += path; else d += path;
  }
  s += `<path d="${d}" fill="none" stroke="${tone(0.45)}" stroke-width="1"/>`;
  s += `<path d="${dMajor}" fill="none" stroke="${tone(0.15)}" stroke-width="1.6"/>`;
  // water body for lake / sea
  if (kind === "lake" || kind === "sea") s += `<path d="M0 ${H * 0.82} C ${W * 0.3} ${H * 0.78}, ${W * 0.6} ${H * 0.86}, ${W} ${H * 0.8} L ${W} ${H} L 0 ${H} Z" fill="${tone(0.86)}" stroke="${tone(0.15)}" stroke-width="1.6"/>`;
  // plot outline and footprint
  s += `<polygon points="${W * 0.32},${H * 0.36} ${W * 0.7},${H * 0.32} ${W * 0.74},${H * 0.62} ${W * 0.3},${H * 0.66}" fill="none" stroke="${tone(0.1)}" stroke-width="2" stroke-dasharray="12 6"/>`;
  if (plan !== "site") s += `<rect x="${W * 0.44}" y="${H * 0.44}" width="${W * 0.16}" height="${H * 0.09}" fill="${tone(0.1)}"/>`;
  // north arrow + scale bar
  s += `<g transform="translate(${W * 0.9} ${H * 0.1})"><path d="M0 -40 L10 10 L0 2 L-10 10 Z" fill="${tone(0.1)}"/></g>`;
  s += `<rect x="${W * 0.06}" y="${H * 0.93}" width="${W * 0.2}" height="2" fill="${tone(0.1)}"/>`;
  for (let k = 0; k <= 4; k++) s += `<rect x="${W * 0.06 + (k * W * 0.2) / 4 - 1}" y="${H * 0.925}" width="2" height="${H * 0.016}" fill="${tone(0.1)}"/>`;
  return s;
}

// ---- render ----
const sizes = { exterior: [2400, 1500], window: [1600, 2000], facade: [1600, 2000], terrain: [1800, 1800] };

async function render(id, view, kind, seed, plan) {
  const [W, H] = sizes[view];
  let inner =
    view === "exterior" ? scene(kind, seed, W, H, plan) :
    view === "window" ? windowView(kind, seed, W, H, plan) :
    view === "facade" ? facade(kind, seed, W, H) :
    terrain(kind, seed, W, H, plan);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${inner}${view === "terrain" ? "" : grain(W, H, seed, 0.12)}</svg>`;
  const file = path.join(outDir, `${id}-${view}.webp`);
  const img = sharp(Buffer.from(svg)).modulate({ saturation: 0.82 });
  await img.clone().webp({ quality: 80 }).toFile(file);
  const blur = await img.clone().resize(16).webp({ quality: 40 }).toBuffer();
  return [`${id}-${view}`, `data:image/webp;base64,${blur.toString("base64")}`];
}

const specs = readSpecs();
const manifest = {};
for (const sp of specs) {
  for (const v of sp.views) {
    const [k, b] = await render(sp.id, v, sp.scene, sp.seed, sp.plan);
    manifest[k] = b;
    process.stdout.write(".");
  }
}
fs.writeFileSync(path.join(root, "lib/plates.json"), JSON.stringify(manifest, null, 0));
console.log(`\n${Object.keys(manifest).length} plates written`);
