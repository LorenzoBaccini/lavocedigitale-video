import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { MONTAGGI } from "../../editoriale/variante.ts";
import type { Storyboard } from "../../storyboard/tipi.ts";
import type { Scelte } from "./regia.ts";
import { regiaDi } from "./regia.ts";

const leggi = (nome: string): Storyboard => JSON.parse(readFileSync(new URL(`../../../fixtures/${nome}.storyboard.json`, import.meta.url), "utf8"));
const veloce = leggi("veloce");
const BASE: Scelte = { ambiente: "cucina", spiega: "teo", ascolta: "bea", montaggio: "classico" };

test("la regia e' la stessa a ogni render dello stesso copione", () => {
  assert.deepEqual(regiaDi(veloce, BASE), regiaDi(veloce, BASE));
});

test("una recita per frase, e l'ultima e' sempre rivolta a chi guarda", () => {
  for (const montaggio of MONTAGGI) {
    const r = regiaDi(veloce, { ...BASE, montaggio });
    assert.equal(r.frasi.length, veloce.frasi.length);
    assert.equal(r.frasi[r.frasi.length - 1].inquadratura, "fronte", montaggio);
  }
});

test("ogni schema apre in un modo suo: chi guarda il feed vede un primo fotogramma diverso", () => {
  const aperture = MONTAGGI.map((montaggio) => regiaDi(veloce, { ...BASE, montaggio }).frasi[0].inquadratura);
  assert.deepEqual(aperture, ["largo", "ascolta", "largo", "fronte"]);
  assert.notDeepEqual(regiaDi(veloce, BASE).frasi.map((f) => f.inquadratura), regiaDi(veloce, { ...BASE, montaggio: "dialogo" }).frasi.map((f) => f.inquadratura));
});

test("la stessa inquadratura stretta non torna due frasi di fila, in nessuno schema", () => {
  for (const montaggio of MONTAGGI) {
    for (const nome of ["veloce", "tutte-le-scene", "tutte-le-scene-2", "scene-nuove"]) {
      const f = regiaDi(leggi(nome), { ...BASE, montaggio }).frasi;
      for (let i = 1; i < f.length; i++) {
        if (f[i].inquadratura === "spiega" || f[i].inquadratura === "ascolta") assert.notEqual(f[i].inquadratura, f[i - 1].inquadratura, `${montaggio} ${nome} frase ${i}`);
      }
    }
  }
});

test("set e persone sono quelli della variante", () => {
  const r = regiaDi(veloce, { ambiente: "bar", spiega: "marco", ascolta: "luca", montaggio: "dialogo" });
  assert.deepEqual([r.ambiente, r.spiega, r.ascolta], ["bar", "marco", "luca"]);
});

test("il cartello c'e' solo dove la frase ha un dato", () => {
  const r = regiaDi(veloce, BASE);
  veloce.frasi.forEach((f, i) => {
    if (f.scena.tipo === "data" || f.scena.tipo === "checklist") assert.equal(r.frasi[i].cartello, true, `frase ${i}`);
    if (f.scena.tipo === "chiusura") assert.equal(r.frasi[i].cartello, false);
  });
});

test("il braccio teso verso chi ascolta c'e' solo nel largo: stretti, la mano resta vicino al busto o chi spiega sta fuori campo con le braccia giu'", () => {
  for (const montaggio of MONTAGGI) {
    for (const nome of ["veloce", "tutte-le-scene", "scene-nuove"]) {
      for (const f of regiaDi(leggi(nome), { ...BASE, montaggio }).frasi) {
        if (f.inquadratura !== "largo") assert.notEqual(f.spiega.posa, "spiega", `${montaggio} ${nome} ${f.inquadratura}`);
        if (f.inquadratura === "ascolta") assert.equal(f.spiega.posa, "ferma");
      }
    }
  }
});
