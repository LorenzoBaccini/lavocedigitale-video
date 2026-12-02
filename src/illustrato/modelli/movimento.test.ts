import { test } from "node:test";
import assert from "node:assert/strict";

import { battito, labbra, PASSAGGIO, parlaOra, respiro, tappa } from "./movimento.ts";

test("la tappa in corso e' l'ultima iniziata, e il passaggio dalla precedente dura PASSAGGIO fotogrammi", () => {
  const tappe = [{ da: 0, v: "ferma" }, { da: 30, v: "telefono" }];
  assert.deepEqual(tappa(tappe, 10), { prima: "ferma", ora: "ferma", t: 1 });
  const meta = tappa(tappe, 30 + PASSAGGIO / 2);
  assert.equal(meta.prima, "ferma");
  assert.equal(meta.ora, "telefono");
  assert.ok(meta.t > 0.3 && meta.t < 0.7);
  assert.equal(tappa(tappe, 30 + PASSAGGIO).t, 1);
});

test("le palpebre battono ogni pochi secondi e restano aperte quasi sempre", () => {
  const chiuse = Array.from({ length: 300 }, (_, f) => battito(f, 7)).filter((v) => v > 0.5).length;
  assert.ok(chiuse >= 4 && chiuse <= 20, `fotogrammi chiusi: ${chiuse}`);
});

test("due persone non sbattono le palpebre insieme", () => {
  const a = Array.from({ length: 300 }, (_, f) => battito(f, 3) > 0.5);
  const b = Array.from({ length: 300 }, (_, f) => battito(f, 11) > 0.5);
  assert.notDeepEqual(a, b);
});

test("chi parla apre e chiude la bocca, con qualche pausa", () => {
  const v = Array.from({ length: 120 }, (_, f) => labbra(f, 5));
  assert.ok(v.some((x) => x >= 0.8));
  assert.ok(v.some((x) => x === 0));
  assert.ok(v.every((x) => x >= 0 && x <= 1));
});

test("il respiro e' un movimento piccolo", () => {
  for (let f = 0; f < 200; f += 7) for (const a of Object.values(respiro(f, 9))) assert.ok(Math.abs(a) < 0.05);
});

test("si parla solo nei tratti indicati", () => {
  assert.ok(parlaOra([[10, 20]], 15));
  assert.ok(!parlaOra([[10, 20]], 20));
  assert.ok(!parlaOra(undefined, 15));
});
