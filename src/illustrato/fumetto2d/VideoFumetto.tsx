import { useState } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";

import { VESTITI } from "../../editoriale/variante";
import { useVariante } from "../../editoriale/VarianteVideo";
import { ALTEZZA } from "../../impaginazione";
import type { Linea } from "../../linea";
import type { Storyboard } from "../../storyboard/tipi";
import type { Timing } from "../../timing";
import type { Tappa } from "../modelli/movimento";
import type { Detta } from "./boccaVoce";
import { Bar } from "./Bar";
import { Cartello, Nuvoletta } from "./Cartello";
import { vestitoDi } from "./cast";
import { Cucina } from "./Cucina";
import { Pupazzo } from "./Pupazzo";
import type { Ambiente, Inquadratura } from "./regia";
import { regiaDi } from "./regia";
import { Stanza } from "./Stanza";
import { Retini } from "./stile";
import { Sportello } from "./Sportello";
import { Strada } from "./Strada";
import { Ufficio } from "./Ufficio";
import type { Vista } from "./Viso";

/**
 * Dove stanno i due nel set: x di chi spiega (in piedi) e di chi ascolta, se chi ascolta e' seduto. Chi spiega guarda
 * verso chi ascolta: a sinistra di lui sta dritto, a destra si specchia.
 */
const POSTI: Record<Ambiente, { spiega: number; ascolta: number; seduto: boolean; tavolo: boolean; dy: number }> = {
  cucina: { spiega: 200, ascolta: 770, seduto: true, tavolo: true, dy: 0 },
  ufficio: { spiega: 200, ascolta: 770, seduto: true, tavolo: true, dy: 0 },
  soggiorno: { spiega: 300, ascolta: -480, seduto: true, tavolo: false, dy: -20 },
  strada: { spiega: 330, ascolta: -330, seduto: false, tavolo: false, dy: 140 },
  sportello: { spiega: -250, ascolta: 330, seduto: false, tavolo: false, dy: 120 },
  bar: { spiega: -350, ascolta: 250, seduto: false, tavolo: false, dy: 120 },
};
const SET: Record<Ambiente, React.FC> = { cucina: Cucina, soggiorno: Stanza, strada: Strada, sportello: Sportello, bar: Bar, ufficio: Ufficio };

// dove sono gli occhi di chi sta in piedi e di chi e' seduto (il pupazzo seduto scende di 366)
const OCCHI_IN_PIEDI = -1310;
const OCCHI_SEDUTO = -944;

// sotto il logo e il nastro: da qui scende il cartello, e sotto il cartello comincia la testa inquadrata
const CARTELLO_TOP = 410;
const TESTA_SOTTO_CARTELLO = 850;
// l'aria fra il fondo del cartello e la cima della testa di chi e' inquadrato: il volto non si copre mai
const ARIA_SOPRA_TESTA = 40;

/**
 * Il centro (x, y del mondo) e lo zoom di ogni inquadratura; la camera si avvicina piano per tutta la frase. Con il
 * cartello la testa di chi e' inquadrato scende sotto il cartello, invece di stare a meta' quadro.
 */
function camera(q: Inquadratura, p: (typeof POSTI)[Ambiente], cartello: boolean, fondoCartello: number): { x: number; y: number; zoom: number } {
  const cimaAscolta = (p.seduto ? OCCHI_SEDUTO : OCCHI_IN_PIEDI) - 170 + p.dy;
  const cimaSpiega = OCCHI_IN_PIEDI - 170 + p.dy;
  // la testa scende sotto il cartello vero (misurato), anche quando e' piu' alto del solito
  const testaSotto = Math.max(TESTA_SOTTO_CARTELLO, fondoCartello + ARIA_SOPRA_TESTA);
  const sotto = (cima: number, zoom: number) => cima + (ALTEZZA / 2 - testaSotto) / zoom;
  if (q === "spiega") return { x: p.spiega, y: cartello ? sotto(cimaSpiega, 1.5) : OCCHI_IN_PIEDI + 130 + p.dy, zoom: 1.5 };
  if (q === "ascolta") return { x: p.ascolta + (p.seduto ? 60 : 0), y: cartello ? sotto(cimaAscolta, 1.45) : cimaAscolta + 320, zoom: 1.45 };
  // la domanda finale: la nuvoletta sta sotto il logo, la testa di chi la fa sotto la nuvoletta
  if (q === "fronte") return { x: p.spiega, y: sotto(cimaSpiega, 1.2) - 60 / 1.2, zoom: 1.2 };
  // nel largo il cartello del gancio e' alto: i due scendono ancora, tagliati alle ginocchia
  return { x: (p.spiega + p.ascolta) / 2, y: cartello ? sotto(cimaSpiega, 0.74) - 220 / 0.74 : -880 + p.dy, zoom: 0.74 };
}

/** Le tappe di un pupazzo (vista, posa, espressione) dalle recite, una per frase al suo inizio. */
function tappe<T>(inizi: number[], valori: T[]): Tappa<T>[] {
  return valori.map((v, i) => ({ da: inizi[i], v }));
}

/**
 * Il video nel fumetto 2D: il set della regia, chi spiega con la voce vera (labiale sul volume della clip) e chi
 * ascolta, l'inquadratura di ogni frase, il cartello col dato e nella domanda finale la nuvoletta. Voce, sottotitoli,
 * logo e nastro restano di `Notizia`.
 */
export const VideoFumetto: React.FC<{ storyboard: Storyboard; timing: Timing; linea: Linea; scalaTesto?: number }> = ({ storyboard, timing, linea, scalaTesto = 1 }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const variante = useVariante();
  // dove arriva in basso il cartello o la nuvoletta della frase: lo scrive il loro layout, prima che il fotogramma sia disegnato
  const [fondoMisurato, setFondo] = useState(0);
  const regia = regiaDi(storyboard, variante);
  const giro = VESTITI.indexOf(variante.vestiti);
  // il set si specchia per mettere chi spiega dall'altra parte; lo sportello no, ha numeri e scritte
  const specchiato = variante.lato === "destra" && regia.ambiente !== "sportello";
  const p = POSTI[regia.ambiente];
  const Set = SET[regia.ambiente];
  const i = Math.max(0, linea.inizi.findLastIndex((da) => f >= da));
  const recita = regia.frasi[i];
  const c = camera(recita.inquadratura, p, recita.cartello || i === storyboard.frasi.length - 1, fondoMisurato);
  const cam = { ...c, x: specchiato ? -c.x : c.x };
  const t = Math.min(1, (f - linea.inizi[i]) / Math.max(1, linea.durate[i]));
  const zoom = cam.zoom * (1 + 0.05 * t);
  const voce: Detta[] = timing.clips.map((c, k) => ({ da: linea.inizi[k], inviluppo: c.inviluppo, parole: c.parole }));
  const spiegaASinistra = p.spiega < p.ascolta;
  const ultima = storyboard.frasi.length - 1;
  const vistaSpiega: Vista[] = regia.frasi.map((x) => (x.inquadratura === "fronte" ? "fronte" : "tre4"));
  // chi ascolta seduto legge il telefono di lato, sul tavolo; poi si gira verso chi spiega
  const vistaAscolta: Vista[] = regia.frasi.map((x) => (p.seduto && x.ascolta.posa === "telefono" && p.tavolo ? "profilo" : "tre4"));
  const scena = storyboard.frasi[i].scena;
  return (
    <AbsoluteFill style={{ background: "#f3e3b8" }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <Retini />
        <g transform={`translate(${width / 2} ${height / 2}) scale(${zoom}) translate(${-cam.x} ${-cam.y})${specchiato ? " scale(-1 1)" : ""}`}>
          <Set />
          <g transform={`translate(${p.ascolta} ${p.dy})`}>
            <Pupazzo
              nome={regia.ascolta}
              vista={tappe(linea.inizi, vistaAscolta)}
              // seduto in cucina guarda il tavolo (a destra) finche' legge; girato, guarda chi spiega
              specchio={spiegaASinistra && vistaAscolta[i] !== "profilo"}
              seduto={p.seduto}
              guarda={0.6}
              posa={tappe(linea.inizi, regia.frasi.map((x) => x.ascolta.posa))}
              espressione={tappe(linea.inizi, regia.frasi.map((x) => x.ascolta.espressione))}
              {...vestitoDi(regia.ascolta, giro)}
            />
          </g>
          <g transform={`translate(${p.spiega} ${p.dy})`}>
            <Pupazzo
              nome={regia.spiega}
              vista={tappe(linea.inizi, vistaSpiega)}
              specchio={!spiegaASinistra}
              guarda={recita.inquadratura === "fronte" ? 0 : 0.5}
              posa={tappe(linea.inizi, regia.frasi.map((x) => x.spiega.posa))}
              espressione={tappe(linea.inizi, regia.frasi.map((x) => x.spiega.espressione))}
              voce={voce}
              {...vestitoDi(regia.spiega, giro)}
            />
          </g>
        </g>
      </svg>
      {recita.cartello && <Cartello key={i} scena={scena} da={linea.inizi[i]} top={CARTELLO_TOP} stile={variante.cartello} scala={scalaTesto} onFondo={setFondo} />}
      {i === ultima && <Nuvoletta testo={storyboard.frasi[i].testo} da={linea.inizi[i]} top={CARTELLO_TOP} scala={scalaTesto} onFondo={setFondo} />}
    </AbsoluteFill>
  );
};
