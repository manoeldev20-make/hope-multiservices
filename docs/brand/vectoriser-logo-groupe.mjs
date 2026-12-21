// Vectorise le logo HOPE Groupe (une seule encre claire sur fond bleu nuit).
// Usage : node trace-groupe.mjs <image> <outDir>
import Jimp from "jimp";
import potrace from "potrace";
import fs from "node:fs";
import path from "node:path";

const [, , input, outDir] = process.argv;
const SCALE = 4;
const BG = [0x03, 0x23, 0x4c];
const INK = [0xfb, 0xf1, 0x9c];

const img = await Jimp.read(input);
const { width: W, height: H } = img.bitmap;
const lum = ([r, g, b]) => 0.299 * r + 0.587 * g + 0.114 * b;
const cov = (px) => Math.max(0, Math.min(1, (lum(px) - lum(BG)) / (lum(INK) - lum(BG))));
const rgbAt = (x, y) => {
  const c = Jimp.intToRGBA(img.getPixelColor(x, y));
  return [c.r, c.g, c.b];
};

function bbox(yMax) {
  const b = { x0: W, y0: H, x1: 0, y1: 0 };
  for (let y = 0; y < yMax; y++)
    for (let x = 0; x < W; x++)
      if (cov(rgbAt(x, y)) > 0.5) {
        b.x0 = Math.min(b.x0, x); b.y0 = Math.min(b.y0, y);
        b.x1 = Math.max(b.x1, x); b.y1 = Math.max(b.y1, y);
      }
  return b;
}

async function tracePath(r) {
  const w = r.x1 - r.x0 + 1, h = r.y1 - r.y0 + 1;
  const m = new Jimp(w, h, 0xffffffff);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const g = Math.round(255 * (1 - cov(rgbAt(r.x0 + x, r.y0 + y))));
      m.setPixelColor(Jimp.rgbaToInt(g, g, g, 255), x, y);
    }
  m.resize(w * SCALE, h * SCALE, Jimp.RESIZE_BICUBIC).blur(SCALE / 2);
  const buf = await m.getBufferAsync(Jimp.MIME_PNG);
  const t = await new Promise((res, rej) => {
    const p = new potrace.Potrace({ threshold: 128, turdSize: 40, alphaMax: 1.1, optTolerance: 0.6 });
    p.loadImage(buf, (e) => (e ? rej(e) : res(p)));
  });
  return { d: t.getPathTag("C", { x: 1 / SCALE, y: 1 / SCALE }).match(/ d="([^"]+)"/)[1], w, h };
}

// Dégradé d'origine : or soutenu en haut à droite, or pâle ailleurs
const gradient = (w, h) =>
  `<defs><linearGradient id="hg-or" gradientUnits="userSpaceOnUse" x1="${w}" y1="0" x2="${w * 0.55}" y2="${h * 0.45}">` +
  `<stop offset="0" stop-color="#DDB65C"/><stop offset="1" stop-color="#FBF19C"/></linearGradient></defs>`;

const VARIANTS = {
  "-or": "url(#hg-or)", // fonds sombres (rendu d'origine)
  "-marine": "#03234C", // fonds clairs
  "-blanc": "#FFFFFF", // photos et fonds sombres
};

async function build(name, region) {
  const pad = 2;
  const r = { x0: region.x0 - pad, y0: region.y0 - pad, x1: region.x1 + pad, y1: region.y1 + pad };
  const { d, w, h } = await tracePath(r);
  for (const [suffix, fill] of Object.entries(VARIANTS)) {
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="HOPE Groupe">` +
      (fill.startsWith("url") ? gradient(w, h) : "") +
      `<path fill="${fill}" fill-rule="evenodd" d="${d}"/></svg>\n`;
    const file = path.join(outDir, `${name}${suffix}.svg`);
    fs.writeFileSync(file, svg);
    console.log(file, (svg.length / 1024).toFixed(1) + " Ko");
  }
}

fs.mkdirSync(outDir, { recursive: true });
const full = bbox(H);
console.log("logo", full);
await build("logo-hope-groupe", full);

// Monogramme seul : on s'arrête au-dessus du texte « HOPE GROUPE »
let gapY = full.y1;
for (let y = full.y0 + 300; y < full.y1; y++) {
  let ink = false;
  for (let x = full.x0; x <= full.x1 && !ink; x++) if (cov(rgbAt(x, y)) > 0.2) ink = true;
  if (!ink) { gapY = y; break; }
}
const mono = bbox(gapY);
console.log("monogramme", mono);
await build("monogramme-hg", mono);
