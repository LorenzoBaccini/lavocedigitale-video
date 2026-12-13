import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import type { Storyboard } from "../src/storyboard/tipi.ts";
import type { ArticoloVideo } from "./articolo.ts";
import { leggiProblemi, MAX_PROBLEMI, promptLettore, rendiChiaro, spiegaErrori } from "./chiarezza.ts";

const FIXTURE = readFileSync(new URL("../fixtures/veloce.storyboard.json", import.meta.url), "utf8");
const LUNGA = { durata: "lunga", gancioTesto: "posta" } as const;
const articolo: ArticoloVideo = {
  slug: "installare-windows-10-usb-dopo-fine-supporto",
  titolo: "Installare Windows 10 da USB dopo la fine del supporto",
  sottotitolo: "Si può ancora, ma con un limite",
  testo:
    "Windows 10 si può ancora installare. Dal 14 ottobre 2025 non arrivano più aggiornamenti di sicurezza. " +
    "Serve una chiavetta USB da almeno 8 GB. Con l'ESU resta protetto fino al 12 ottobre 2027.",
  url: "https://lavocedigitale.it/tecnologia/installare-windows-10-usb-dopo-fine-supporto",
  tags: [],
};
const sb = JSON.parse(FIXTURE) as Storyboard;
const CHIARO = JSON.stringify({ problemi: [] });
const PERSO = JSON.stringify({ problemi: [{ frase: 5, problema: "Non so cosa sia l'ESU.", proposta: "Poi iscrivi il PC agli aggiornamenti extra." }] });

const risponde = (risposte: (string | Error)[]) => {
  const prompt: string[] = [];
  const chiedi = async (p: string) => {
    prompt.push(p);
    const r = risposte[prompt.length - 1];
    assert.ok(r !== undefined, "chiamata di troppo");
    if (r instanceof Error) throw r;
    return r;
  };
  return { prompt, chiedi };
};
const zitto = () => {};

test("il lettore sente solo le frasi dette, numerate, e ha l'articolo per controllare i fatti", () => {
  const p = promptLettore(articolo, sb);
  assert.match(p, /\n1\. /);
  assert.ok(p.includes(sb.frasi[0].testo));
  assert.ok(p.includes("Serve una chiavetta USB da almeno 8 GB."));
  assert.ok(!p.includes('"scena"'), "le scene non si sentono: il lettore non le vede");
});

test("i problemi si leggono anche dentro un blocco di codice; frasi fuori copione e voci vuote si scartano", () => {
  const r = "```json\n" + JSON.stringify({ problemi: [{ frase: 2, problema: "Non capisco chi scrive.", proposta: "x" }, { frase: 99, problema: "fuori" }, { frase: 3, problema: " " }] }) + "\n```";
  assert.deepEqual(leggiProblemi(r, 8), [{ frase: 2, problema: "Non capisco chi scrive.", proposta: "x" }]);
  assert.deepEqual(leggiProblemi("non è json", 8), []);
  const tanti = JSON.stringify({ problemi: Array.from({ length: 9 }, (_, i) => ({ frase: 1, problema: `p${i}` })) });
  assert.equal(leggiProblemi(tanti, 8).length, MAX_PROBLEMI);
});

test("se il lettore capisce tutto il copione resta com'e', con una sola chiamata", async () => {
  const { prompt, chiedi } = risponde([CHIARO]);
  assert.equal(await rendiChiaro(articolo, sb, chiedi, LUNGA, [], zitto, zitto), sb);
  assert.equal(prompt.length, 1);
});

test("se il lettore si perde, l'autore riscrive con i problemi nel prompt e il nuovo copione valido sostituisce il vecchio", async () => {
  const nuovo = FIXTURE.replace("Poi, da Windows Update, iscrivi il PC all'ESU.", "Poi iscrivi il PC agli aggiornamenti extra, l'ESU.");
  assert.notEqual(nuovo, FIXTURE, "la fixture deve avere la frase dell'ESU");
  const conservate: string[] = [];
  const { prompt, chiedi } = risponde([PERSO, nuovo]);
  const esito = await rendiChiaro(articolo, sb, chiedi, LUNGA, [], (_, n) => conservate.push(n), zitto);
  assert.equal(prompt.length, 2);
  assert.match(prompt[1], /- frase 5: Non so cosa sia l'ESU\. Proposta: «Poi iscrivi il PC agli aggiornamenti extra\.»/);
  assert.match(prompt[1], /fra 56 e 72 parole/);
  assert.ok(esito.frasi.some((f) => f.testo.includes("aggiornamenti extra")));
  assert.equal(esito.slug, articolo.slug);
  assert.deepEqual(conservate, ["lettore", "chiaro"]);
});

test("una riscrittura con un errore di forma torna all'autore con l'errore, e la correzione passa", async () => {
  const conservate: string[] = [];
  const { prompt, chiedi } = risponde([PERSO, "non è json", FIXTURE]);
  const esito = await rendiChiaro(articolo, sb, chiedi, LUNGA, [], (_, n) => conservate.push(n), zitto);
  assert.equal(prompt.length, 3);
  assert.match(prompt[2], /non ha superato la validazione/);
  assert.match(prompt[2], /- risposta: non è JSON valido/);
  assert.equal(esito.frasi.length, sb.frasi.length);
  assert.deepEqual(conservate, ["lettore", "chiaro", "chiaro-2"]);
});

test("un errore di lunghezza torna con il testo che lo causa e quanti caratteri tagliare", () => {
  const r = JSON.stringify({ frasi: [{ scena: { evidenza: "lo lascia apposta", passi: [{ testo: "a" }, { testo: "Apri le impostazioni del router" }] } }] });
  assert.deepEqual(spiegaErrori(r, ["frasi[0].scena.evidenza: 17 caratteri, massimo 16", "frasi[0].scena.passi[1].testo: 31 caratteri, massimo 28", "frasi: troppe"]), [
    "frasi[0].scena.evidenza: 17 caratteri, massimo 16: «lo lascia apposta» va accorciato di almeno 1 caratteri, con parole più corte o una parola in meno",
    "frasi[0].scena.passi[1].testo: 31 caratteri, massimo 28: «Apri le impostazioni del router» va accorciato di almeno 3 caratteri, con parole più corte o una parola in meno",
    "frasi: troppe",
  ]);
  assert.deepEqual(spiegaErrori("non è json", ["x: 3 caratteri, massimo 2"]), ["x: 3 caratteri, massimo 2"]);
});

test("una riscrittura si corregge fino a due volte; il terzo tentativo valido passa", async () => {
  const conservate: string[] = [];
  const { prompt, chiedi } = risponde([PERSO, "non è json", "neanche", FIXTURE]);
  const esito = await rendiChiaro(articolo, sb, chiedi, LUNGA, [], (_, n) => conservate.push(n), zitto);
  assert.equal(prompt.length, 4);
  assert.equal(esito.frasi.length, sb.frasi.length);
  assert.deepEqual(conservate, ["lettore", "chiaro", "chiaro-2", "chiaro-3"]);
});

test("una riscrittura che non passa la validazione nemmeno dopo due correzioni lascia il copione di prima", async () => {
  const avvisi: string[] = [];
  const { chiedi } = risponde([PERSO, JSON.stringify({ slug: "x", frasi: [] }), "non è json", "ancora no"]);
  assert.equal(await rendiChiaro(articolo, sb, chiedi, LUNGA, [], zitto, (m) => avvisi.push(m)), sb);
  assert.match(avvisi[0], /riscrittura scartata/);
});

test("una chiamata fallita non ferma il video: resta il copione di prima", async () => {
  const { chiedi } = risponde([new Error("claude -p uscito con codice 1")]);
  assert.equal(await rendiChiaro(articolo, sb, chiedi, LUNGA, [], zitto, zitto), sb);
});
