import assert from "node:assert/strict";
import { test } from "node:test";
import { conflict, length, moved, place, range, rowsOf } from "../src/lib/planning.js";

const villa = { kind: "logements", product: "villa", unit: 1 };
const rav4 = { kind: "vehicules", product: "rav4", unit: 1 };
const entries = [
  { id: 1, ...villa, start: "2027-01-04", end: "2027-01-08" },
  { id: 2, ...rav4, start: "2027-01-04", end: "2027-01-06" },
];

test("logement : on arrive le jour d'un départ ; véhicule : le jour du retour compte", () => {
  assert.equal(conflict(entries, { ...villa, start: "2027-01-08", end: "2027-01-10" }), undefined);
  assert.equal(conflict(entries, { ...villa, start: "2027-01-07", end: "2027-01-10" }).id, 1);
  assert.equal(conflict(entries, { ...rav4, start: "2027-01-06", end: "2027-01-07" }).id, 2);
  assert.equal(conflict(entries, { ...rav4, unit: 2, start: "2027-01-06", end: "2027-01-07" }), undefined);
  assert.equal(conflict(entries, { ...entries[0], start: "2027-01-05" }), undefined, "ses propres dates ne gênent pas");
});

test("sélection à la souris, dans les deux sens", () => {
  assert.deepEqual(range(villa, "2027-01-09", "2027-01-07"), { ...villa, start: "2027-01-07", end: "2027-01-09" });
  assert.equal(range(villa, "2027-01-09", "2027-01-09").end, "2027-01-10", "au moins une nuit");
  assert.equal(range(rav4, "2027-01-09", "2027-01-09").end, "2027-01-09", "un jour");
});

test("déplacer et étirer, sans passer sous une nuit ou un jour", () => {
  assert.deepEqual([moved(entries[0], "move", 3).start, moved(entries[0], "move", 3).end], ["2027-01-07", "2027-01-11"]);
  assert.equal(moved(entries[0], "end", -10).end, "2027-01-05");
  assert.equal(moved(entries[0], "start", 10).start, "2027-01-07");
  assert.equal(moved(entries[1], "end", -10).end, "2027-01-04");
  assert.equal(moved(entries[0], "move", 0, { ...villa, product: "studio" }).product, "studio");
});

test("lignes : une par exemplaire, filtres et dates libres", () => {
  const products = [{ kind: "logements", id: "villa", name: "Villa Olympe", area: "Haie Vive", units: 1 }, { kind: "vehicules", id: "rav4", name: "Toyota RAV4", area: "Cotonou", units: 2 }];
  assert.deepEqual(rowsOf(products, entries).map((r) => r.label), ["Villa Olympe", "Toyota RAV4 n° 1", "Toyota RAV4 n° 2"]);
  assert.equal(rowsOf(products, entries, { search: "olymp" }).length, 1);
  assert.deepEqual(rowsOf(products, entries, { free: { start: "2027-01-05", end: "2027-01-06" } }).map((r) => r.key), ["vehicules:rav4:2"]);
  assert.equal(rowsOf([{ ...products[1], units: 1 }], [{ ...rav4, unit: 2 }]).length, 2, "un exemplaire retiré garde ses dates");
});

test("durée et position", () => {
  assert.equal(length(entries[0]).text, "4 nuits");
  assert.equal(length(entries[1]).text, "3 jours");
  assert.deepEqual(place(entries[0], "2027-01-01"), { left: 3.5, width: 4 });
  assert.deepEqual(place(entries[1], "2027-01-01"), { left: 3, width: 3 });
});
