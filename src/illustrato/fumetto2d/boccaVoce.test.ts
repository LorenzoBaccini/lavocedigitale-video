import { test } from "node:test";
import assert from "node:assert/strict";

import { boccaDallaVoce } from "./boccaVoce.ts";

const clip = { da: 10, inviluppo: [0, 0, 0.9, 0.9, 0.9, 0.9, 0.05, 0], parole: [{ t: "no", da: 2 / 30, a: 6 / 30 }] };

test("fuori dalla clip e nei silenzi la bocca e' chiusa", () => {
  assert.deepEqual(boccaDallaVoce([clip], 5), { apri: 0, tonda: 0 });
  assert.equal(boccaDallaVoce([clip], 10).apri, 0);
  assert.equal(boccaDallaVoce([clip], 30).apri, 0);
});

test("dove la voce e' forte la bocca si apre", () => {
  assert.ok(boccaDallaVoce([clip], 13).apri > 0.6);
});

test("sulla vocale o la bocca si arrotonda, sulla consonante no", () => {
  // «no»: prima meta' la n, seconda meta' la o
  assert.equal(boccaDallaVoce([clip], 12).tonda, 0);
  assert.equal(boccaDallaVoce([clip], 15).tonda, 1);
});

test("sulle labiali m, b, p la bocca quasi si chiude", () => {
  const mamma = { da: 0, inviluppo: [0.9, 0.9, 0.9, 0.9], parole: [{ t: "m", da: 0, a: 4 / 30 }] };
  assert.ok(boccaDallaVoce([mamma], 1).apri < 0.25);
});
