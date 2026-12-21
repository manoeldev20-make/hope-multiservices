// Vectorise un logo bicolore : une couche potrace par couleur d'encre.
// Usage : node trace.mjs <image> <outDir>
import Jimp from "jimp";
import potrace from "potrace";
import fs from "node:fs";
import path from "node:path";

const [, , input, outDir] = process.argv;
const SCALE = 4; // on agrandit les masques pour des courbes plus lisses

const BG = [0xf2, 0xf2, 0xf2];
const INKS = {
  navy: { rgb: [0x01, 0x31, 0x83], hex: "#013183" },
  gold: { rgb: [0xd3, 0xae, 0x35], hex: "#D3AE35" },
};

const img = await Jimp.read(input);
const { width: W, height: H } = img.bitmap;

// Couverture d'une encre en un pixel : projection sur le segment fond -> encre
function coverage(px, ink) {
  const v = ink.map((c, i) => c - BG[i]);
  const p = px.map((c, i) => c - BG[i]);
  const t = (v[0] * p[0] + v[1] * p[1] + v[2] * p[2]) / (v[0] ** 2 + v[1] ** 2 + v[2] ** 2);
  return Math.max(0, Math.min(1, t));
}
function classify(px) {
  const [r, , b] = px;
  if (b - r > 40) return "navy";
  if (r - b > 50) return "gold";
  return null;
}

// Zone du logo : tout ce qui est encré au-dessus de la signature (y < 680)
let box = { x0: W, y0: H, x1: 0, y1: 0 };
img.scan(0, 0, W, 680, (x, y, idx) => {
  const d = img.bitmap.data;
  const px = [d[idx], d[idx + 1], d[idx + 2]];
  const k = classify(px);
  if (k && coverage(px, INKS[k].rgb) > 0.5) {
    box.x0 = Math.min(box.x0, x); box.y0 = Math.min(box.y0, y);
    box.x1 = Math.max(box.x1, x); box.y1 = Math.max(box.y1, y);
  }
});
console.log("bbox", box);

async function mask(inkName, region) {
  const { x0, y0, x1, y1 } = region;
  const w = x1 - x0 + 1, h = y1 - y0 + 1;
  const m = new Jimp(w, h, 0xffffffff);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = Jimp.intToRGBA(img.getPixelColor(x0 + x, y0 + y));
    const px = [c.r, c.g, c.b];
    // Bleu : pas de filtre de teinte, pour couvrir aussi les pixels mêlés or/bleu
    // de la jonction (le bleu passe sous l'or, qui est dessiné par-dessus).
    const navy = coverage(px, INKS.navy.rgb);
    const gold = classify(px) === "gold" ? coverage(px, INKS.gold.rgb) : 0;
    const cov = inkName === "navy" ? navy : inkName === "gold" ? gold : Math.max(navy, gold);
    const g = Math.round(255 * (1 - cov));
    m.setPixelColor(Jimp.rgbaToInt(g, g, g, 255), x, y);
  }
  m.resize(w * SCALE, h * SCALE, Jimp.RESIZE_BICUBIC);
  m.blur(SCALE / 2); // gomme l'escalier des pixels JPG avant le seuil
  return m;
}

async function trace(jimpImg) {
  const buf = await jimpImg.getBufferAsync(Jimp.MIME_PNG);
  return new Promise((resolve, reject) => {
    const t = new potrace.Potrace({ threshold: 128, turdSize: 40, alphaMax: 1.1, optTolerance: 0.6 });
    t.loadImage(buf, (err) => (err ? reject(err) : resolve(t)));
  });
}

async function build(name, region, colors) {
  const pad = 2;
  const r = { x0: region.x0 - pad, y0: region.y0 - pad, x1: region.x1 + pad, y1: region.y1 + pad };
  const w = r.x1 - r.x0 + 1, h = r.y1 - r.y0 + 1;
  const layers = {};
  for (const ink of ["gold", "navy", "all"]) {
    const t = await trace(await mask(ink, r));
    // chemin seul, ramené à l'échelle d'origine
    layers[ink] = t.getPathTag("COLOR", { x: 1 / SCALE, y: 1 / SCALE }).match(/ d="([^"]+)"/)[1];
  }
  for (const [variant, fill] of Object.entries(colors)) {
    const body =
      fill.navy === fill.gold
        ? `<path fill="${fill.navy}" fill-rule="evenodd" d="${layers.all}"/>`
        : `<path fill="${fill.navy}" fill-rule="evenodd" d="${layers.navy}"/>` +
          `<path fill="${fill.gold}" fill-rule="evenodd" d="${layers.gold}"/>`;
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Hope Multiservices">` +
      body +
      `</svg>\n`;
    const file = path.join(outDir, `${name}${variant}.svg`);
    fs.writeFileSync(file, svg);
    console.log(file, (svg.length / 1024).toFixed(1) + " Ko");
  }
}

fs.mkdirSync(outDir, { recursive: true });
const COLOR = { "": { navy: INKS.navy.hex, gold: INKS.gold.hex } };
const COLORS = {
  ...COLOR,
  "-sur-fond-bleu": { navy: "#FFFFFF", gold: INKS.gold.hex },
  "-blanc": { navy: "#FFFFFF", gold: "#FFFFFF" },
};

// Logo complet
await build("logo-hope-multiservices", box, COLORS);

// Monogramme seul : partie gauche, avant l'écart qui précède « HOPE »
let gapX = box.x0;
for (let x = box.x0 + 40; x < box.x1; x++) {
  let ink = false;
  for (let y = box.y0; y <= box.y1 && !ink; y++) {
    const c = Jimp.intToRGBA(img.getPixelColor(x, y));
    const px = [c.r, c.g, c.b];
    const k = classify(px);
    if (k && coverage(px, INKS[k].rgb) > 0.2) ink = true;
  }
  if (!ink) { gapX = x; break; }
}
console.log("monogramme jusqu'à x =", gapX);
await build("monogramme-hm", { ...box, x1: gapX - 1 }, COLORS);
