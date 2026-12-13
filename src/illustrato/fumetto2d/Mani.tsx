import { useId } from "react";

import { capsula } from "./forme";
import { contorno, riga, SAGOMATO, TRATTO, useRetino } from "./stile";

export type Mano = "giu" | "aperta" | "telefono";
/** `contorno`: il tratto doppio sotto i riempimenti, insieme a quello del braccio; `pieno`: i colori e i dettagli sopra. */
export type StratoMano = "contorno" | "pieno";

// La mano a fine avambraccio, nelle coordinate del polso: y scende lungo l'avambraccio, x = 0 al centro. Il polso
// in cima e' largo quanto la fine dell'avambraccio (26 / SCALA_MANO) e ci entra dentro: il contorno della mano va
// sotto il riempimento del braccio e viceversa, cosi' braccio e mano sono una sagoma sola, senza riga al polso.

type Forma = { d: string; t?: string };

const PALMO_GIU = "M -11 -14 L 11 -14 C 14 2 21 14 21 30 C 21 44 19 54 16 60 L -15 60 C -19 50 -21 40 -20 28 C -19 14 -14 2 -11 -14 Z";
// le dita accostate e appena piegate: x dell'attacco, angolo (positivo verso il pollice), lunghezza
const DITA_GIU: [number, number, number][] = [[-12, 5, 30], [-4, 2, 36], [4, -1, 35], [12, -4, 28]];
const GIU: Forma[] = [
  { d: PALMO_GIU },
  ...DITA_GIU.map(([x, a, l]) => ({ d: capsula(l, 10, 8.5), t: `translate(${x} 52) rotate(${a})` })),
];

const PALMO_APERTA = "M -11 -14 L 11 -14 C 15 2 21 16 21 32 C 21 44 19 52 17 58 L -17 58 C -20 48 -21 38 -20 26 C -19 12 -14 0 -11 -14 Z";
// le dita a ventaglio leggero, di lunghezze diverse come in una mano vera
const DITA_APERTA: [number, number, number][] = [[-12, 12, 34], [-4, 4, 42], [4, -3, 41], [12, -11, 32]];
const APERTA: Forma[] = [
  { d: PALMO_APERTA },
  ...DITA_APERTA.map(([x, a, l]) => ({ d: capsula(l, 10.5, 9), t: `translate(${x} 52) rotate(${a})` })),
  { d: capsula(30, 13, 10), t: "translate(-16 16) rotate(52)" },
];

// col telefono chi guarda vede il retro: il palmo copre la parte bassa del dorso e le dita lo attraversano fino al
// bordo lontano, dove girano verso lo schermo; il pollice sta sullo schermo, dall'altra parte, e non si vede
const PALMO_TELEFONO = "M -11 -14 L 11 -14 C 15 0 22 12 23 28 C 24 40 22 48 20 52 L -20 52 C -23 44 -23 34 -21 24 C -19 10 -14 -2 -11 -14 Z";
const DITA_TELEFONO: [number, number][] = [[-15, 22], [-5, 27], [5, 26], [15, 21]];
const TEL: Forma[] = [{ d: PALMO_TELEFONO }, ...DITA_TELEFONO.map(([x, l]) => ({ d: capsula(l, 10.5, 9.5), t: `translate(${x} 46)` }))];
// il telefono nelle coordinate della mano: il lato lungo di traverso, il bordo lontano dove arrivano le punte delle dita
const TELEFONO = { x: -58, y: 14, w: 116, h: 60, r: 11 };

function forme(tipo: Mano): Forma[] {
  if (tipo === "aperta") return APERTA;
  if (tipo === "telefono") return TEL;
  return GIU;
}

/** I dettagli interni: le righe fra le dita, le pieghe del palmo, il retino sul lato in ombra. */
function Dettagli({ tipo }: { tipo: Mano }) {
  const retino = useRetino();
  if (tipo === "aperta") {
    return (
      <g>
        <path d="M 10 -14 C 14 6 18 22 18 40 L 18 60 L 26 60 L 26 -14 Z" fill={retino()} />
        <path d="M -8 30 Q 2 38 12 28 M -4 44 Q 4 48 10 42" {...riga(TRATTO * 0.4)} />
      </g>
    );
  }
  if (tipo === "giu") {
    return (
      <g>
        <path d="M 9 -14 C 13 4 18 18 18 34 L 18 90 L 26 90 L 26 -14 Z" fill={retino()} />
        {/* le righe fra le dita accostate, dalle nocche alle punte */}
        <path d="M -8 60 L -8.5 84 M 0 61 L 0.2 89 M 8 60 L 8.6 84" {...riga(TRATTO * 0.38)} />
        <path d="M -12 58 Q -8 61 -4 58 M -4 59 Q 0 62 4 59 M 4 59 Q 8 62 12 58" {...riga(TRATTO * 0.3)} />
      </g>
    );
  }
  if (tipo === "telefono") {
    return (
      <g>
        <path d="M 10 -14 C 15 2 20 16 21 30 L 21 52 L 22 80 L 30 80 L 30 -14 Z" fill={retino()} />
        {/* fra le dita, e le unghie dove girano attorno al bordo */}
        <path d="M -10 50 L -10 70 M 0 50 L 0 74 M 10 50 L 10 70" {...riga(TRATTO * 0.38)} />
        <path d="M -12 48 Q -10 51 -8 48 M -2 48 Q 0 51 2 48 M 8 48 Q 10 51 12 48" {...riga(TRATTO * 0.3)} />
      </g>
    );
  }
  return null;
}

/** Il retro del telefono, sotto la mano: la custodia scura col bordo, la fotocamera in un angolo libero. */
function Telefono() {
  const t = TELEFONO;
  return (
    <g>
      <rect x={t.x} y={t.y} width={t.w} height={t.h} rx={t.r} {...contorno("#2b2e36")} />
      <rect x={t.x + 5} y={t.y + 5} width={t.w - 10} height={t.h - 10} rx={t.r - 4} fill="none" stroke="#4a505c" strokeWidth={2.6} />
      <rect x={t.x + 9} y={t.y + 9} width={24} height={24} rx={7} {...contorno("#3d424c", TRATTO * 0.5)} />
      <circle cx={t.x + 16} cy={t.y + 16} r={3.6} {...contorno("#7d8796", 1.6)} />
      <circle cx={t.x + 26} cy={t.y + 26} r={3.6} {...contorno("#7d8796", 1.6)} />
      <path d={`M ${t.x + 12} ${t.y + t.h - 1.5} L ${t.x + t.w - 12} ${t.y + t.h - 1.5}`} stroke="#8c94a3" strokeWidth={2.4} strokeLinecap="round" />
    </g>
  );
}

/**
 * La mano: giu' con le dita accostate, aperta mentre si spiega, o col telefono. Va disegnata due volte, `contorno`
 * insieme ai contorni del braccio e `pieno` dopo il riempimento dell'avambraccio.
 */
export function ManoFumetto({ tipo, pelle, strato }: { tipo: Mano; pelle: string; strato: StratoMano }) {
  const id = useId().replace(/:/g, "");
  const f = forme(tipo);
  if (strato === "contorno") {
    return <g>{f.map((p, i) => <path key={i} d={p.d} transform={p.t} {...riga(TRATTO * 2)} {...SAGOMATO} />)}</g>;
  }
  const riempi = (
    <>
      <clipPath id={`mano${id}`}>
        {f.map((p, i) => <path key={i} d={p.d} transform={p.t} />)}
      </clipPath>
      {f.map((p, i) => <path key={i} d={p.d} transform={p.t} fill={pelle} />)}
      <g clipPath={`url(#mano${id})`}>
        <Dettagli tipo={tipo} />
      </g>
      {tipo === "aperta" && <path d="M -14 30 Q -10 22 -4 20" {...riga(TRATTO * 0.35)} />}
      {tipo === "giu" && <path d="M -17 12 C -12 28 -12 42 -15 54" {...riga(TRATTO * 0.42)} />}
    </>
  );
  if (tipo !== "telefono") return <g>{riempi}</g>;
  // il telefono va sotto la mano: il suo contorno coprirebbe quello della mano, che si ridisegna sopra, tranne al polso
  return (
    <g>
      <Telefono />
      <clipPath id={`oltrePolso${id}`}>
        <rect x={-80} y={6} width={160} height={120} />
      </clipPath>
      <g clipPath={`url(#oltrePolso${id})`}>{f.map((p, i) => <path key={i} d={p.d} transform={p.t} {...riga(TRATTO * 2)} />)}</g>
      {riempi}
    </g>
  );
}
