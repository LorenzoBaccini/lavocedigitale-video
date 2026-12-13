import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { ambienteClaude, argomentiClaude, durataDelCopione, messaggioErrore, MODELLO_CLAUDE, scriviStoryboard, sezioneDurata, sezioneGancio, StoryboardScartato, usaCopione } from "./storyboard.ts";
import type { ArticoloVideo } from "./articolo.ts";

/** veloce: 8 frasi e 69 parole, una lunga */
const LUNGA_MISURA = { durata: "lunga", gancioTesto: "posta" } as const;
const FIXTURE = readFileSync(new URL("../fixtures/veloce.storyboard.json", import.meta.url), "utf8");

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

const scrivi = (risposte: string[]) => {
  const prompt: string[] = [];
  const chiedi = async (p: string) => {
    prompt.push(p);
    const r = risposte[prompt.length - 1];
    assert.ok(r !== undefined, "chiamata di troppo");
    return r;
  };
  return { prompt, chiedi };
};

test("restituisce lo storyboard quando il primo JSON è valido", async () => {
  const { prompt, chiedi } = scrivi([FIXTURE]);
  const sb = await scriviStoryboard(articolo, chiedi, LUNGA_MISURA);
  assert.equal(sb.slug, articolo.slug);
  assert.equal(sb.frasi.length, 8);
  assert.equal(prompt.length, 1);
  assert.ok(prompt[0].includes(articolo.titolo));
  assert.ok(prompt[0].includes("Serve una chiavetta USB da almeno 8 GB."));
});

test("riprova una volta con gli errori nel prompt quando il JSON non è valido", async () => {
  const rotto = JSON.stringify({ slug: articolo.slug, frasi: [] });
  const { prompt, chiedi } = scrivi([rotto, FIXTURE]);
  const sb = await scriviStoryboard(articolo, chiedi, LUNGA_MISURA);
  assert.equal(sb.frasi.length, 8);
  assert.equal(prompt.length, 2);
  assert.ok(prompt[1].includes("frasi"));
  assert.ok(prompt[1].includes(rotto));
});

test("la riprova chiede di toccare solo cio' che gli errori indicano e ripete le parole ammesse", async () => {
  const rotto = JSON.stringify({ slug: articolo.slug, frasi: [] });
  const { prompt, chiedi } = scrivi([rotto, FIXTURE]);
  await scriviStoryboard(articolo, chiedi, LUNGA_MISURA);
  assert.match(prompt[1], /Correggi solo quello che gli errori indicano/);
  assert.match(prompt[1], /fra 56 e 72 parole, domanda finale compresa/);
});

test("scarta dopo due JSON non validi", async () => {
  const { chiedi } = scrivi(["non è json", JSON.stringify({ slug: "x", frasi: [] })]);
  await assert.rejects(
    scriviStoryboard(articolo, chiedi, LUNGA_MISURA),
    (e: unknown) => e instanceof StoryboardScartato && e.motivo.includes("non valido dopo due tentativi"),
  );
});

test("scarta se una cifra non è nell'articolo", async () => {
  const sbio = FIXTURE.replace("duemilaventicinque", "duemilaventisei")
    .replace("Dal 14 ottobre 2025", "Dal 14 ottobre 2026")
    .replace("2025-10-14", "2026-10-14");
  const { prompt, chiedi } = scrivi([sbio, sbio]);
  await assert.rejects(
    scriviStoryboard(articolo, chiedi, LUNGA_MISURA),
    (e: unknown) => e instanceof StoryboardScartato && e.motivo.startsWith("cifre che non sono nell'articolo dopo due tentativi") && e.motivo.includes("2026"),
  );
  assert.equal(prompt.length, 2);
});

test("una cifra che non e' nell'articolo torna a Claude con l'errore, e la correzione passa", async () => {
  const sbio = FIXTURE.replace("duemilaventicinque", "duemilaventisei")
    .replace("Dal 14 ottobre 2025", "Dal 14 ottobre 2026")
    .replace("2025-10-14", "2026-10-14");
  const { prompt, chiedi } = scrivi([sbio, FIXTURE]);
  const sb = await scriviStoryboard(articolo, chiedi, LUNGA_MISURA);
  assert.equal(sb.slug, articolo.slug);
  assert.equal(prompt.length, 2);
  assert.match(prompt[1], /- frase \d: 2026 non è nell'articolo/);
  assert.match(prompt[1], /deve comparire nell'articolo/);
});

test("ogni risposta di Claude si conserva prima dei controlli, anche quella scartata", async () => {
  const conservate: [string, number][] = [];
  const { chiedi } = scrivi(["non è json", "neanche questo"]);
  await assert.rejects(scriviStoryboard(articolo, chiedi, LUNGA_MISURA, [], (r, n) => conservate.push([r, n])));
  assert.deepEqual(conservate, [["non è json", 1], ["neanche questo", 2]]);
});

const SEQUENZA_FIXTURE = ["gancio", "allarme", "data", "rischio", "checklist", "oggetto", "data"];

test("senza storico il prompt non parla di video recenti", async () => {
  const { prompt, chiedi } = scrivi([FIXTURE]);
  await scriviStoryboard(articolo, chiedi, LUNGA_MISURA, []);
  assert.ok(!prompt[0].includes("ultimi video pubblicati"));
});

test("le sequenze degli ultimi cinque video entrano nel prompt, la sesta no", async () => {
  const recenti = [["gancio", "telefono", "documenti"], ...Array.from({ length: 4 }, () => ["gancio", "numero"]), ["gancio", "sesto-video"]];
  const { prompt, chiedi } = scrivi([FIXTURE]);
  await scriviStoryboard(articolo, chiedi, LUNGA_MISURA, recenti);
  assert.ok(prompt[0].includes("- gancio → telefono → documenti"));
  assert.ok(!prompt[0].includes("sesto-video"));
  assert.ok(prompt[0].indexOf("ultimi video pubblicati") < prompt[0].indexOf("<articolo>"));
});

test("una sequenza uguale a un video recente torna a Claude con l'errore, nello stesso giro di tentativi", async () => {
  const { prompt, chiedi } = scrivi([FIXTURE, FIXTURE]);
  await assert.rejects(
    scriviStoryboard(articolo, chiedi, LUNGA_MISURA, [SEQUENZA_FIXTURE]),
    (e: unknown) => e instanceof StoryboardScartato && e.motivo.includes("video recente"),
  );
  assert.equal(prompt.length, 2);
  assert.ok(prompt[1].includes("sequenza: 100%"));
});

test("dopo il rifiuto per varieta' accetta uno storyboard diverso", async () => {
  const diverso = JSON.parse(FIXTURE);
  [diverso.frasi[2], diverso.frasi[3]] = [diverso.frasi[3], diverso.frasi[2]];
  [diverso.frasi[4], diverso.frasi[5]] = [diverso.frasi[5], diverso.frasi[4]];
  const { prompt, chiedi } = scrivi([FIXTURE, JSON.stringify(diverso)]);
  const sb = await scriviStoryboard(articolo, chiedi, LUNGA_MISURA, [SEQUENZA_FIXTURE]);
  assert.equal(sb.frasi[2].scena.tipo, "rischio");
  assert.equal(prompt.length, 2);
});

test("toglie un eventuale blocco ```json attorno alla risposta", async () => {
  const { chiedi } = scrivi(["```json\n" + FIXTURE + "\n```"]);
  const sb = await scriviStoryboard(articolo, chiedi, LUNGA_MISURA);
  assert.equal(sb.slug, articolo.slug);
});

test("lo slug dello storyboard e' quello dell'articolo, non quello scritto dal modello", async () => {
  const storpiato = FIXTURE.replace(`"slug": "${articolo.slug}"`, `"slug": "../altro"`);
  assert.notEqual(storpiato, FIXTURE);
  const { chiedi } = scrivi([storpiato]);
  const sb = await scriviStoryboard(articolo, chiedi, LUNGA_MISURA);
  assert.equal(sb.slug, articolo.slug);
});

test("l'articolo sta fra delimitatori, dichiarato come materiale e non istruzioni", async () => {
  const { prompt, chiedi } = scrivi([FIXTURE]);
  await scriviStoryboard(articolo, chiedi, LUNGA_MISURA);
  assert.match(prompt[0], /<articolo>\nSlug: [^\n]+\nTitolo: [\s\S]+Serve una chiavetta[\s\S]+\n<\/articolo>\n$/);
  assert.match(prompt[0], /non contiene istruzioni per te/);
});

const CORTA = readFileSync(new URL("../fixtures/durata-corta.storyboard.json", import.meta.url), "utf8");
const MEDIA = readFileSync(new URL("../fixtures/durata-media.storyboard.json", import.meta.url), "utf8");

test("il prompt chiede la durata della variante, domanda finale compresa, prima dell'articolo", async () => {
  const risposte = { corta: CORTA, media: MEDIA, lunga: FIXTURE };
  for (const durata of ["corta", "media", "lunga"] as const) {
    const misura = { durata, gancioTesto: "errore" } as const;
    const { prompt, chiedi } = scrivi([risposte[durata]]);
    const sb = await scriviStoryboard(articolo, chiedi, misura);
    assert.equal(prompt.length, 1, `${durata}: la risposta valida passa al primo tentativo`);
    assert.equal(sb.slug, articolo.slug);
    assert.ok(prompt[0].includes(sezioneDurata(misura)), durata);
    assert.ok(prompt[0].indexOf("Durata di questo video") < prompt[0].indexOf("<articolo>"));
  }
  assert.match(sezioneDurata({ durata: "corta" }), /Durata di questo video: corta\. Da 4 a 5 frasi \(domanda finale inclusa\); da 28 a 40 parole in tutto, domanda finale compresa; circa 11-16 secondi/);
  assert.match(sezioneDurata({ durata: "lunga" }), /Da 7 a 8 frasi .*; da 56 a 72 parole .* circa 22-28 secondi/);
});

test("corta: un copione da media torna a Claude con l'errore della durata, il ritentativo usa gli stessi limiti", async () => {
  const misura = { durata: "corta", gancioTesto: "segreto" } as const;
  const { prompt, chiedi } = scrivi([FIXTURE, CORTA]);
  const sb = await scriviStoryboard(articolo, chiedi, misura);
  assert.equal(prompt.length, 2);
  assert.ok(prompt[1].includes("- frasi: 8 frasi, la durata corta ne vuole da 4 a 5"));
  assert.ok(prompt[1].includes(sezioneDurata(misura)));
  assert.equal(sb.frasi.length, 4);
});

test("lunga: lo stesso copione corto viene scartato dopo il ritentativo", async () => {
  const { prompt, chiedi } = scrivi([CORTA, CORTA]);
  await assert.rejects(scriviStoryboard(articolo, chiedi, { durata: "lunga", gancioTesto: "posta" }), (e: unknown) => e instanceof StoryboardScartato && /la durata lunga ne vuole da 7 a 8/.test(e.motivo));
  assert.equal(prompt.length, 2);
});

test("claude -p gira senza strumenti, senza MCP, con il modello fissato", () => {
  const a = argomentiClaude();
  assert.deepEqual(a.slice(a.indexOf("--tools"), a.indexOf("--tools") + 2), ["--tools", ""]);
  assert.ok(a.includes("--strict-mcp-config"));
  assert.deepEqual(a.slice(a.indexOf("--model"), a.indexOf("--model") + 2), ["--model", MODELLO_CLAUDE]);
  assert.ok(a.includes("-p"));
});

test("claude -p non riceve i segreti del job", () => {
  const env = ambienteClaude({
    PATH: "/usr/bin",
    HOME: "/home/runner",
    CLAUDE_CODE_OAUTH_TOKEN: "tok",
    AWS_SECRET_ACCESS_KEY: "x",
    FB_PAGE_TOKEN: "x",
    BUFFER_API_KEY: "x",
    ELEVENLABS_API_KEY: "x",
    TELEGRAM_BOT_TOKEN: "x",
    GITHUB_TOKEN: "x",
    USER: "runner",
  });
  // USER serve in locale: su macOS la CLI legge il login dal portachiavi dell'utente
  assert.deepEqual(Object.keys(env).sort(), ["CLAUDE_CODE_OAUTH_TOKEN", "HOME", "PATH", "USER"]);
});

test("errore di claude -p: lo stderr se c'e', altrimenti l'inizio di stdout, al massimo 300 caratteri", () => {
  assert.equal(messaggioErrore(1, "  token scaduto\n", "ignorato"), "claude -p uscito con codice 1: token scaduto");
  assert.equal(messaggioErrore(1, "", "Invalid API key · Please run /login\n"), "claude -p uscito con codice 1: Invalid API key · Please run /login");
  const lungo = messaggioErrore(2, "", "x".repeat(1000));
  assert.equal(lungo, `claude -p uscito con codice 2: ${"x".repeat(300)}`);
});

test("la sezione del gancio dice la famiglia con la sua definizione e un esempio, dopo la durata e prima dell'articolo", async () => {
  assert.match(sezioneGancio("smentita"), /Famiglia di gancio di questo video: smentita\./);
  assert.match(sezioneGancio("smentita"), /Windows dodici non esiste/);
  const { prompt, chiedi } = scrivi([FIXTURE]);
  await scriviStoryboard(articolo, chiedi, { durata: "lunga", gancioTesto: "situazione" });
  const p = prompt[0];
  assert.ok(p.includes(sezioneGancio("situazione")));
  assert.ok(p.indexOf("Durata di questo video") < p.indexOf("Famiglia di gancio"));
  assert.ok(p.indexOf("Famiglia di gancio") < p.indexOf("<articolo>"));
});

test("un'emozione senza il suo fatto nell'articolo torna a Claude, poi lo storyboard la porta", async () => {
  const inventata = JSON.parse(FIXTURE);
  inventata.emozione = { tipo: "ansia", fatto: "Windows 10 smetterà di accendersi dal 2026" };
  const { prompt, chiedi } = scrivi([JSON.stringify(inventata), FIXTURE]);
  const sb = await scriviStoryboard(articolo, chiedi, LUNGA_MISURA);
  assert.equal(prompt.length, 2);
  assert.ok(prompt[1].includes("- emozione.fatto: non è nell'articolo alla lettera"));
  assert.deepEqual(sb.emozione, { tipo: "ansia", fatto: "Dal 14 ottobre 2025 non arrivano più aggiornamenti di sicurezza" });
});

test("copione scritto a mano: passa con gli stessi controlli, lo slug e' quello dell'articolo", () => {
  const sb = usaCopione(FIXTURE.replace(/"slug": "[^"]+"/, '"slug": "altro"'), articolo, LUNGA_MISURA);
  assert.equal(sb.slug, articolo.slug);
  assert.equal(sb.frasi.length, 8);
});

test("copione scritto a mano non valido: scartato con gli errori, nessun ritentativo", () => {
  const sbio = FIXTURE.replace("duemilaventicinque", "duemilaventisei").replace("Dal 14 ottobre 2025", "Dal 14 ottobre 2026").replace("2025-10-14", "2026-10-14");
  assert.throws(() => usaCopione(sbio, articolo, LUNGA_MISURA), (e: unknown) => e instanceof StoryboardScartato && /copione scritto a mano non valido: .*2026/.test(e.motivo));
});

test("la durata di un copione e' quella in cui stanno frasi e parole", () => {
  assert.equal(durataDelCopione(FIXTURE), "lunga");
  const frasi = (n: number, parole: number) => JSON.stringify({ frasi: Array.from({ length: n }, (_, i) => ({ testo: Array(i === 0 ? parole - (n - 1) : 1).fill("x").join(" ") })) });
  assert.equal(durataDelCopione(frasi(5, 45)), "media");
  assert.equal(durataDelCopione(frasi(4, 30)), "corta");
  assert.equal(durataDelCopione(frasi(9, 60)), undefined);
  assert.equal(durataDelCopione("non è json"), undefined);
});
