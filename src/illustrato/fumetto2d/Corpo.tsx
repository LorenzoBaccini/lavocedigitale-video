import { useId } from "react";

import type { P } from "./forme";
import { arto, liscia, traccia } from "./forme";
import { Cosce, GambeSedute } from "./GambeSedute";
import type { Mano } from "./Mani";
import { ManoFumetto } from "./Mani";
import { ConLuce, Pezzo, useLuce, useSagoma } from "./Pezzo";
import { Scarpa, ScarpaProfilo } from "./Scarpe";
import { ConScala, contorno, riga, SAGOMATO, SCALA_MANO, tonoLuce, tonoOmbra, TRATTO, useRetino } from "./stile";
import type { Vista } from "./Viso";

// `lunga`: la maglietta arriva sui jeans e il busto e' dritto, senza petto; `bottoni`: e' un cardigan abbottonato
export type Vestiti = { pelle: string; maglia: string; jeans: string; scarpe: string; schermo: string; lunga?: boolean; bottoni?: boolean };
export type { Mano } from "./Mani";
/**
 * Gli angoli di un braccio, in gradi: la spalla (0 = giu', positivo in fuori) e il gomito (negativo piega in dentro).
 * `scorcio` accorcia l'avambraccio quando punta verso chi guarda (1 = di lato); `polso` piega la mano (gradi, positivo verso
 * il fuori del gomito: la mano aperta si gira col palmo in su invece di salutare).
 */
export type Braccio = { spalla: number; gomito: number; mano: Mano; scorcio?: number; polso?: number };

// le misure prese dalle tavole: le mani arrivano a meta' coscia, la maglietta corta lascia scoperta la pancia
const SPALLA = 86;
const SPALLA_Y = -1096;
const OMERO = 262;
const AVAMBRACCIO = 206;
const COLLO: [number, number] = [-1206, -1124];
const davanti = (b: Braccio) => b.gomito < -60;

/**
 * Il braccio: l'omero con la manica corta, l'avambraccio nudo, il polso, la mano; due pezzi che ruotano. Il contorno
 * dei due pezzi va sotto i riempimenti, cosi' al gomito resta una sagoma unica.
 */
function BraccioUno({ b, v }: { b: Braccio; v: Vestiti }) {
  const lungo = AVAMBRACCIO * (b.scorcio ?? 1);
  // il braccio con i muscoli: l'omero si gonfia sotto la manica, l'avambraccio e' pieno vicino al gomito e si stringe al
  // polso, largo quanto l'attacco della mano
  const omero = arto(OMERO, 46, 50, 0.42, 38, 0.4);
  const avambraccio = arto(lungo, 38, 42, 0.24, 26, 0.5);
  const gomito = `translate(0 ${OMERO}) rotate(${b.gomito})`;
  const piatta = (b.scorcio ?? 1) < 0.5;
  const id = useId().replace(/:/g, "");
  const retino = useRetino();
  // il lato in ombra, nelle coordinate del braccio: con la luce da sinistra e' il destro (+x), e nel braccio specchiato si
  // ribalta da se' perche' `useLuce` dice -1
  const lato = useLuce();
  const sagoma = useSagoma();
  const scuro = tonoOmbra(v.pelle, 0.32) ?? v.pelle;
  const chiaro = tonoLuce(v.pelle, 0.32) ?? v.pelle;
  const volume = (lunghezza: number, w: number, clip: string) => sagoma ? null : (
    <g clipPath={`url(#${clip})`}>
      <rect x={lato > 0 ? w * 0.05 : -w} y={-40} width={w * 0.95} height={lunghezza + 60} fill={scuro} />
      <rect x={lato > 0 ? w * 0.05 : -w} y={-40} width={w * 0.95} height={lunghezza + 60} fill={retino()} fillOpacity={0.18} />
      <rect x={lato > 0 ? -w * 0.62 : w * 0.38} y={-40} width={w * 0.2} height={lunghezza + 60} fill={chiaro} />
    </g>
  );
  // la mano col palmo in su: il pollice resta in alto da qualunque parte pieghi il gomito; di scorcio (posata sulle
  // ginocchia, vista dall'alto) e' anche piu' corta
  const mano = (strato: "contorno" | "pieno") => (
    <g transform={`translate(0 ${lungo + 4}) rotate(${(b.polso ?? 0) * (b.gomito > 0 ? -1 : 1)}) scale(${b.mano === "aperta" && b.gomito > 0 ? -SCALA_MANO : SCALA_MANO} ${piatta ? 0.7 : SCALA_MANO})`}>
      <ConScala scala={piatta ? "MS" : "M"}>
        <ManoFumetto tipo={b.mano} pelle={v.pelle} strato={strato} />
      </ConScala>
    </g>
  );
  return (
    <g transform={`rotate(${b.spalla})`}>
      {/* tutti i contorni sotto, tutti i riempimenti sopra: spalla, gomito e polso restano una sagoma sola */}
      <path d={omero} {...riga(TRATTO * 2)} {...SAGOMATO} />
      <g transform={gomito}>
        <path d={avambraccio} {...riga(TRATTO * 2)} {...SAGOMATO} />
        {mano("contorno")}
      </g>
      <path d={omero} fill={v.pelle} />
      <clipPath id={`omero-${id}`}>
        <path d={omero} />
      </clipPath>
      {volume(OMERO, 28, `omero-${id}`)}
      <g transform={gomito}>
        <path d={avambraccio} fill={v.pelle} />
        <clipPath id={`avambraccio-${id}`}>
          <path d={avambraccio} />
        </clipPath>
        {volume(lungo, 24, `avambraccio-${id}`)}
        {/* la piega del gomito, appena accennata, e il polso */}
        <path d={`M ${-lato * 6} 10 q ${lato * 5} 5 ${lato * 10} 2`} {...riga(TRATTO * 0.35)} />
        {mano("pieno")}
      </g>
      {/* la manica corta sopra l'omero, che si allarga e fa una piega dove si stacca dal braccio */}
      <Pezzo d="M -38 0 Q 0 -24 38 0 L 46 128 Q 0 142 -46 128 Z" fill={v.maglia} ombra={`M ${lato > 0 ? 18 : -60} -40 L ${lato > 0 ? 60 : -18} -40 L ${lato > 0 ? 60 : -18} 150 L ${lato > 0 ? 18 : -60} 150 Z`} />
      <path d="M -42 110 Q 0 122 42 110" {...riga(TRATTO * 0.45)} />
      <path d={`M ${lato * 30} 40 q ${lato * 4} 24 ${lato * 2} 50`} {...riga(TRATTO * 0.35)} />
    </g>
  );
}

// i jeans di fronte, gambe e cavallo in un pezzo: la coscia piena, il ginocchio, il polpaccio, la caviglia stretta
const FUORI_GAMBA: P[] = [[-88, -800], [-106, -720], [-104, -600], [-92, -470], [-86, -420], [-88, -320], [-78, -200], [-70, -130]];
const DENTRO_GAMBA: P[] = [[-38, -130], [-38, -200], [-38, -320], [-34, -420], [-30, -480], [-22, -600], [-10, -660], [0, -690]];
const specchia = (punti: P[]): P[] => punti.map(([x, y]) => [-x, y]);
const sposta = (punti: P[], dx: number): P[] => punti.map(([x, y]) => [x + dx, y]);
const indietro = (punti: P[]): P[] => [...punti].reverse();

/**
 * Gambe e scarpe di fronte: jeans con tasche, patta e bottone, pieghe al ginocchio, risvolto; le scarpe in fuori.
 * Di tre quarti la gamba lontana si accosta e la sua scarpa viene verso chi guarda, di scorcio.
 */
function Gambe({ v, tre4 }: { v: Vestiti; tre4: boolean }) {
  const lontana = tre4 ? -14 : 0;
  const destraFuori = sposta(specchia(FUORI_GAMBA), lontana);
  const destraDentro = sposta(specchia(DENTRO_GAMBA), lontana);
  const jeans = liscia([...FUORI_GAMBA, ...DENTRO_GAMBA, ...indietro(destraDentro), ...indietro(destraFuori), [0, -806]], true);
  const ombra = [
    traccia([...DENTRO_GAMBA, ...indietro(sposta(DENTRO_GAMBA, -24))], true),
    traccia([...destraDentro, ...indietro(sposta(destraDentro, 24))], true),
    traccia([...destraFuori, ...indietro(sposta(destraFuori, -20))], true),
    traccia([...FUORI_GAMBA, ...indietro(sposta(FUORI_GAMBA, 16))], true),
  ].join(" ");
  return (
    <g>
      <Pezzo d={jeans} fill={v.jeans} ombra={ombra} />
      <path d="M -90 -772 Q 0 -764 90 -772" {...riga(TRATTO * 0.5)} />
      <path d="M 4 -770 L 4 -700 Q 4 -686 -10 -680 M -84 -768 Q -64 -760 -52 -736 M 84 -768 Q 64 -760 52 -736" {...riga(TRATTO * 0.5)} />
      <circle cx={4} cy={-786} r={6} {...contorno(v.jeans, TRATTO * 0.5)} />
      <path d="M -66 -440 Q -54 -432 -42 -440 M -60 -410 Q -50 -404 -40 -410 M 42 -440 Q 54 -432 66 -440 M -58 -250 Q -50 -244 -42 -250 M 42 -250 Q 50 -244 58 -250" {...riga(TRATTO * 0.45)} />
      <rect x={-78} y={-150} width={52} height={32} rx={6} {...contorno(v.jeans)} />
      <rect x={26 + lontana} y={-150} width={52} height={32} rx={6} {...contorno(v.jeans)} />
      <g transform="translate(-56 0)">
        <Scarpa v={v} />
      </g>
      <g transform={`translate(${56 + lontana} ${tre4 ? 6 : 0}) scale(${tre4 ? -0.62 : -1} 1)`}>
        <ConScala scala={tre4 ? "S" : ""}>
          <Scarpa v={v} />
        </ConScala>
      </g>
    </g>
  );
}

/** Il busto di fronte (stretto nelle viste girate): il collo, la maglietta corta aderente, la pancia scoperta. */
const MAGLIA_CORTA =
  "M -30 -1128 Q 0 -1110 30 -1128 L 76 -1114 Q 96 -1104 98 -1078 L 92 -1020 Q 80 -960 76 -910 L 78 -872 Q 0 -862 -78 -872 L -76 -910 Q -80 -960 -92 -1020 L -98 -1078 Q -96 -1104 -76 -1114 Z";
const MAGLIA_LUNGA =
  "M -30 -1128 Q 0 -1110 30 -1128 L 80 -1114 Q 100 -1104 102 -1078 L 96 -1000 Q 90 -900 94 -786 Q 0 -776 -94 -786 Q -90 -900 -96 -1000 L -102 -1078 Q -100 -1104 -80 -1114 Z";

function Busto({ v, stretta }: { v: Vestiti; stretta: number }) {
  // il collo: un cilindro vero, piu' largo coi busti dritti, che si apre verso le spalle (i trapezi); sotto il mento l'ombra
  const n = v.lunga ? 29 : 23;
  const collo = `M ${-n} ${COLLO[0]} C ${-n - 1} ${COLLO[0] + 40} ${-n - 4} ${COLLO[1] - 14} ${-n - 16} ${COLLO[1] + 4} L ${n + 16} ${COLLO[1] + 4} C ${n + 4} ${COLLO[1] - 14} ${n + 1} ${COLLO[0] + 40} ${n} ${COLLO[0]} Z`;
  return (
    <g transform={`scale(${stretta} 1)`}>
      <Pezzo d={collo} fill={v.pelle} ombra={`M -40 ${COLLO[0]} L 40 ${COLLO[0]} L 40 ${COLLO[0] + 22} Q 0 ${COLLO[0] + 40} -40 ${COLLO[0] + 22} Z`} />
      {!v.lunga && (
        <>
          <Pezzo d="M -74 -880 Q -80 -840 -86 -800 L 86 -800 Q 80 -840 74 -880 Z" fill={v.pelle} ombra="M -100 -884 L 100 -884 L 100 -862 L -100 -862 Z M 60 -880 L 100 -880 L 100 -800 L 66 -800 Z" />
          <path d="M -2 -830 Q 3 -818 6 -830" {...riga(TRATTO * 0.6)} />
        </>
      )}
      <Pezzo d={v.lunga ? MAGLIA_LUNGA : MAGLIA_CORTA} fill={v.maglia} ombra={v.lunga ? "M 66 -1100 L 110 -1100 L 110 -760 L 62 -760 Z M -110 -816 L 110 -816 L 110 -760 L -110 -760 Z" : "M 66 -1100 L 110 -1100 L 110 -860 L 62 -860 Z M -110 -904 L 110 -904 L 110 -860 L -110 -860 Z"} />
      <path d="M -30 -1128 Q 0 -1098 30 -1128" {...riga(TRATTO * 0.6)} />
      {/* il bordo a costine dello scollo e le pieghe della stoffa: dalle ascelle verso il petto, sopra la cintura */}
      {!v.bottoni && <path d="M -36 -1124 Q 0 -1088 36 -1124" {...riga(TRATTO * 0.32)} />}
      <path d="M -88 -1052 Q -66 -1030 -44 -1026 M 88 -1052 Q 70 -1034 50 -1030 M -86 -1000 Q -72 -990 -60 -990" {...riga(TRATTO * 0.32)} />
      {v.lunga && <path d="M -76 -806 Q -52 -818 -26 -800 M 34 -802 Q 56 -816 80 -806 M -4 -830 Q 4 -812 0 -796" {...riga(TRATTO * 0.32)} />}
      {v.bottoni && (
        <g>
          <path d="M -30 -1128 L 0 -1060 L 30 -1128 M 0 -1060 L 0 -784" {...riga(TRATTO * 0.6)} />
          {[-1030, -960, -890, -820].map((y) => (
            <circle key={y} cx={14} cy={y} r={6} {...contorno("#f5efe2", TRATTO * 0.45)} />
          ))}
        </g>
      )}
      {v.lunga ? (
        <path d="M -30 -820 Q -20 -800 -6 -790" {...riga(TRATTO * 0.45)} />
      ) : (
        <path d="M -66 -1010 Q -50 -972 -18 -984 M 66 -1010 Q 50 -972 18 -984" {...riga(TRATTO * 0.45)} />
      )}
    </g>
  );
}

// di profilo: una gamba (l'altra dietro, spostata) col sedere, il ginocchio e il polpaccio; il busto col petto
const GAMBA_PROFILO = liscia(
  [[-38, -806], [-56, -740], [-54, -680], [-38, -600], [-28, -480], [-30, -420], [-40, -320], [-30, -200], [-24, -130], [24, -130], [24, -200], [30, -320], [38, -440], [42, -600], [46, -720], [44, -806]],
  true,
);
const BUSTO_PROFILO_LUNGO = "M -40 -1118 Q 0 -1134 28 -1124 Q 50 -1100 52 -1050 Q 56 -900 52 -786 Q 0 -778 -46 -786 Q -50 -980 -40 -1118 Z";
const BUSTO_PROFILO = "M -40 -1118 Q 0 -1134 28 -1124 Q 46 -1100 50 -1060 Q 70 -1030 66 -990 Q 60 -966 44 -960 Q 40 -920 42 -872 Q 0 -864 -40 -872 Q -48 -980 -40 -1118 Z";

// l'anca: le gambe di profilo ruotano attorno a qui quando cammina
export const ANCA = -790;
export const PASSO_GRADI = 18;

function ProfiloBustoGambe({ v, passo, seduto }: { v: Vestiti; passo: number; seduto: boolean }) {
  return (
    <g>
      {seduto && <GambeSedute v={v} vista="profilo" />}
      {!seduto && [18, 0].map((x) => (
        <g key={x} transform={`translate(${x} 0) rotate(${(x ? 1 : -1) * passo * PASSO_GRADI} 0 ${ANCA})`}>
          <Pezzo d={GAMBA_PROFILO} fill={v.jeans} ombra={x ? GAMBA_PROFILO : "M -70 -800 L -30 -800 L -16 -130 L -40 -130 Z"} fitta={x > 0} />
          <rect x={-28} y={-150} width={54} height={32} rx={6} {...contorno(v.jeans)} />
          <ScarpaProfilo v={v} />
          {!x && <path d="M 30 -440 Q 20 -430 32 -420" {...riga(TRATTO * 0.45)} />}
        </g>
      ))}
      {!seduto && <path d="M 28 -770 Q 22 -740 32 -700 M -46 -772 L 44 -770 M -50 -700 Q -36 -690 -30 -670" {...riga(TRATTO * 0.5)} />}
      <Pezzo d={`M -12 ${COLLO[0]} C -14 ${COLLO[0] + 40} -18 ${COLLO[1] - 10} -24 ${COLLO[1] + 4} L 36 ${COLLO[1] + 4} C 32 ${COLLO[1] - 20} 30 ${COLLO[0] + 40} 30 ${COLLO[0]} Z`} fill={v.pelle} ombra={`M -20 ${COLLO[0]} L 40 ${COLLO[0]} L 40 ${COLLO[0] + 30} Q 10 ${COLLO[0] + 44} -20 ${COLLO[0] + 30} Z`} />
      {!v.lunga && (
        <>
          <Pezzo d="M -38 -880 Q -42 -840 -42 -800 L 46 -800 Q 50 -840 44 -880 Z" fill={v.pelle} ombra="M -50 -884 L 60 -884 L 60 -862 L -50 -862 Z" />
          <path d="M 44 -834 Q 37 -828 44 -820" {...riga(TRATTO * 0.6)} />
        </>
      )}
      <Pezzo d={v.lunga ? BUSTO_PROFILO_LUNGO : BUSTO_PROFILO} fill={v.maglia} ombra="M -60 -1100 L -22 -1100 L -22 -860 L -60 -860 Z M -60 -906 L 70 -906 L 70 -860 L -60 -860 Z M 40 -1000 L 70 -1000 L 70 -950 L 40 -950 Z" />
    </g>
  );
}

/**
 * Il corpo del pupazzo, piedi a terra in (0, 0) e su verso le y negative: gambe, busto, braccia. Il braccio
 * sinistro (a sinistra nell'immagine) e il destro si specchiano: per tutti e due la spalla positiva va in fuori.
 */
export const Corpo: React.FC<{ vista: Vista; v: Vestiti; sinistro: Braccio; destro: Braccio; respiro: number; passo?: number; seduto?: boolean; sedia?: boolean }> = ({ vista, v, sinistro, destro, respiro, passo = 0, seduto = false, sedia }) => {
  const luce = useLuce();
  const stretta = vista === "fronte" ? 1 : 0.86;
  const spalla = SPALLA * stretta;
  const petto = `translate(0 ${respiro}) `;
  const sx = (
    <g transform={`translate(${-spalla} ${SPALLA_Y})`}>
      <BraccioUno b={sinistro} v={v} />
    </g>
  );
  const dx = (
    <g transform={`translate(${spalla} ${SPALLA_Y}) scale(-1 1)`}>
      <ConLuce verso={-luce}>
        <BraccioUno b={destro} v={v} />
      </ConLuce>
    </g>
  );
  if (vista === "profilo") {
    return (
      <g>
        {/* il braccio lontano sta dietro a tutto: si vede solo quando oscilla, camminando */}
        {passo !== 0 && (
          <g transform={`${petto}translate(-6 ${SPALLA_Y + 4})`}>
            <BraccioUno b={{ ...sinistro, spalla: -Math.abs(sinistro.spalla) - passo * 20, gomito: -Math.abs(passo) * 10, scorcio: 1 }} v={v} />
          </g>
        )}
        <ProfiloBustoGambe v={v} passo={passo} seduto={seduto} />
        {/* di profilo il braccio va sempre in avanti e l'avambraccio si vede intero, mai piegato oltre la squadra; camminando oscilla contro la gamba */}
        <g transform={`${petto}translate(4 ${SPALLA_Y + 6})`}>
          <BraccioUno b={{ ...destro, spalla: -Math.abs(destro.spalla) + passo * 20, gomito: Math.max(destro.gomito, -115) - Math.abs(passo) * 10, scorcio: 1 }} v={v} />
        </g>
      </g>
    );
  }
  return (
    <g>
      {seduto ? <GambeSedute v={v} vista={vista} sedia={sedia} /> : <Gambe v={v} tre4={vista === "tre4"} />}
      <g transform={`${petto}translate(${vista === "tre4" ? 6 : 0} 0)`}>
        {/* le braccia lungo i fianchi stanno dietro il busto, cosi' la manica esce dalla maglietta; piegate davanti al petto passano sopra */}
        {!davanti(sinistro) && sx}
        {!davanti(destro) && dx}
        <Busto v={v} stretta={stretta} />
        {/* da seduti le cosce coprono l'orlo e le mani ci si posano sopra: si ridisegna solo la parte di braccio la' sotto */}
        {seduto && (
          <>
            <Cosce v={v} tre4={vista === "tre4"} />
            <clipPath id="sottoOrloSeduto">
              <rect x={-400} y={-860} width={800} height={860} />
            </clipPath>
            <g clipPath="url(#sottoOrloSeduto)">
              {!davanti(sinistro) && sx}
              {!davanti(destro) && dx}
            </g>
          </>
        )}
        {davanti(sinistro) && sx}
        {davanti(destro) && dx}
      </g>
    </g>
  );
};
