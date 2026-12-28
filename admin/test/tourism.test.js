import assert from "node:assert/strict";
import { test } from "node:test";
import { displayed, eventStatus, nextFeatured } from "../src/lib/tourism.js";

const event = (id, start, end, more) => ({ id, start, end, lead: 30, visible: true, featured: true, ...more });
const vodun = event("vodun", "2027-01-02", "2027-01-09", { lead: 75 });
const port = event("port", "2027-01-20", null);

test("statut d'un événement", () => {
  assert.equal(eventStatus({ start: null }, "2027-01-01"), "tba");
  assert.equal(eventStatus(vodun, "2027-01-01"), "soon");
  assert.equal(eventStatus(vodun, "2027-01-09"), "live");
  assert.equal(eventStatus(port, "2027-01-21"), "past");
});

test("affichage automatique : événement en cours, puis le suivant, puis la saison", () => {
  const events = [port, vodun];
  assert.equal(displayed(events, "auto", "2026-12-28").event, vodun);
  assert.equal(displayed(events, "auto", "2027-01-09").event, vodun);
  assert.equal(displayed(events, "auto", "2027-01-10").event, port);
  assert.deepEqual(displayed(events, "auto", "2027-02-01"), { season: "year" });
  assert.deepEqual(displayed(events, "auto", "2027-07-14"), { season: "summer" });
  assert.equal(nextFeatured(events, "2026-10-01"), vodun);
});

test("affichage choisi, événement masqué ou pas à la une", () => {
  assert.deepEqual(displayed([vodun], "summer", "2026-12-28"), { season: "summer" });
  assert.equal(displayed([vodun, port], "port", "2026-12-28").event, port);
  assert.deepEqual(displayed([{ ...vodun, visible: false }], "vodun", "2026-12-28"), { season: "year" });
  assert.deepEqual(displayed([{ ...vodun, featured: false }], "auto", "2026-12-28"), { season: "year" });
});
