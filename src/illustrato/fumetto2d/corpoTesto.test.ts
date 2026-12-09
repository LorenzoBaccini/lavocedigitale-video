import { test } from "node:test";
import assert from "node:assert/strict";

import { CORPO_MINIMO, corpoPerLarghezza, GLIFO_NERO, paroleDi } from "./corpoTesto.ts";

test("la parola piu' lunga sta nella larghezza al corpo calcolato", () => {
  for (const testo of ["ANNUNCIO SPONSORIZZATO", "INVESTENDO", "VERIFICA", "UN TESTO DI PAROLE CORTE"]) {
    const corpo = corpoPerLarghezza(testo, 778, 112);
    const lunga = Math.max(...paroleDi(testo).map((p) => p.length));
    assert.ok(lunga * GLIFO_NERO * corpo <= 778, `${testo} a ${corpo}`);
  }
});

test("una parola lunga rimpicciolisce, una corta resta al massimo", () => {
  assert.ok(corpoPerLarghezza("SPONSORIZZATO", 778, 112) < 112);
  assert.equal(corpoPerLarghezza("TRUFFA", 778, 112), 112);
});

test("mai sotto il minimo: la parola che non entra nemmeno li' la segnala il controllo", () => {
  assert.equal(corpoPerLarghezza("ANTICOSTITUZIONALISSIMAMENTE", 300, 112), CORPO_MINIMO);
});

test("in una colonna stretta il corpo scende", () => {
  assert.ok(corpoPerLarghezza("VERIFICA", 324, 70) < corpoPerLarghezza("VERIFICA", 778, 70));
});
