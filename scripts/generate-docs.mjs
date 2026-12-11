/**
 * Generates the OG image (public/og.png) and the PLACEHOLDER property dossiers
 * (public/dossiers/av-xxxx.pdf) with headless Chromium.
 *   node scripts/generate-docs.mjs
 * Needs Playwright (resolved from NODE_PATH or local node_modules).
 */
import { createRequire } from "node:module";
import { readFileSync, mkdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { properties } from "../content/properties.ts";
import { regions } from "../content/regions.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const logoWhite = readFileSync(resolve(root, "public/brand/alta-vista-logo-white.svg"), "utf8");
const logoNavy = readFileSync(resolve(root, "public/brand/alta-vista-logo-navy.svg"), "utf8");

const css = `
@font-face{font-family:G;src:url(data:font/woff2;base64,${readFileSync(resolve(root,"fonts/inter-tight-latin-wght-normal.woff2")).toString("base64")});font-weight:100 900}
@font-face{font-family:M;src:url(data:font/woff2;base64,${readFileSync(resolve(root,"fonts/ibm-plex-mono-latin-400-normal.woff2")).toString("base64")})}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:G,sans-serif;color:#141C2B;font-feature-settings:"tnum";-webkit-print-color-adjust:exact}
.mono{font-family:M,monospace;font-size:9pt;letter-spacing:.02em}
.lab{font-size:7pt;letter-spacing:.12em;text-transform:uppercase;font-weight:500;color:#5B6676}
.rule{border-top:.5pt solid #2A3F5A}
`;
const dms = (v, pos, neg) => {
  const a = Math.abs(v), d = Math.floor(a), m = Math.floor((a - d) * 60), s = Math.round(((a - d) * 60 - m) * 60);
  return `${d}°${String(m).padStart(2, "0")}′${String(s).padStart(2, "0")}″${v >= 0 ? pos : neg}`;
};
const n = (x) => x.toLocaleString("en-GB").replace(/,/g, " ");
const regionName = (id) => regions.find((r) => r.id === id)?.name ?? id;

function dossier(p) {
  const rows = [
    ["Reference", p.ref], ["Region", regionName(p.region)], ["Locality", `${p.locality} (${p.province})`],
    ["Coordinates", `${dms(p.coords.lat, "N", "S")}  ${dms(p.coords.lon, "E", "W")}`],
    ["Altitude", `${p.altitude} m a.s.l.`], ["Orientation", `${p.orientation} · ${p.bearing}°`],
    ["Living area", `${n(p.living)} m²`], ["Plot", p.plot ? `${n(p.plot)} m²` : "—"],
    ["Rooms / bedrooms / baths", [p.rooms, p.bedrooms, p.bathrooms].map((x) => x ?? "—").join(" / ")],
    ["Year", p.year], ["Architect", p.architect], ["Energy class", p.energy],
    ["Price", p.price ? `EUR ${n(p.price)}` : "On request"],
  ];
  return `<!doctype html><html><head><style>${css}
  @page{size:A4;margin:0}
  .page{width:210mm;height:297mm;position:relative;overflow:hidden;page-break-after:always}
  .cover{background:#141C2B;color:#fff}
  .cover img{position:absolute;inset:0;width:100%;height:62%;object-fit:cover}
  .cover .t{position:absolute;left:16mm;right:16mm;bottom:18mm}
  .cover .lab{color:#A9B2BF}
  h1{font-weight:300;font-size:34pt;letter-spacing:-.035em;line-height:1;margin:6mm 0 5mm}
  .logo svg{height:6mm;width:auto}
  .inner{padding:16mm;background:#EDEBE6;height:100%}
  table{width:100%;border-collapse:collapse;margin-top:6mm}
  td{padding:2.4mm 0;border-top:.5pt solid #2A3F5A;font-size:9.5pt;vertical-align:top}
  td:first-child{width:45%}
  p{font-size:10pt;line-height:1.5;margin-top:4mm;max-width:150mm}
  .foot{position:absolute;left:16mm;right:16mm;bottom:12mm;font-size:7pt;line-height:1.5;color:#5B6676}
  </style></head><body>
  <section class="page cover">
    <img src="data:image/webp;base64,${readFileSync(resolve(root, `public/plates/${p.ref.toLowerCase()}-exterior.webp`)).toString("base64")}">
    <div class="t">
      <div class="logo">${logoWhite}</div>
      <div class="rule" style="border-color:#2A3F5A;margin-top:10mm"></div>
      <div class="lab" style="margin-top:4mm">Dossier · ${p.ref} · ${regionName(p.region)}</div>
      <h1>${p.title}</h1>
      <div class="mono" style="color:#A9B2BF">${dms(p.coords.lat, "N", "S")}  ${dms(p.coords.lon, "E", "W")}  ·  ${p.altitude} m a.s.l.</div>
      <p style="color:#fff;margin-top:6mm">${p.summary}</p>
    </div>
  </section>
  <section class="page"><div class="inner">
    <div class="logo">${logoNavy}</div>
    <div class="lab" style="margin-top:10mm">01 · Specification</div>
    <table>${rows.map(([k, v]) => `<tr><td class="lab">${k}</td><td class="mono">${v}</td></tr>`).join("")}</table>
    <div class="lab" style="margin-top:10mm">02 · The residence</div>
    ${p.description.map((t) => `<p>${t}</p>`).join("")}
    <div class="lab" style="margin-top:8mm">03 · History</div>
    <p>${p.history}</p>
    <div class="foot rule" style="padding-top:3mm">PLACEHOLDER DOSSIER — all data is invented for design purposes. Information is indicative and subject to verification; it does not constitute an offer. Alta Vista Properties · A LegaC company. Alta Vista's brokerage activity is separate from the investment activities of LegaC Capital AG.</div>
  </div></section>
  </body></html>`;
}

const og = `<!doctype html><html><head><style>${css}
body{width:1200px;height:630px;background:#141C2B;color:#fff;position:relative;overflow:hidden}
.logo{position:absolute;left:72px;top:64px}.logo svg{height:40px;width:auto}
h1{position:absolute;left:72px;bottom:120px;font-weight:300;font-size:76px;letter-spacing:-.04em;line-height:.98}
.b{position:absolute;left:72px;right:72px;bottom:64px;border-top:1px solid #2A3F5A;padding-top:18px;display:flex;justify-content:space-between;color:#A9B2BF}
.h{position:absolute;left:0;right:0;top:300px;border-top:1px solid #2A3F5A}
.c{position:absolute;font:300 20px G;color:#9DB4CF}
</style></head><body>
<div class="h"></div><span class="c" style="left:65px;top:286px">+</span><span class="c" style="right:65px;top:286px">+</span>
<div class="logo">${logoWhite}</div>
<h1>A considered<br>view.</h1>
<div class="b mono"><span>45°27′51″N  9°11′24″E</span><span class="lab" style="color:#A9B2BF">A LegaC company</span></div>
</body></html>`;

mkdirSync(resolve(root, "public/dossiers"), { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(og, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: resolve(root, "public/og.png") });
for (const p of properties) {
  await page.setContent(dossier(p), { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: resolve(root, `public/dossiers/${p.ref.toLowerCase()}.pdf`), format: "A4", printBackground: true, preferCSSPageSize: true });
}
await browser.close();
console.log("og.png +", properties.length, "dossiers");
