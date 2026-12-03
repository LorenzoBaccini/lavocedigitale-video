import { test } from "node:test";
import assert from "node:assert/strict";

import type { Variante } from "../../editoriale/variante.ts";
import { VARIANTE_BASE } from "../../editoriale/variante.ts";
import type { Storyboard } from "../../storyboard/tipi.ts";
import { adattaAllaStoria } from "./contesto.ts";

const storia = (slug: string, ...testi: string[]): Storyboard => ({ slug, frasi: testi.map((testo) => ({ testo, chiave: "", scena: { tipo: "teaser", testo: "" } })) });
const v = VARIANTE_BASE;

test("il set viene dalla storia: bonifico allo sportello, mail di lavoro in ufficio, pacco in strada", () => {
  assert.equal(adattaAllaStoria(v, storia("bonifico-falso-banca", "Il bonifico parte dal tuo conto."), []).ambiente, "sportello");
  assert.equal(adattaAllaStoria(v, storia("phishing-mail-aziendale", "La mail sembra del tuo ufficio."), []).ambiente, "ufficio");
  assert.equal(adattaAllaStoria(v, storia("pacco-in-giacenza", "Il corriere non ha consegnato il pacco."), []).ambiente, "strada");
  assert.equal(adattaAllaStoria(v, storia("router-casa-wifi", "Il router di casa va aggiornato."), []).ambiente, "soggiorno");
});

test("il set della storia cede il posto se era negli ultimi due video", () => {
  const recenti: Partial<Variante>[] = [{ ambiente: "sportello" }, { ambiente: "cucina" }];
  const scelto = adattaAllaStoria(v, storia("bonifico-falso-banca", "Il bonifico parte dal tuo conto, dopo un sms."), recenti).ambiente;
  assert.notEqual(scelto, "sportello");
  assert.notEqual(scelto, "cucina");
});

test("chi ascolta viene dalla storia, e non e' lo stesso del video prima", () => {
  assert.equal(adattaAllaStoria(v, storia("truffa-studenti-tiktok", "Su TikTok i ragazzi ci cascano."), []).ascolta, "luca");
  assert.equal(adattaAllaStoria(v, storia("bolletta-luce-doppia", "La bolletta di casa arriva doppia."), []).ascolta, "anna");
  assert.notEqual(adattaAllaStoria(v, storia("truffa-studenti-tiktok", "Su TikTok i ragazzi ci cascano."), [{ ascolta: "luca" }]).ascolta, "luca");
});

test("per i pensionati ascolta la nonna, anche se c'era nel video prima", () => {
  assert.equal(adattaAllaStoria(v, storia("sms-falso-inps-pensione", "L'Inps non chiede dati via sms."), [{ ascolta: "nonna" }]).ascolta, "nonna");
});

test("il resto della variante non cambia", () => {
  const a = adattaAllaStoria({ ...v, montaggio: "dialogo", spiega: "marco" }, storia("x", "Una frase qualunque."), []);
  assert.equal(a.montaggio, "dialogo");
  assert.equal(a.spiega, "marco");
});

test("senza indizi nella storia non compaiono la nonna ne' lo sportello", () => {
  for (const slug of ["a", "b", "c", "d", "e", "f", "g", "h"]) {
    const a = adattaAllaStoria(v, storia(slug, "Una novita' generica di tecnologia."), []);
    assert.notEqual(a.ascolta, "nonna", slug);
    assert.notEqual(a.ambiente, "sportello", slug);
  }
});
