import type { Lineamenti } from "../modelli/testa/lineamenti";
import type { P } from "./forme";
import { liscia } from "./forme";
import { contorno, INCHIOSTRO, riga, schiarisci, TRATTO, useRetino } from "./stile";

export type Vista = "fronte" | "tre4" | "profilo";
export type ColoriViso = { pelle: string; iride: string; peli: string; labbra: string };

// dove stanno i pezzi del viso nelle tre viste (la testa guarda a destra quando gira): x degli occhi con la loro
// larghezza, del naso e della bocca. L'origine e' fra gli occhi, nella vista di fronte.
const POSTO: Record<Vista, { occhi: [number, number][]; naso: number; bocca: number; larga: number }> = {
  fronte: { occhi: [[-37, 1], [37, 1]], naso: 0, bocca: 0, larga: 1 },
  tre4: { occhi: [[-26, 1], [42, 0.72]], naso: 22, bocca: 18, larga: 0.85 },
  profilo: { occhi: [[48, 0.55]], naso: 0, bocca: 68, larga: 0.4 },
};

/**
 * Un occhio come nelle tavole: la mandorla bianca, l'iride grande con pupilla e riflesso, la palpebra di sopra spessa
 * con la piega, sotto una riga sottile e un'ombra leggera a retino. `chiusa` 0..1 (il battito), `stretto` la larghezza.
 */
function Occhio({ x, stretto, l, chiusa, iride, verso, ciglia, lato }: { x: number; stretto: number; l: Lineamenti; chiusa: number; iride: string; verso: number; ciglia?: boolean; lato: number }) {
  const retino = useRetino();
  const w = 21 * stretto;
  const h = 11 * Math.min(1.35, l.occhio.apertura) * (1 - chiusa);
  const sotto = 9 * (1 - 0.5 * l.occhio.sotto);
  const piega = (dy: number): P[] => [[x - w - 4, 3 + dy], [x - w * 0.4, -h - 2 + dy], [x + w * 0.45, -h - 3 + dy], [x + w + 5, -1 + dy]];
  if (h < 3) {
    return (
      <g>
        <path d={liscia([[x - w - 3, 2], [x, 6], [x + w + 4, 0]])} {...riga(TRATTO)} />
        <path d={liscia([[x - w * 0.5, 13], [x + w * 0.4, 13]])} {...riga(TRATTO * 0.4)} />
      </g>
    );
  }
  const mandorla = liscia([[x - w, 2], [x - w * 0.45, -h], [x + w * 0.45, -h], [x + w, 0], [x + w * 0.45, sotto], [x - w * 0.45, sotto], [x - w, 2]], true);
  const [gx, gy] = l.occhio.sguardo;
  const ix = x + (gx * 6 + verso * 3) * stretto;
  const iy = 2.5 + gy * 6;
  const id = `occhio${Math.round(x)}`;
  return (
    <g>
      <path d={`M ${x - w * 0.85} ${sotto + 1} Q ${x} ${sotto + 16} ${x + w * 0.85} ${sotto} Q ${x} ${sotto + 6} ${x - w * 0.85} ${sotto + 1} Z`} fill={retino(true)} opacity={0.55} />
      <clipPath id={id}>
        <path d={mandorla} />
      </clipPath>
      <path d={mandorla} fill="#fbfaf5" />
      <g clipPath={`url(#${id})`}>
        <ellipse cx={ix} cy={iy} rx={10 * stretto} ry={10.5} fill={iride} stroke={INCHIOSTRO} strokeWidth={2.5} />
        <ellipse cx={ix} cy={iy} rx={5.5 * stretto} ry={6} fill={INCHIOSTRO} />
        <circle cx={ix + 3 * stretto} cy={iy - 3.5} r={2.6} fill="#ffffff" />
      </g>
      <path d={mandorla} {...riga(TRATTO * 0.5)} />
      <path d={liscia(piega(0))} {...riga(TRATTO * 0.95)} />
      <path d={liscia(piega(-8).slice(1, 3))} {...riga(TRATTO * 0.32)} />
      {/* le ciglia: tre colpi di pennino all'angolo esterno, che seguono la palpebra */}
      {ciglia && (
        <path
          d={[0, 1].map((i) => { const ax = x + lato * w * (0.72 + i * 0.26); const ay = -h * (0.7 - i * 0.55) - 1; return `M ${ax} ${ay} q ${lato * 4} -2 ${lato * 7} -8`; }).join(" ")}
          {...riga(TRATTO * 0.4)}
        />
      )}
    </g>
  );
}

/** Il sopracciglio: una barra piena quasi dritta, che sale con la sorpresa e si piega con la rabbia o la pena. */
function Sopracciglio({ x, stretto, l, peli, lato }: { x: number; stretto: number; l: Lineamenti; peli: string; lato: number }) {
  // la frangia arriva a -44: le sopracciglia restano sotto anche alzate
  const su = -l.sopracciglio.alto * 8;
  const inc = -l.sopracciglio.inclinazione * 10;
  const w = 23 * stretto;
  // una pennellata piena: grossa dalla parte del naso, sottile in punta, col bordo di sotto appena curvo
  const a: P = [x - lato * w, -27 + su + inc];
  const m: P = [x + lato * w * 0.1, -34 + su + inc * 0.4];
  const b: P = [x + lato * w * 1.05, -28 + su];
  const d = `M ${a[0]} ${a[1] - 3.5} Q ${m[0]} ${m[1] - 4.5} ${b[0]} ${b[1] - 0.8} Q ${b[0] + lato * 2} ${b[1] + 0.6} ${b[0]} ${b[1] + 1} Q ${m[0]} ${m[1] + 3.5} ${a[0]} ${a[1] + 3.5} Q ${a[0] - lato * 2.5} ${a[1]} ${a[0]} ${a[1] - 3.5} Z`;
  return <path d={d} fill={peli} stroke={peli} strokeWidth={1.2} strokeLinejoin="round" />;
}

/** Il naso: una riga che scende dagli occhi e chiude a uncino sotto la punta; girato sporge verso dove guarda. */
function Naso({ vista, x }: { vista: Vista; x: number }) {
  const retino = useRetino();
  // l'ombra sotto la punta e sul lato lontano dalla luce: un po' di volume senza un'altra riga
  const ombra =
    vista === "fronte" ? `M ${x + 4} 22 Q ${x + 14} 40 ${x + 12} 52 Q ${x + 2} 54 ${x - 2} 50 Q ${x + 6} 40 ${x + 4} 22 Z` : vista === "tre4" ? `M ${x - 2} 24 Q ${x - 10} 40 ${x - 8} 52 Q ${x} 56 ${x + 4} 52 Q ${x - 2} 40 ${x - 2} 24 Z` : "";
  if (vista !== "profilo") return <g><path d={ombra} fill={retino(true)} opacity={0.7} /><NasoRiga vista={vista} x={x} /></g>;
  return <NasoRiga vista={vista} x={x} />;
}

function NasoRiga({ vista, x }: { vista: Vista; x: number }) {
  if (vista === "profilo") return <path d="M 80 40 Q 88 42 86 48" {...riga(TRATTO * 0.5)} />;
  if (vista === "tre4") {
    return <path d={`M ${x} 16 Q ${x + 6} 32 ${x + 16} 44 Q ${x + 22} 54 ${x + 9} 55 Q ${x - 1} 56 ${x - 6} 50`} {...riga(TRATTO * 0.8)} />;
  }
  return <path d={`M ${x + 5} 16 Q ${x} 32 ${x - 11} 43 Q ${x - 18} 53 ${x - 5} 54 Q ${x + 5} 55 ${x + 10} 49`} {...riga(TRATTO * 0.8)} />;
}

/** La bocca: la riga fra le labbra con gli angoli che salgono o scendono, il labbro di sotto; aperta e' piena di buio. */
function Bocca({ x, larga, l, apri, labbra }: { x: number; larga: number; l: Lineamenti; apri: number; labbra: string }) {
  const b = l.bocca;
  const w = 19 * larga * b.larghezza * (1 - 0.4 * b.tonda);
  const y = 86;
  const angolo = y - 7 * b.angoli;
  const centro = y + 2 * b.angoli;
  const aperta = Math.max(b.apertura, apri);
  if (b.tonda > 0.5) {
    return <ellipse cx={x} cy={y + 3} rx={w * 0.6} ry={6 + aperta * 8} {...contorno("#6a2226", TRATTO * 0.8)} />;
  }
  const linea: P[] = [[x - w, angolo], [x - w * 0.4, centro + 1], [x + w * 0.4, centro + 1], [x + w, angolo]];
  const giu = centro + 6 + aperta * 20;
  return (
    <g>
      {aperta > 0.08 && (
        <>
          <path d={`${liscia(linea)} ${liscia([[x + w, angolo], [x + w * 0.5, giu], [x - w * 0.5, giu], [x - w, angolo]]).replace("M", "L")} Z`} {...contorno("#6a2226", TRATTO * 0.7)} />
          <ellipse cx={x} cy={giu - 3 - aperta * 3} rx={w * 0.45} ry={2 + aperta * 4} fill="#d06a68" />
          {aperta > 0.3 && <path d={liscia([[x - w * 0.55, centro + 4], [x, centro + 7], [x + w * 0.55, centro + 4]])} fill="none" stroke="#fbfaf5" strokeWidth={4 + aperta * 3} strokeLinecap="round" />}
        </>
      )}
      <path d={liscia(linea)} {...riga(TRATTO * 0.8)} />
      <path d={liscia([[x - w * 0.4, giu + 7], [x, giu + 10], [x + w * 0.4, giu + 7]])} {...riga(TRATTO * 0.45)} stroke={labbra} />
    </g>
  );
}

/** Gli occhiali tondi: una lente attorno a ogni occhio, il ponte fra le due, di profilo l'asta verso l'orecchio. */
function Occhiali({ vista }: { vista: Vista }) {
  const p = POSTO[vista];
  const lenti = p.occhi.map(([x, stretto]) => <ellipse key={x} cx={x} cy={0} rx={27 * stretto} ry={22} fill="#ffffff" fillOpacity={0.18} {...riga(TRATTO * 0.7)} />);
  const ponte =
    vista === "profilo"
      ? `M ${48 - 27 * 0.55} -2 L -20 -6`
      : `M ${p.occhi[0][0] + 27 * p.occhi[0][1]} -4 Q ${(p.occhi[0][0] + p.occhi[1][0]) / 2} -10 ${p.occhi[1][0] - 27 * p.occhi[1][1]} -4`;
  return (
    <g>
      {lenti}
      <path d={ponte} {...riga(TRATTO * 0.7)} />
    </g>
  );
}

/** Le rughe: le pieghe dal naso agli angoli della bocca, piu' leggere delle altre righe. */
function Rughe({ vista }: { vista: Vista }) {
  const p = POSTO[vista];
  const d =
    vista === "profilo"
      ? `M ${p.bocca - 14} 60 Q ${p.bocca - 24} 76 ${p.bocca - 20} 92`
      : `M ${p.bocca - 26} 58 Q ${p.bocca - 34} 76 ${p.bocca - 30} 94 M ${p.bocca + 26 * p.larga + 4} 58 Q ${p.bocca + 34 * p.larga + 4} 76 ${p.bocca + 30 * p.larga + 4} 94`;
  return <path d={d} {...riga(TRATTO * 0.4)} />;
}

/** I tratti del viso nella vista data, sopra la forma della testa: occhi, sopracciglia, naso, bocca. */
/** Le guance: due ovali rosati appena sotto gli occhi, verso l'esterno, del colore delle labbra molto schiarito. */
function Guance({ vista, labbra }: { vista: Vista; labbra: string }) {
  const p = POSTO[vista];
  const tinta = schiarisci(labbra, 0.45);
  const punti = vista === "profilo" ? [[34, 40, 0.8]] : p.occhi.map(([x, k], i): [number, number, number] => [x + (vista === "fronte" ? (x < 0 ? -8 : 8) : i ? 14 : -12), 40, k]);
  return <g opacity={0.38}>{punti.map(([x, y, k], i) => <ellipse key={i} cx={x} cy={y} rx={17 * k} ry={9} fill={tinta} />)}</g>;
}

export const Viso: React.FC<{ vista: Vista; l: Lineamenti; chiusa: number; apri: number; colori: ColoriViso; occhiali?: boolean; rughe?: boolean; ciglia?: boolean }> = ({
  vista,
  l,
  chiusa,
  apri,
  colori,
  occhiali,
  rughe,
  ciglia,
}) => {
  const p = POSTO[vista];
  const verso = vista === "fronte" ? 0 : 1;
  return (
    <g>
      <Guance vista={vista} labbra={colori.labbra} />
      {p.occhi.map(([x, stretto], i) => (
        <g key={i}>
          <Sopracciglio x={x} stretto={stretto} l={l} peli={colori.peli} lato={vista === "fronte" ? (x < 0 ? -1 : 1) : 1} />
          <Occhio x={x} stretto={stretto} l={l} chiusa={chiusa} iride={colori.iride} verso={verso} ciglia={ciglia} lato={vista === "fronte" ? (x < 0 ? -1 : 1) : 1} />
        </g>
      ))}
      <Naso vista={vista} x={p.naso} />
      <Bocca x={p.bocca} larga={p.larga} l={l} apri={apri} labbra={colori.labbra} />
      {rughe && <Rughe vista={vista} />}
      {occhiali && <Occhiali vista={vista} />}
    </g>
  );
};
