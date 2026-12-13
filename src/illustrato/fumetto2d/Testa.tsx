import type { Lineamenti } from "../modelli/testa/lineamenti";
import { CapelliCaschetto } from "./CapelliCaschetto";
import { CapelliCorti } from "./CapelliCorti";
import { CapelliLisci } from "./CapelliLisci";
import { CapelliRaccolti } from "./CapelliRaccolti";
import type { P } from "./forme";
import { mossa, traccia } from "./forme";
import { Pezzo } from "./Pezzo";
import { falce, Riflesso } from "./Riflesso";
import { riga, TRATTO } from "./stile";
import type { ColoriViso, Vista } from "./Viso";
import { Viso } from "./Viso";

// la forma del viso nelle tre viste: origine fra gli occhi, il mento in basso a +124, la cima a -150; girata guarda a
// destra. Di fronte e' un ovale lungo che si stringe al mento, come nelle tavole.
const FACCIA: Record<Vista, string> = {
  fronte: "M -70 -50 C -73 22 -64 84 -42 109 C -24 129 24 129 42 109 C 64 84 73 22 70 -50 C 64 -128 -64 -128 -70 -50 Z",
  tre4: "M -70 -50 C -78 26 -66 88 -36 112 C -16 128 26 126 44 108 C 58 94 64 70 66 50 C 70 30 72 8 68 -12 C 72 -30 72 -44 68 -56 C 60 -128 -66 -128 -70 -50 Z",
  profilo:
    "M -70 -40 C -76 -120 30 -156 60 -90 C 64 -70 64 -46 64 -24 C 68 -16 70 -8 66 0 C 76 12 90 24 96 36 C 101 47 92 55 76 52 C 76 58 76 64 72 68 C 76 74 76 80 72 86 C 72 96 70 106 62 116 C 52 126 30 124 10 116 C -16 104 -40 80 -54 50 C -66 26 -70 0 -70 -40 Z",
};

// l'orecchio, dove sta: di fronte tutti e due, girata solo il vicino
const ORECCHIE: Record<Vista, [number, number][]> = { fronte: [[-68, 1], [68, -1]], tre4: [[-70, 1]], profilo: [[-26, 1]] };

function Orecchio({ x, lato, pelle }: { x: number; lato: number; pelle: string }) {
  return (
    <g transform={`translate(${x} 4) scale(${lato} 1)`}>
      <Pezzo d="M 2 -18 C -14 -34 -36 -24 -34 2 C -32 28 -16 46 2 40 C 10 30 10 -8 2 -18 Z" fill={pelle} ombra="M -22 -8 C -30 6 -24 26 -8 34 L 2 40 L 2 -18 Z" />
      <path d="M -8 -12 C -24 -16 -26 4 -18 12 C -12 18 -20 24 -14 30" {...riga(TRATTO * 0.55)} />
    </g>
  );
}

// ----- i capelli lunghi e mossi, con la riga in mezzo: le ciocche scendono sulle spalle, davanti al busto -----
const ONDA = 10;
const PASSO = 54;
const sx = (punti: P[], k = 1, dx = 0): P[] => punti.map(([x, y]) => [x * k + dx, y]);
const giro = (punti: P[]): P[] => [...punti].reverse();

// la ciocca sinistra di fronte: il bordo fuori dalla riga in giu', le punte, il bordo dentro risale verso la guancia
const FUORI: P[] = [[-104, -60], [-126, 0], [-146, 80], [-162, 160], [-172, 240], [-170, 300]];
const PUNTE: P[] = [[-156, 318], [-136, 300], [-116, 314], [-92, 296]];
const DENTRO: P[] = [[-92, 296], [-84, 230], [-76, 160], [-66, 96]];
// la calotta tonda, con la riga in mezzo appena incavata
const CIMA: P[] = [[0, -150], ...[12, 24, 36, 48, 60, 72, 84].map((a): P => [-Math.sin((a * Math.PI) / 180) * 106, -60 - Math.cos((a * Math.PI) / 180) * 102])];

function ciocca(k: number, dx: number) {
  const fuori = sx([...CIMA, ...mossa(FUORI, ONDA, PASSO)], k, dx);
  const dentro = sx(mossa(DENTRO, ONDA * 0.8, PASSO, 2), k, dx);
  const tutto = [...fuori, ...sx(PUNTE, k, dx), ...dentro, ...sx([[-64, -40], [-40, -120]], k, dx)];
  // il retino sul bordo dentro, dove la ciocca e' in ombra del viso: comprende le punte e in cima si assottiglia,
  // cosi' non finisce con un taglio dritto
  const ombra = traccia([...sx(PUNTE, k, dx), ...dentro, ...sx([[-62, 40]], k, dx), ...giro(sx(dentro, 1, -40 * k))], true);
  // le righe delle ciocche seguono le onde del bordo; le punte finiscono arricciate
  const righe = [
    mossa([[-100, -40], [-118, 60], [-134, 160], [-144, 280]], ONDA, PASSO, 0.3),
    mossa([[-88, 30], [-100, 130], [-110, 230], [-114, 296]], ONDA, PASSO, 0.8),
    mossa([[-116, 100], [-146, 200], [-156, 296]], ONDA * 0.8, PASSO, 1.4),
    mossa([[-80, 160], [-90, 240], [-96, 280]], ONDA * 0.7, PASSO, 2.2),
  ].map((r) => traccia(sx(r, k, dx)));
  return { d: traccia(tutto, true), ombra, righe };
}

const FRANGIA = (() => {
  let d = "M -72 -56";
  const n = 7;
  for (let i = 0; i < n; i++) {
    const a = -72 + (144 * i) / n;
    const b = -72 + (144 * (i + 1)) / n;
    d += ` Q ${(a + b) / 2} -34 ${b} -56`;
  }
  return d;
})();
// la frangia piena: il bordo smerlato chiuso dalla calotta, dello stesso colore dei capelli e senza contorno sopra
const CALOTTA = `${FRANGIA} L 82 -56 C 82 -122 40 -152 0 -152 C -40 -152 -82 -122 -82 -56 Z`;
const RIGA_IN_MEZZO = "M 0 -150 Q -4 -138 -2 -124 M -8 -140 Q -44 -132 -62 -96 M -10 -128 Q -32 -120 -40 -96 M 8 -140 Q 44 -132 62 -96 M 10 -128 Q 32 -120 40 -96";

// di profilo la massa scende tutta dietro, dalla nuca alla schiena
const PROFILO_FUORI: P[] = [[-84, -128], [-112, -60], [-130, 40], [-146, 140], [-156, 240], [-150, 292]];
const PROFILO_DENTRO: P[] = [[-62, 290], [-56, 220], [-44, 150], [-34, 96]];
function massaProfilo() {
  const fuori = mossa(PROFILO_FUORI, ONDA, PASSO);
  const dentro = mossa(PROFILO_DENTRO, ONDA * 0.8, PASSO, 2);
  const tutto: P[] = [[30, -150], [-20, -164], [-60, -150], ...fuori, [-136, 306], [-118, 292], [-100, 306], [-80, 292], ...dentro, [-30, 40], [-36, -20], [-10, -60], [26, -70]];
  const ombra = traccia([...dentro, [-30, 40], [-36, -20], [-60, -20], [-62, 40], ...giro(sx(dentro, 1, -26))], true);
  const righe = [
    mossa([[-70, -110], [-96, -30], [-112, 60], [-126, 160], [-132, 260]], ONDA, PASSO, 0.4),
    mossa([[-58, -40], [-80, 60], [-92, 160], [-98, 270]], ONDA, PASSO, 1),
    mossa([[-30, -130], [-60, -110], [-80, -80]], 3, 40),
  ].map((r) => traccia(r));
  return { d: traccia(tutto, true), ombra, righe };
}
const FRANGIA_PROFILO = "M 72 -62 Q 66 -46 60 -62 Q 54 -44 46 -60 Q 38 -42 30 -60 Q 22 -44 14 -64";
const CALOTTA_PROFILO = `${FRANGIA_PROFILO} C 0 -100 -10 -130 -10 -150 C 40 -166 76 -120 72 -62 Z`;

type Strato = "dietro" | "davanti";
// l'ombra che i capelli fanno sulla fronte; con la fronte scoperta sale sotto l'attaccatura
// sotto un'attaccatura curva (lisci, stempiati, raccolti) l'ombra segue la curva, non e' una fascia dritta
const ATTACCATURA: Partial<Record<Pettinatura, string>> = {
  lisci: "M -82 -24 Q -76 -60 -60 -72 Q -40 -74 -6 -84 Q 30 -96 66 -76 Q 80 -62 82 -24",
  stempiati: "M -82 -24 Q -76 -76 -60 -88 Q -40 -74 -6 -84 Q 30 -96 66 -92 Q 80 -78 82 -24",
  raccolti: "M -80 -24 Q -70 -66 -44 -84 Q 0 -102 44 -84 Q 70 -66 80 -24",
};
function ombraFronte(vista: Vista, pettinatura: Pettinatura) {
  const dy = pettinatura === "raccolti" ? -36 : 0;
  if (vista === "profilo") return `M -10 ${-76 + dy} L 90 ${-76 + dy} L 90 ${-44 + dy} L -10 ${-44 + dy} Z`;
  const curva = ATTACCATURA[pettinatura];
  if (!curva) return `M -80 ${-60 + dy} L 80 ${-60 + dy} L 80 ${-38 + dy} L -80 ${-38 + dy} Z`;
  // la curva, poi la stessa scesa di 20 e ripercorsa al contrario: una falce sotto i capelli
  const punti = curva.replace(/[MQ]/g, " ").trim().split(/\s+/).map(Number);
  const giu: number[][] = [];
  for (let i = 0; i < punti.length; i += 2) giu.push([punti[i], punti[i + 1] + 20]);
  const ritorno = giu.reverse();
  let d = `${curva} L ${ritorno[0][0]} ${ritorno[0][1]}`;
  for (let i = 1; i + 1 < ritorno.length; i += 2) d += ` Q ${ritorno[i][0]} ${ritorno[i][1]} ${ritorno[i + 1][0]} ${ritorno[i + 1][1]}`;
  return `${d} Z`;
}
export type Pettinatura = "lunghi" | "corti" | "raccolti" | "lisci" | "stempiati" | "caschetto";
// le pettinature corte, tutte sopra il viso; i capelli lunghi hanno anche lo strato dietro e stanno qui sotto
const CAPELLI: Record<Exclude<Pettinatura, "lunghi">, (vista: Vista, colore: string) => React.ReactNode> = {
  corti: (vista, colore) => <CapelliCorti vista={vista} colore={colore} />,
  raccolti: (vista, colore) => <CapelliRaccolti vista={vista} colore={colore} />,
  lisci: (vista, colore) => <CapelliLisci vista={vista} colore={colore} />,
  stempiati: (vista, colore) => <CapelliLisci vista={vista} colore={colore} stempiato />,
  caschetto: (vista, colore) => <CapelliCaschetto vista={vista} colore={colore} />,
};
// la barba corta: un retino sulla mascella, sotto la bocca e sulle guance
const BARBA: Record<Vista, string> = {
  fronte: "M -80 50 Q -50 76 -30 72 Q 0 66 30 72 Q 50 76 80 50 L 80 140 L -80 140 Z",
  tre4: "M -80 50 Q -50 76 -24 72 Q 10 66 40 72 Q 60 70 80 46 L 80 140 L -80 140 Z",
  profilo: "M -40 30 Q -10 70 30 72 Q 56 74 80 60 L 80 140 L -40 140 Z",
};

/**
 * La testa del pupazzo in due strati, perche' i capelli lunghi stanno sia dietro il collo sia davanti alle spalle:
 * `dietro` (prima del corpo) la massa dietro la nuca; `davanti` le ciocche, le orecchie, il viso coi tratti e la frangia.
 */
export const Testa: React.FC<{
  vista: Vista;
  strato: Strato;
  l: Lineamenti;
  chiusa: number;
  apri: number;
  colori: ColoriViso;
  capelli: string;
  pettinatura?: Pettinatura;
  barba?: boolean;
  occhiali?: boolean;
  rughe?: boolean;
  ciglia?: boolean;
  ondeggia?: number;
}> = ({ vista, strato, l, chiusa, apri, colori, capelli, pettinatura = "lunghi", barba, occhiali, rughe, ciglia, ondeggia = 0 }) => {
  const orecchie = ORECCHIE[vista].map(([x, lato]) => <Orecchio key={x} x={x} lato={lato} pelle={colori.pelle} />);
  const viso = (
    <>
      <Pezzo
        d={FACCIA[vista]}
        fill={colori.pelle}
        ombra={ombraFronte(vista, pettinatura)}
        volume={vista === "profilo" ? 8 : 17}
        grana={barba ? BARBA[vista] : undefined}
      />
      <Viso vista={vista} l={l} chiusa={chiusa} apri={apri} colori={colori} occhiali={occhiali} rughe={rughe} ciglia={ciglia} />
    </>
  );
  if (pettinatura !== "lunghi") {
    if (strato === "dietro") return null;
    return (
      <g>
        {vista !== "profilo" && orecchie}
        {viso}
        {CAPELLI[pettinatura](vista, capelli)}
        {/* di profilo l'orecchio sta sopra i capelli della tempia; il caschetto lo copre */}
        {vista === "profilo" && pettinatura !== "caschetto" && orecchie}
      </g>
    );
  }
  if (vista === "profilo") {
    if (strato === "dietro") return null;
    const m = massaProfilo();
    return (
      <g>
        {viso}
        <g transform={`rotate(${ondeggia} -40 -110)`}>
          <Pezzo d={m.d} fill={capelli} ombra={m.ombra} />
          {m.righe.map((d, i) => <path key={i} d={d} {...riga(TRATTO * 0.55)} />)}
        </g>
        {orecchie}
        <path d={CALOTTA_PROFILO} fill={capelli} />
        <Riflesso d={falce(20, -70, 54, 82, 70, 140, 11)} colore={capelli} />
        <path d={FRANGIA_PROFILO} {...riga(TRATTO)} />
        <path d="M 72 -62 C 76 -120 40 -166 -10 -150" {...riga(TRATTO)} />
      </g>
    );
  }
  // di tre quarti la ciocca lontana si stringe dietro la guancia
  const [ks, kd, dx] = vista === "fronte" ? [1, 1, 0] : [1.04, 0.86, 6];
  const sinistra = ciocca(ks, dx);
  const destra = ciocca(-kd, dx);
  if (strato === "dietro") {
    const nuca = traccia([...sx([...CIMA, ...mossa(FUORI, ONDA, PASSO)], ks, dx), [-60, 230], [60, 230], ...giro(sx([...CIMA, ...mossa(FUORI, ONDA, PASSO)], -kd, dx))], true);
    return <Pezzo d={nuca} fill={capelli} ombra={nuca} fitta transform={`rotate(${ondeggia} 0 -60)`} />;
  }
  return (
    <g>
      {[sinistra, destra].map((c, i) => (
        <g key={i} transform={`rotate(${ondeggia} ${i ? 90 : -90} -60)`}>
          <Pezzo d={c.d} fill={capelli} ombra={c.ombra} />
          {c.righe.map((d, j) => <path key={j} d={d} {...riga(TRATTO * 0.55)} />)}
        </g>
      ))}
      {orecchie}
      {viso}
      <g transform={vista === "tre4" ? "translate(4 0) scale(1.02 1)" : undefined}>
        <path d={CALOTTA} fill={capelli} />
        <Riflesso d={`${falce(0, -60, 70, 84, 112, 160, 12)} ${falce(0, -60, 70, 84, 20, 68, 12)}`} colore={capelli} />
        <path d={FRANGIA} {...riga(TRATTO)} />
        <path d={RIGA_IN_MEZZO} {...riga(TRATTO * 0.6)} />
      </g>
    </g>
  );
};
