import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

import { paginaMese } from "../../editoriale/carta/calendario";
import type { NomeCartello } from "../../editoriale/variante";
import type { Scena } from "../../storyboard/tipi";
import { ARCHIVO, ARCHIVO_BLACK } from "../../theme";
import { INCHIOSTRO } from "./stile";

const CARTA = "#fbf6e8";
const GIALLO = "#f3c03f";
const ROSSO = "#e8553e";
// l'ombra del riquadro a retino, come le ombre dei personaggi
const RETINO = `radial-gradient(${INCHIOSTRO} 1.7px, transparent 2px) 0 0 / 9px 9px`;

const Etichetta: React.FC<{ testo: string }> = ({ testo }) => (
  <div style={{ fontFamily: ARCHIVO, fontWeight: 800, fontSize: 40, letterSpacing: 2, textTransform: "uppercase", color: INCHIOSTRO, opacity: 0.75 }}>{testo}</div>
);
const Grande: React.FC<{ testo: string; colore?: string; barrato?: boolean; stretto?: boolean }> = ({ testo, colore = INCHIOSTRO, barrato, stretto }) => (
  <div style={{ fontFamily: ARCHIVO_BLACK, fontSize: stretto ? (testo.length > 8 ? 50 : 70) : testo.length > 16 ? 76 : 112, lineHeight: 1.02, overflowWrap: "anywhere", color: colore, textTransform: "uppercase", textDecoration: barrato ? `line-through ${ROSSO} 8px` : undefined }}>{testo}</div>
);
const Riga: React.FC<{ segno: string; testo: string; nota?: string; tolta?: boolean }> = ({ segno, testo, nota, tolta }) => (
  <div style={{ display: "flex", gap: 18, alignItems: "baseline", fontFamily: ARCHIVO, fontWeight: 800, fontSize: 54, lineHeight: 1.15, color: INCHIOSTRO, textDecoration: tolta ? `line-through ${ROSSO} 6px` : undefined }}>
    <span style={{ fontFamily: ARCHIVO_BLACK, color: tolta ? ROSSO : INCHIOSTRO, minWidth: 40 }}>{segno}</span>
    <span>
      {testo}
      {nota && <span style={{ fontWeight: 500, fontSize: 42, opacity: 0.75 }}> · {nota}</span>}
    </span>
  </div>
);

/** La data AAAA-MM-GG come si scrive: «1 dicembre 2026». */
const dataScritta = (data: string) => {
  const p = paginaMese(data);
  return `${p.giorno} ${p.mese} ${p.anno}`;
};

/** Il messaggio sullo schermo del telefono: chi scrive e cosa, come la notifica di un SMS. */
const Messaggio: React.FC<{ mittente?: string; testo: string }> = ({ mittente, testo }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
      <div style={{ width: 46, height: 46, borderRadius: 23, background: ROSSO, border: `5px solid ${INCHIOSTRO}` }} />
      <div style={{ fontFamily: ARCHIVO_BLACK, fontSize: 50, color: INCHIOSTRO }}>{mittente ?? "SMS"}</div>
    </div>
    <div style={{ fontFamily: ARCHIVO, fontWeight: 700, fontSize: 56, lineHeight: 1.2, color: INCHIOSTRO }}>{testo}</div>
  </div>
);

/** Cosa scrive il cartello per ogni tipo di scena: gli stessi campi che le scene grafiche mettevano a schermo. */
function Contenuto({ scena }: { scena: Scena }) {
  switch (scena.tipo) {
    case "numero":
      return (
        <>
          <Etichetta testo={scena.etichetta} />
          <Grande testo={`${scena.numero}${scena.unita ? ` ${scena.unita}` : ""}`} colore={ROSSO} />
          {scena.nota && <Etichetta testo={scena.nota} />}
        </>
      );
    case "data":
      return (
        <>
          <Etichetta testo={scena.etichetta} />
          {scena.barrato && <Grande testo={scena.barrato} barrato />}
          <Grande testo={dataScritta(scena.data)} colore={ROSSO} />
        </>
      );
    case "confronto":
      return (
        <>
          <Etichetta testo={scena.etichetta} />
          <div style={{ display: "flex", gap: 30 }}>
            {[scena.a, scena.b].map((c, i) => (
              <div key={i} style={{ flex: 1, minWidth: 0 }}>
                <Etichetta testo={c.titolo} />
                <Grande testo={c.valore} colore={i ? ROSSO : INCHIOSTRO} stretto />
              </div>
            ))}
          </div>
        </>
      );
    case "checklist":
      return (
        <>
          <Etichetta testo={scena.etichetta} />
          {scena.voci.slice(0, 3).map((v, i) => <Riga key={i} segno="✓" testo={v.grande} nota={v.piccolo} />)}
        </>
      );
    case "passi":
      return (
        <>
          <Etichetta testo={scena.etichetta} />
          {scena.passi.slice(0, 4).map((p, i) => <Riga key={i} segno={`${i + 1}`} testo={p.testo} />)}
        </>
      );
    case "flusso":
      return (
        <>
          <Etichetta testo={scena.etichetta} />
          {scena.nodi.slice(0, 4).map((n, i) => <Riga key={i} segno={i ? "↓" : "•"} testo={n.testo} />)}
        </>
      );
    case "telefono":
      return (
        <>
          <Etichetta testo={scena.etichetta} />
          <Grande testo={scena.titolo} />
          {scena.opzioni.slice(0, 3).map((o, i) => <Riga key={i} segno={o === scena.esclusa ? "✗" : "•"} testo={o} tolta={o === scena.esclusa} />)}
        </>
      );
    case "documenti":
      return (
        <>
          <Etichetta testo={scena.etichetta} />
          <Grande testo={scena.titolo} />
          {scena.pezzi.slice(0, 3).map((p, i) => <Riga key={i} segno="•" testo={p.nota} />)}
        </>
      );
    case "citazione":
      return (
        <>
          <div style={{ fontFamily: ARCHIVO_BLACK, fontSize: 62, lineHeight: 1.15, color: INCHIOSTRO }}>«{scena.testo}»</div>
          <Etichetta testo={`— ${scena.fonte}`} />
        </>
      );
    case "mappa":
      return (
        <>
          <Etichetta testo={scena.etichetta} />
          <Grande testo={scena.titolo} />
          <Etichetta testo={scena.luoghi.join(" → ")} />
        </>
      );
    case "allarme":
      return scena.notifica ? <Messaggio mittente={scena.mittente} testo={scena.notifica} /> : (
        <>
          <Etichetta testo={scena.sopra} />
          <Grande testo={scena.titolo} colore={ROSSO} />
        </>
      );
    case "gancio":
      // il gancio scritto: c'e' gia' al fotogramma 0, che e' l'anteprima del Reel
      return scena.messaggio ? <Messaggio mittente={scena.mittente} testo={scena.messaggio} /> : (
        <>
          <Grande testo={scena.titolo} />
          <Grande testo={scena.evidenza} colore={ROSSO} />
          {scena.sottotitolo && <Etichetta testo={scena.sottotitolo} />}
        </>
      );
    case "reperto":
      return scena.messaggio ? <Messaggio mittente={scena.mittente} testo={scena.messaggio} /> : (
        <>
          <Etichetta testo={scena.etichetta} />
          <Grande testo={scena.titolo} colore={ROSSO} />
        </>
      );
    case "rischio":
      return (
        <>
          <Etichetta testo={scena.sopra} />
          <Grande testo={scena.titolo} colore={ROSSO} />
        </>
      );
    case "simbolo":
      return (
        <>
          <Etichetta testo={scena.etichetta} />
          <Grande testo={scena.titolo} barrato={scena.barrato} />
        </>
      );
    case "oggetto":
      return (
        <>
          <Etichetta testo={scena.etichetta} />
          <Grande testo={scena.titolo} />
          {scena.evidenza && <Etichetta testo={scena.evidenza} />}
        </>
      );
    default:
      return null;
  }
}

/**
 * Il cartello del fumetto: il riquadro di carta col bordo a inchiostro e l'ombra a retino, dove sta il dato della frase
 * (il numero, la data, i passi, l'SMS). Entra con un piccolo rimbalzo all'inizio della frase. `da` e' il frame in cui
 * comincia la frase.
 */
// i tre modi del cartello, uno per video: carta al centro col nastro giallo, post-it a sinistra con la puntina,
// scheda azzurra a destra col nastro rosso
const MODI: Record<NomeCartello, { allinea: "center" | "flex-start" | "flex-end"; fondo: string; nastro?: { colore: string; lato: "left" | "right" }; puntina: boolean; giro: number; raggio: number }> = {
  carta: { allinea: "center", fondo: CARTA, nastro: { colore: GIALLO, lato: "left" }, puntina: false, giro: -1.5, raggio: 10 },
  postit: { allinea: "flex-start", fondo: "#fde68a", puntina: true, giro: 2, raggio: 2 },
  scheda: { allinea: "flex-end", fondo: "#dcefff", nastro: { colore: ROSSO, lato: "right" }, puntina: false, giro: -2.5, raggio: 18 },
};

export const Cartello: React.FC<{ scena: Scena; da: number; top: number; stile?: NomeCartello }> = ({ scena, da, top, stile = "carta" }) => {
  const modo = MODI[stile];
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  // il gancio e' pieno gia' al fotogramma 0 (l'anteprima del Reel); gli altri cartelli entrano con un rimbalzo
  const entra = scena.tipo === "gancio" ? 1 : spring({ frame: f - da - 4, fps, config: { damping: 12, stiffness: 160 } });
  const giro = interpolate(entra, [0, 1], [modo.giro * 4, modo.giro]);
  const messaggio = (scena.tipo === "allarme" && scena.notifica) || ((scena.tipo === "reperto" || scena.tipo === "gancio") && scena.messaggio);
  return (
    <div style={{ position: "absolute", top, left: 90, right: 90, display: "flex", justifyContent: messaggio ? "center" : modo.allinea, transform: `rotate(${giro}deg) scale(${0.6 + 0.4 * entra})`, opacity: Math.min(1, entra * 2) }}>
      <div data-impaginazione="cartello" style={{ position: "relative", minWidth: modo.allinea === "center" ? 700 : 600, maxWidth: modo.allinea === "center" ? 880 : 800 }}>
        <div style={{ position: "absolute", inset: 0, transform: "translate(16px, 16px)", background: RETINO, borderRadius: messaggio ? 34 : modo.raggio }} />
        <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 10, padding: "34px 44px 38px", background: messaggio ? "#ffffff" : modo.fondo, border: `7px solid ${INCHIOSTRO}`, borderRadius: messaggio ? 34 : modo.raggio }}>
          {!messaggio && modo.nastro && <div style={{ position: "absolute", top: -22, [modo.nastro.lato]: 30, width: 130, height: 30, background: modo.nastro.colore, border: `5px solid ${INCHIOSTRO}`, transform: `rotate(${modo.nastro.lato === "left" ? -4 : 4}deg)` }} />}
          {!messaggio && modo.puntina && <div style={{ position: "absolute", top: -20, left: "50%", marginLeft: -20, width: 40, height: 40, borderRadius: 20, background: ROSSO, border: `5px solid ${INCHIOSTRO}` }} />}
          <Contenuto scena={scena} />
        </div>
      </div>
    </div>
  );
};

/** Il fumetto con la domanda finale, che esce dalla bocca di chi spiega: e' l'unico testo a schermo nella chiusura. */
export const Nuvoletta: React.FC<{ testo: string; da: number; top: number }> = ({ testo, da, top }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entra = spring({ frame: f - da - 2, fps, config: { damping: 11, stiffness: 170 } });
  return (
    <div style={{ position: "absolute", top, left: 90, right: 90, display: "flex", justifyContent: "center", transform: `scale(${0.5 + 0.5 * entra})`, transformOrigin: "50% 100%", opacity: Math.min(1, entra * 2) }}>
      <div data-impaginazione="nuvoletta" style={{ position: "relative", padding: "34px 44px", background: "#ffffff", border: `7px solid ${INCHIOSTRO}`, borderRadius: 60, fontFamily: ARCHIVO_BLACK, fontSize: 62, lineHeight: 1.08, color: INCHIOSTRO, textAlign: "center", textTransform: "uppercase" }}>
        {testo}
        <svg width={90} height={80} viewBox="0 0 90 80" style={{ position: "absolute", bottom: -72, left: "50%", marginLeft: -20 }}>
          <path d="M 4 0 L 40 74 L 70 0" fill="#ffffff" stroke={INCHIOSTRO} strokeWidth={7} strokeLinejoin="round" />
          <rect x={0} y={-10} width={90} height={14} fill="#ffffff" />
        </svg>
      </div>
    </div>
  );
};
