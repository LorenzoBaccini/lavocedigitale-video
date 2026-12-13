import { test } from "node:test";
import assert from "node:assert/strict";

import { arto, capsula, liscia, mossa, onda, traccia } from "./forme.ts";

test("la capsula e' un path chiuso che arriva alla lunghezza data", () => {
  const d = capsula(300, 60, 40);
  assert.match(d, /^M .* Z$/);
  assert.ok(d.includes("300"));
});

test("l'onda chiusa ha una curva per ogni lato", () => {
  const d = onda([[0, 0], [100, 0], [100, 100], [0, 100]], 10);
  assert.equal((d.match(/Q/g) ?? []).length, 4);
  assert.ok(d.endsWith("Z"));
});

test("la curva liscia parte dal primo punto e finisce sull'ultimo", () => {
  const d = liscia([[0, 0], [10, 5], [20, 0]]);
  assert.ok(d.startsWith("M 0 0"));
  assert.ok(d.endsWith("L 20 0"));
});

test("la linea mossa parte dall'attaccatura, arriva in fondo e ondeggia di lato", () => {
  const p = mossa([[0, 0], [0, 200]], 10, 50);
  assert.deepEqual(p[0], [0, 0]);
  assert.ok(Math.abs(p[p.length - 1][1] - 200) < 0.01);
  const scarti = p.map(([x]) => Math.abs(x));
  assert.ok(Math.max(...scarti) > 9 && Math.max(...scarti) <= 10.01);
});

test("la traccia unisce i punti e si chiude a richiesta", () => {
  assert.equal(traccia([[0, 0], [1, 2]], true), "M 0 0 L 1 2 Z");
});

test("arto: chiuso, largo quanto chiesto in cima e in fondo, gonfio in mezzo", () => {
  const d = arto(200, 40, 50, 0.3, 26);
  assert.match(d, /^M -20 0 /);
  assert.match(d, /Z$/);
  assert.ok(d.includes("-13 200") && d.includes("13 200"));
});
