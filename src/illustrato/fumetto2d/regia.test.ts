import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import type { Storyboard } from "../../storyboard/tipi.ts";
import { regiaDi } from "./regia.ts";

const leggi = (nome: string): Storyboard => JSON.parse(readFileSync(new URL(`../../../fixtures/${nome}.storyboard.json`, import.meta.url), "utf8"));
const veloce = leggi("veloce");

test("la regia e' la stessa a ogni render dello stesso copione", () => {
  assert.deepEqual(regiaDi(veloce), regiaDi(veloce));
});

test("una recita per frase: la prima larga col telefono, l'ultima rivolta a chi guarda", () => {
  const r = regiaDi(veloce);
  assert.equal(r.frasi.length, veloce.frasi.length);
  assert.equal(r.frasi[0].inquadratura, "largo");
  assert.equal(r.frasi[0].ascolta.posa, "telefono");
  assert.equal(r.frasi[r.frasi.length - 1].inquadratura, "fronte");
});

test("spiega sempre Teo, che ha la voce maschile del video; ascolta un'altra persona", () => {
  for (const nome of ["veloce", "reperti", "tutte-le-scene", "matrice-01", "matrice-07"]) {
    const r = regiaDi(leggi(nome));
    assert.equal(r.spiega, "teo", nome);
    assert.notEqual(r.spiega, r.ascolta, nome);
  }
});

test("la stessa inquadratura stretta non torna due frasi di fila", () => {
  for (const nome of ["veloce", "tutte-le-scene", "tutte-le-scene-2", "scene-nuove"]) {
    const f = regiaDi(leggi(nome)).frasi;
    for (let i = 1; i < f.length; i++) {
      if (f[i].inquadratura === "spiega" || f[i].inquadratura === "ascolta") assert.notEqual(f[i].inquadratura, f[i - 1].inquadratura, `${nome} frase ${i}`);
    }
  }
});

test("le truffe a pensionati e Poste le riceve la nonna", () => {
  const sb: Storyboard = { ...veloce, slug: "sms-falso-inps-pensione", frasi: veloce.frasi };
  assert.equal(regiaDi(sb).ascolta, "nonna");
});

test("il set viene dalla storia: un pacco in consegna e' in strada, una bolletta in casa", () => {
  assert.equal(regiaDi({ ...veloce, slug: "truffa-pacco-in-giacenza" }).ambiente, "strada");
  const bolletta: Storyboard = { slug: "x", frasi: [{ testo: "La bolletta della luce arriva doppia.", chiave: "doppia", scena: { tipo: "teaser", testo: "" } }] };
  assert.equal(regiaDi(bolletta).ambiente, "soggiorno");
});

test("il cartello c'e' solo dove la frase ha un dato", () => {
  const r = regiaDi(veloce);
  veloce.frasi.forEach((f, i) => {
    if (f.scena.tipo === "data" || f.scena.tipo === "checklist") assert.equal(r.frasi[i].cartello, true, `frase ${i}`);
    if (f.scena.tipo === "chiusura") assert.equal(r.frasi[i].cartello, false);
  });
});
