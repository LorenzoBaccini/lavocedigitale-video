import { useContext, useRef } from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

import { paginaMese } from "../../editoriale/carta/calendario";
import type { NomeCartello } from "../../editoriale/variante";
import type { Scena } from "../../storyboard/tipi";
import { ARCHIVO, ARCHIVO_BLACK } from "../../theme";
import { corpoPerLarghezza, GLIFO_NERO, GLIFO_TONDO, LarghezzaTesto, ScalaTesto, useCorpo } from "./corpoTesto";
import { INCHIOSTRO } from "./stile";
import { useFondo } from "./useFondo";

const CARTA = "#fbf6e8";
const GIALLO = "#f3c03f";
const ROSSO = "#e8553e";
// l'ombra del riquadro a retino, come le ombre dei personaggi
const RETINO = `radial-gradient(${INCHIOSTRO} 1.7px, transparent 2px) 0 0 / 9px 9px`;

// il corpo di ogni testo e' calcolato perche' la parola piu' lunga stia nella riga (`useCorpo`): mai a capo dentro una parola
const Etichetta: React.FC<{ testo: string }> = ({ testo }) => (
  <div style={{ fontFamily: ARCHIVO, fontWeight: 800, fontSize: useCorpo(testo, 40, 0.8), letterSpacing: 2, textTransform: "uppercase", color: INCHIOSTRO, opacity: 0.75 }}>{testo}</div>
);
const Grande: React.FC<{ testo: string; colore?: string; barrato?: boolean; stretto?: boolean }> = ({ testo, colore = INCHIOSTRO, barrato, stretto }) => (
  <div style={{ fontFamily: ARCHIVO_BLACK, fontSize: useCorpo(testo, stretto ? (testo.length > 8 ? 50 : 70) : testo.length > 16 ? 76 : 112), lineHeight: 1.02, overflowWrap: "normal", wordBreak: "normal", hyphens: "none", color: colore, textTransform: "uppercase", textDecoration: barrato ? `line-through ${ROSSO} 8px` : undefined }}>{testo}</div>
);
// il segno (✓, numero, freccia) e lo spazio che lo separa dal testo
const SEGNO = 58;
const Riga: React.FC<{ segno: string; testo: string; nota?: string; tolta?: boolean }> = ({ segno, testo, nota, tolta }) => {
  const corpo = useCorpo(testo, 54, GLIFO_TONDO, SEGNO);
  const corpoNota = useCorpo(nota ?? "", 42, GLIFO_TONDO, SEGNO);
  return (
    <div style={{ display: "flex", gap: 18, alignItems: "baseline", fontFamily: ARCHIVO, fontWeight: 800, fontSize: corpo, lineHeight: 1.15, color: INCHIOSTRO, textDecoration: tolta ? `line-through ${ROSSO} 6px` : undefined }}>
      <span style={{ fontFamily: ARCHIVO_BLACK, color: tolta ? ROSSO : INCHIOSTRO, minWidth: 40 }}>{segno}</span>
      <span style={{ minWidth: 0 }}>
        {testo}
        {nota && <span style={{ fontWeight: 500, fontSize: corpoNota, opacity: 0.75 }}> · {nota}</span>}
      </span>
    </div>
  );
};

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
      <div style={{ fontFamily: ARCHIVO_BLACK, fontSize: useCorpo(mittente ?? "SMS", 50, GLIFO_NERO, 60), color: INCHIOSTRO }}>{mittente ?? "SMS"}</div>
    </div>
    <div style={{ fontFamily: ARCHIVO, fontWeight: 700, fontSize: useCorpo(testo, 56, GLIFO_TONDO), lineHeight: 1.2, color: INCHIOSTRO }}>{testo}</div>
  </div>
);

const Citata: React.FC<{ testo: string }> = ({ testo }) => (
  <div style={{ fontFamily: ARCHIVO_BLACK, fontSize: useCorpo(testo, 62, GLIFO_TONDO), lineHeight: 1.15, color: INCHIOSTRO }}>{testo}</div>
);

/** Cosa scrive il cartello per ogni tipo di scena: gli stessi campi che le scene grafiche mettevano a schermo. */
function Contenuto({ scena }: { scena: Scena }) {
  const larghezza = useContext(LarghezzaTesto);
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
                <LarghezzaTesto.Provider value={(larghezza - 30) / 2}>
                  <Etichetta testo={c.titolo} />
                  <Grande testo={c.valore} colore={i ? ROSSO : INCHIOSTRO} stretto />
                </LarghezzaTesto.Provider>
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
          <Citata testo={`«${scena.testo}»`} />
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

// riquadro, bordo (7 + 7) e imbottitura (44 + 44) tolgono larghezza al testo
const LARGHEZZA_BORDI = 14 + 88;

export const Cartello: React.FC<{ scena: Scena; da: number; top: number; stile?: NomeCartello; scala?: number; onFondo?: (y: number) => void }> = ({ scena, da, top, stile = "carta", scala = 1, onFondo }) => {
  const modo = MODI[stile];
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  // il gancio e' pieno gia' al fotogramma 0 (l'anteprima del Reel); gli altri cartelli entrano con un rimbalzo
  const entra = scena.tipo === "gancio" ? 1 : spring({ frame: f - da - 4, fps, config: { damping: 12, stiffness: 160 } });
  const giro = interpolate(entra, [0, 1], [modo.giro * 4, modo.giro]);
  const riquadro = useRef<HTMLDivElement>(null);
  // dove arriva in basso il cartello (con l'ombra): la regia ci tiene sotto la testa di chi e' inquadrato
  useFondo(riquadro, top + 16, onFondo);
  const messaggio = (scena.tipo === "allarme" && scena.notifica) || ((scena.tipo === "reperto" || scena.tipo === "gancio") && scena.messaggio);
  return (
    <div style={{ position: "absolute", top, left: 90, right: 90, display: "flex", justifyContent: messaggio ? "center" : modo.allinea, transform: `rotate(${giro}deg) scale(${0.6 + 0.4 * entra})`, opacity: Math.min(1, entra * 2) }}>
      <div ref={riquadro} data-impaginazione="cartello" style={{ position: "relative", minWidth: modo.allinea === "center" ? 700 : 600, maxWidth: modo.allinea === "center" ? 880 : 800 }}>
        <div style={{ position: "absolute", inset: 0, transform: "translate(16px, 16px)", background: RETINO, borderRadius: messaggio ? 34 : modo.raggio }} />
        <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 10, padding: "34px 44px 38px", background: messaggio ? "#ffffff" : modo.fondo, border: `7px solid ${INCHIOSTRO}`, borderRadius: messaggio ? 34 : modo.raggio }}>
          {!messaggio && modo.nastro && <div style={{ position: "absolute", top: -22, [modo.nastro.lato]: 30, width: 130, height: 30, background: modo.nastro.colore, border: `5px solid ${INCHIOSTRO}`, transform: `rotate(${modo.nastro.lato === "left" ? -4 : 4}deg)` }} />}
          {!messaggio && modo.puntina && <div style={{ position: "absolute", top: -20, left: "50%", marginLeft: -20, width: 40, height: 40, borderRadius: 20, background: ROSSO, border: `5px solid ${INCHIOSTRO}` }} />}
          <ScalaTesto.Provider value={scala}>
            <LarghezzaTesto.Provider value={(modo.allinea === "center" ? 880 : 800) - LARGHEZZA_BORDI}>
              <Contenuto scena={scena} />
            </LarghezzaTesto.Provider>
          </ScalaTesto.Provider>
        </div>
      </div>
    </div>
  );
};

/** Il fumetto con la domanda finale, che esce dalla bocca di chi spiega: e' l'unico testo a schermo nella chiusura. */
export const Nuvoletta: React.FC<{ testo: string; da: number; top: number; scala?: number; onFondo?: (y: number) => void }> = ({ testo, da, top, scala = 1, onFondo }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entra = spring({ frame: f - da - 2, fps, config: { damping: 11, stiffness: 170 } });
  const nuvola = useRef<HTMLDivElement>(null);
  // la coda sporge di 72 px sotto il fumetto
  useFondo(nuvola, top + 72, onFondo);
  const corpo = corpoPerLarghezza(testo, 900 - LARGHEZZA_BORDI, Math.round(62 * scala), GLIFO_NERO, Math.round(26 * scala));
  return (
    <div style={{ position: "absolute", top, left: 90, right: 90, display: "flex", justifyContent: "center", transform: `scale(${0.5 + 0.5 * entra})`, transformOrigin: "50% 100%", opacity: Math.min(1, entra * 2) }}>
      <div ref={nuvola} data-impaginazione="nuvoletta" style={{ position: "relative", padding: "34px 44px", background: "#ffffff", border: `7px solid ${INCHIOSTRO}`, borderRadius: 60, fontFamily: ARCHIVO_BLACK, fontSize: corpo, overflowWrap: "normal", hyphens: "none", lineHeight: 1.08, color: INCHIOSTRO, textAlign: "center", textTransform: "uppercase" }}>
        {testo}
        <svg width={90} height={80} viewBox="0 0 90 80" style={{ position: "absolute", bottom: -72, left: "50%", marginLeft: -20 }}>
          <path d="M 4 0 L 40 74 L 70 0" fill="#ffffff" stroke={INCHIOSTRO} strokeWidth={7} strokeLinejoin="round" />
          <rect x={0} y={-10} width={90} height={14} fill="#ffffff" />
        </svg>
      </div>
    </div>
  );
};
