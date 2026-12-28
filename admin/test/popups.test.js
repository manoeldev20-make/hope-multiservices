import assert from "node:assert/strict";
import { test } from "node:test";
import { fromEvent, statusOf } from "../src/lib/popups.js";

const popup = (id, more) => ({ id, pages: ["accueil"], ...more });

test("statut : un seul pop-up par page, le premier de la liste l'emporte", () => {
  const list = [popup("a"), popup("b"), popup("c", { pages: ["accueil", "contact"] }), popup("d", { off: true }), popup("e", { from: "2027-02-01" }), popup("f", { to: "2026-12-31" })];
  assert.deepEqual(list.map((p) => statusOf(p, list, "2027-01-05")), ["shown", "waiting", "shown", "off", "later", "over"]);
  list[0].off = true;
  assert.equal(statusOf(list[1], list, "2027-01-05"), "shown");
});

test("reprendre un événement : textes, dates et photos sans doublon", () => {
  const p = fromEvent({ name: { fr: "Fête du port", en: null }, place: { fr: "Cotonou" }, period: { fr: "En juin" }, text: { fr: "Deux jours." }, start: "2027-06-12", end: "2027-06-13", image: "media/a.webp", hero: { image: "media/a.webp#50,20" }, highlights: { items: [{ image: null }, { image: "media/b.webp" }] }, gallery: ["media/b.webp"], ambiance: "ocean" });
  assert.deepEqual(p.photos.map((x) => x.src), ["media/a.webp#50,20", "media/b.webp"]);
  assert.deepEqual([p.title.fr, p.eyebrow.fr, p.until, p.to, p.ambiance], ["Fête du port", "Cotonou · En juin", "2027-06-12", "2027-06-13", "ocean"]);
});
