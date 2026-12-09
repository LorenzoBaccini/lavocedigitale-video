import { useId } from "react";

import type { P } from "./forme";
import { capsula, liscia, traccia } from "./forme";
import { Cosce, GambeSedute } from "./GambeSedute";
import { Pezzo } from "./Pezzo";
import { Scarpa, ScarpaProfilo } from "./Scarpe";
import { ConScala, contorno, riga, SCALA_MANO, TRATTO, useRetino } from "./stile";
import type { Vista } from "./Viso";

// `lunga`: la maglietta arriva sui jeans e il busto e' dritto, senza petto; `bottoni`: e' un cardigan abbottonato
export type Vestiti = { pelle: string; maglia: string; jeans: string; scarpe: string; schermo: string; lunga?: boolean; bottoni?: boolean };
export type Mano = "giu" | "aperta" | "telefono";
/**
 * Gli angoli di un braccio, in gradi: la spalla (0 = giu', positivo in fuori) e il gomito (negativo piega in dentro).
 * `scorcio` accorcia l'avambraccio quando punta verso chi guarda (1 = di lato).
 */
export type Braccio = { spalla: number; gomito: number; mano: Mano; scorcio?: number };

// le misure prese dalle tavole: le mani arrivano a meta' coscia, la maglietta corta lascia scoperta la pancia
const SPALLA = 86;
const SPALLA_Y = -1096;
const OMERO = 262;
const AVAMBRACCIO = 206;
const COLLO: [number, number] = [-1206, -1124];
const davanti = (b: Braccio) => b.gomito < -60;

// le dita aperte: dove attaccano sul palmo, l'angolo e la lunghezza
const DITA: [number, number, number][] = [[-14, 16, 34], [-5, 5, 42], [4, -4, 42], [13, -14, 34]];

/** La mano a fine avambraccio, grande come nelle tavole: giu' con le dita accostate, aperta, o col telefono stretto. */
function Mano({ tipo, v }: { tipo: Mano; v: Vestiti }) {
  const retino = useRetino();
  if (tipo === "telefono") {
    // il telefono sta di traverso alla mano (il lato lungo e' perpendicolare all'avambraccio), come quando lo si regge e lo si guarda:
    // il palmo lo sostiene da sotto, il pollice sta davanti su un lato, le altre dita girano dall'altro
    return (
      <g>
        <Pezzo d="M -20 -4 C -26 30 -20 62 -4 76 C 12 86 26 70 26 40 L 20 -4 Z" fill={v.pelle} />
        <g transform="translate(0 52)">
          <rect x={-70} y={-34} width={140} height={74} rx={12} {...contorno("#2b2e36")} />
          <rect x={-58} y={-22} width={20} height={20} rx={6} {...contorno("#3d424c", TRATTO * 0.55)} />
        </g>
        <g transform="scale(-1 1)">
          <Pezzo d="M -80 22 Q -50 14 -44 38 Q -46 62 -74 62 Q -86 44 -80 22 Z" fill={v.pelle} />
          <Pezzo d="M 56 6 Q 84 4 84 18 Q 82 30 56 28 Z M 56 32 Q 86 30 86 44 Q 84 56 56 54 Z M 56 58 Q 82 56 82 68 Q 80 78 56 78 Z" fill={v.pelle} />
        </g>
      </g>
    );
  }
  if (tipo === "aperta") {
    // il palmo e le dita a ventaglio: i contorni sotto, i riempimenti sopra, cosi' e' una sagoma sola
    const pezzi = [
      { d: "M -19 -4 C -24 20 -22 40 -18 56 L 18 56 C 22 38 22 16 19 -4 Z", t: "" },
      ...DITA.map(([x, a, l]) => ({ d: capsula(l, 11, 10), t: `translate(${x} 50) rotate(${a})` })),
      { d: capsula(30, 13, 11), t: "translate(16 14) rotate(-58)" },
    ];
    return (
      <g>
        {pezzi.map((p, i) => <path key={i} d={p.d} transform={p.t} {...riga(TRATTO * 2)} />)}
        {pezzi.map((p, i) => <path key={i} d={p.d} transform={p.t} fill={v.pelle} />)}
        <path d="M 8 -4 L 20 -4 L 20 56 L 8 56 Z" fill={retino()} />
        <path d="M -10 30 Q 0 40 12 30" {...riga(TRATTO * 0.4)} />
      </g>
    );
  }
  return (
    <g>
      <Pezzo
        d="M -19 -4 C -26 20 -26 42 -23 58 L -24 86 Q -23 94 -17 94 Q -12 94 -12 87 L -11 70 L -9 96 Q -8 103 -2 103 Q 3 103 3 96 L 4 70 L 7 94 Q 8 100 13 100 Q 18 99 18 92 L 18 66 Q 24 44 20 -4 Z"
        fill={v.pelle}
        ombra="M 8 -4 L 30 -4 L 30 104 L 8 104 Z"
      />
      <path d="M 16 16 C 28 28 28 48 18 58" {...riga(TRATTO * 0.55)} />
      <path d="M -14 52 Q -10 56 -6 52 M 0 54 Q 4 58 8 54" {...riga(TRATTO * 0.4)} />
    </g>
  );
}

/**
 * Il braccio: l'omero con la manica corta, l'avambraccio nudo, il polso, la mano; due pezzi che ruotano. Il contorno
 * dei due pezzi va sotto i riempimenti, cosi' al gomito resta una sagoma unica.
 */
function BraccioUno({ b, v }: { b: Braccio; v: Vestiti }) {
  const lungo = AVAMBRACCIO * (b.scorcio ?? 1);
  const omero = capsula(OMERO, 40, 32);
  const avambraccio = capsula(lungo, 32, 26);
  const gomito = `translate(0 ${OMERO}) rotate(${b.gomito})`;
  const piatta = (b.scorcio ?? 1) < 0.5;
  const id = useId().replace(/:/g, "");
  const retino = useRetino();
  return (
    <g transform={`rotate(${b.spalla})`}>
      <path d={omero} {...riga(TRATTO * 2)} />
      <path d={avambraccio} transform={gomito} {...riga(TRATTO * 2)} />
      <path d={omero} fill={v.pelle} />
      <clipPath id={`omero${id}`}>
        <path d={omero} />
      </clipPath>
      <rect x={10} y={-30} width={20} height={OMERO + 40} fill={retino()} clipPath={`url(#omero${id})`} />
      <g transform={gomito}>
        <path d={avambraccio} fill={v.pelle} />
        <clipPath id={`avambraccio${id}`}>
          <path d={avambraccio} />
        </clipPath>
        <rect x={8} y={-30} width={20} height={lungo + 40} fill={retino()} clipPath={`url(#avambraccio${id})`} />
        {/* la mano aperta col palmo in su: il pollice resta in alto da qualunque parte pieghi il gomito; di scorcio (posata sulle
            ginocchia, vista dall'alto) e' anche piu' corta */}
        <g transform={`translate(0 ${lungo + 4}) scale(${b.mano === "aperta" && b.gomito > 0 ? -SCALA_MANO : SCALA_MANO} ${piatta ? 0.7 : SCALA_MANO})`}>
          <ConScala scala={piatta ? "MS" : "M"}>
            <Mano tipo={b.mano} v={v} />
          </ConScala>
        </g>
      </g>
      {/* la manica corta sopra l'omero */}
      <Pezzo d="M -36 0 Q 0 -22 36 0 L 40 130 Q 0 142 -40 130 Z" fill={v.maglia} ombra="M 24 -40 L 50 -40 L 50 150 L 24 150 Z" />
      <path d="M -38 112 Q 0 124 38 112" {...riga(TRATTO * 0.45)} />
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
  // il collo: piu' largo coi busti dritti
  const n = v.lunga ? 20 : 15;
  return (
    <g transform={`scale(${stretta} 1)`}>
      <Pezzo d={`M ${-n} ${COLLO[0]} L ${-n} ${COLLO[1]} L ${n} ${COLLO[1]} L ${n} ${COLLO[0]} Z`} fill={v.pelle} ombra={`M -30 ${COLLO[0]} L 30 ${COLLO[0]} L 30 ${COLLO[0] + 40} L -30 ${COLLO[0] + 40} Z`} />
      {!v.lunga && (
        <>
          <Pezzo d="M -74 -880 Q -80 -840 -86 -800 L 86 -800 Q 80 -840 74 -880 Z" fill={v.pelle} ombra="M -100 -884 L 100 -884 L 100 -862 L -100 -862 Z M 60 -880 L 100 -880 L 100 -800 L 66 -800 Z" />
          <path d="M -2 -830 Q 3 -818 6 -830" {...riga(TRATTO * 0.6)} />
        </>
      )}
      <Pezzo d={v.lunga ? MAGLIA_LUNGA : MAGLIA_CORTA} fill={v.maglia} ombra={v.lunga ? "M 66 -1100 L 110 -1100 L 110 -760 L 62 -760 Z M -110 -816 L 110 -816 L 110 -760 L -110 -760 Z" : "M 66 -1100 L 110 -1100 L 110 -860 L 62 -860 Z M -110 -904 L 110 -904 L 110 -860 L -110 -860 Z"} />
      <path d="M -30 -1128 Q 0 -1098 30 -1128" {...riga(TRATTO * 0.6)} />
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
      <Pezzo d={`M -2 ${COLLO[0]} L -6 ${COLLO[1]} L 26 ${COLLO[1]} L 26 ${COLLO[0]} Z`} fill={v.pelle} ombra={`M -10 ${COLLO[0]} L 34 ${COLLO[0]} L 34 ${COLLO[0] + 40} L -10 ${COLLO[0] + 40} Z`} />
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
      <BraccioUno b={destro} v={v} />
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
