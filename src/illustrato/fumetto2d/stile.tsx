import { createContext, useContext } from "react";

// Lo stile del fumetto 2D: inchiostro a spessore variabile (sagoma esterna piu' grossa delle righe interne), colori
// piatti con l'ombra a due toni (cel shading, luce da sinistra in alto) e un velo di retino nelle ombre.

export const INCHIOSTRO = "#151515";
export const TRATTO = 5.6;
/** Quanto la sagoma esterna sporge oltre il contorno delle forme. */
export const SAGOMA = 3.4;

/** Le proprieta' di ogni forma contornata: tratto nero tondo agli angoli. */
export const contorno = (fill: string, spessore = TRATTO) => ({ fill, stroke: INCHIOSTRO, strokeWidth: spessore, strokeLinejoin: "round" as const, strokeLinecap: "round" as const, ...SAGOMATO });
/** Segna un elemento che fa parte della sagoma del pupazzo: nella sagoma (vedi `Pupazzo`) tutto il resto non si disegna. */
export const SAGOMATO = { "data-s": 1 } as const;

/** Il colore `hex` mescolato col bianco per `t` (0..1): i riflessi dei capelli, sempre dello stesso tono. */
export function schiarisci(hex: string, t: number): string {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (255 - v) * t));
  return `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

const mescolaHex = (hex: string, con: string, t: number): string => {
  const a = parseInt(hex.slice(1), 16);
  const b = parseInt(con.slice(1), 16);
  const c = [16, 8, 0].map((k) => Math.round(((a >> k) & 255) + ((((b >> k) & 255) - ((a >> k) & 255)) * t)));
  return `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
};
const HEX = /^#[0-9a-f]{6}$/i;
/** Il colore `hex` moltiplicato per `per` dosato a `t`: mai piu' chiaro dell'originale. */
const moltiplicaHex = (hex: string, per: string, t: number): string => {
  const a = parseInt(hex.slice(1), 16);
  const b = parseInt(per.slice(1), 16);
  const c = [16, 8, 0].map((k) => Math.round(((a >> k) & 255) * (1 - t * (1 - ((b >> k) & 255) / 255))));
  return `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
};
/**
 * Il tono d'ombra di un colore: moltiplicato per un viola freddo, come l'ombra di una luce calda. Non hex: null.
 * Moltiplicare (non mescolare) tiene l'ombra sempre piu' scura della base: sui capelli quasi neri un mescolamento
 * verso il viola dava un'ombra piu' chiara e violacea, un blocco che sembrava un errore.
 */
export const tonoOmbra = (hex: string, t = 0.3): string | null => (HEX.test(hex) ? moltiplicaHex(hex, "#6a4070", t) : null);
/** Il tono di luce di un colore: schiarito verso un crema caldo. */
export const tonoLuce = (hex: string, t = 0.28): string | null => (HEX.test(hex) ? mescolaHex(hex, "#fff6e2", t) : null);

/** Le righe interne (pieghe, dita, ciglia): solo tratto. */
export const riga = (spessore = TRATTO * 0.6) => ({ fill: "none", stroke: INCHIOSTRO, strokeWidth: spessore, strokeLinejoin: "round" as const, strokeLinecap: "round" as const });

// le parti disegnate ingrandite o schiacciate (la testa, le mani, la scarpa lontana di scorcio): i loro retini sono
// ridotti dell'inverso, cosi' i puntini restano della stessa misura e tondi su tutto il pupazzo
export const SCALA_TESTA = 1.16;
export const SCALA_MANO = 1.22;
const SCALE: Record<string, [number, number]> = { "": [1, 1], T: [SCALA_TESTA, SCALA_TESTA], M: [SCALA_MANO, SCALA_MANO], MS: [SCALA_MANO, 0.7], S: [0.62, 1] };
export type ScalaRetino = keyof typeof SCALE;

const Scala = createContext<string>("");
/** Dentro, le ombre usano il retino corretto per la scala data (vedi `SCALE`). */
export const ConScala: React.FC<{ scala: string; children: React.ReactNode }> = ({ scala, children }) => <Scala.Provider value={scala}>{children}</Scala.Provider>;
/** Il riempimento a retino giusto per dove si disegna: rado o fitto. */
export const useRetino = () => {
  const k = useContext(Scala);
  return (fitta = false) => `url(#${fitta ? "retinoFitto" : "retino"}${k})`;
};

/**
 * I retini: puntini neri su una griglia inclinata, uno rado e uno fitto, per ogni scala. Vanno messi una volta
 * nell'svg; le ombre li prendono con `useRetino`.
 */
export const Retini: React.FC = () => (
  <defs>
    {/* la sagoma dei pupazzi (vedi `Pupazzo`): tutto inchiostro, tratto largo quanto il contorno piu' due volte `SAGOMA`;
        il riquadro del volto per il controllo d'impaginazione non va disegnato */}
    <style>{`.sagoma, .sagoma * { fill: ${INCHIOSTRO} !important; stroke: ${INCHIOSTRO} !important; stroke-width: ${TRATTO + 2 * SAGOMA}px !important; opacity: 1 !important; fill-opacity: 1 !important; stroke-opacity: 1 !important; } .sagoma *:not(g):not([data-s]) { display: none; }`}</style>
    {Object.entries(SCALE).map(([k, [sx, sy]]) => (
      <g key={k}>
        <pattern id={`retino${k}`} width={7} height={7} patternUnits="userSpaceOnUse" patternTransform={`scale(${1 / sx} ${1 / sy}) rotate(45)`}>
          <circle cx={3.5} cy={3.5} r={1.45} fill={INCHIOSTRO} />
        </pattern>
        <pattern id={`retinoFitto${k}`} width={6} height={6} patternUnits="userSpaceOnUse" patternTransform={`scale(${1 / sx} ${1 / sy}) rotate(45)`}>
          <circle cx={3} cy={3} r={1.75} fill={INCHIOSTRO} />
        </pattern>
      </g>
    ))}
  </defs>
);
