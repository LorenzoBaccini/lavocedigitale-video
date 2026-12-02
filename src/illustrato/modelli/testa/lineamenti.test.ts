import { test } from "node:test";
import assert from "node:assert/strict";

import { lineamenti, mescola } from "./lineamenti.ts";

test("la sorpresa alza le sopracciglia e apre gli occhi e la bocca", () => {
  const n = lineamenti("neutra");
  const s = lineamenti("sorpresa");
  assert.ok(s.sopracciglio.alto > n.sopracciglio.alto);
  assert.ok(s.occhio.apertura > n.occhio.apertura);
  assert.ok(s.bocca.apertura > n.bocca.apertura);
});

test("il sorriso alza gli angoli della bocca, la preoccupazione li abbassa", () => {
  assert.ok(lineamenti("serena").bocca.angoli > 0);
  assert.ok(lineamenti("preoccupata").bocca.angoli < 0);
});

test("la rabbia inclina le sopracciglia verso il naso, la preoccupazione al contrario", () => {
  assert.ok(lineamenti("arrabbiata").sopracciglio.inclinazione < 0);
  assert.ok(lineamenti("preoccupata").sopracciglio.inclinazione > 0);
});

test("ogni espressione tiene i valori nei limiti del disegno", () => {
  for (const e of ["neutra", "serena", "preoccupata", "sorpresa", "arrabbiata", "concentrata"] as const) {
    const l = lineamenti(e);
    assert.ok(l.occhio.apertura > 0.2 && l.occhio.apertura <= 1.2, e);
    assert.ok(Math.abs(l.bocca.angoli) <= 1 && l.bocca.apertura >= 0 && l.bocca.apertura <= 1, e);
  }
});

test("a meta' passaggio il viso sta fra le due espressioni", () => {
  const n = lineamenti("neutra");
  const s = lineamenti("sorpresa");
  const m = mescola(n, s, 0.5);
  assert.ok(m.sopracciglio.alto > n.sopracciglio.alto && m.sopracciglio.alto < s.sopracciglio.alto);
  assert.deepEqual(mescola(n, s, 0), n);
  assert.deepEqual(mescola(n, s, 1), s);
});
