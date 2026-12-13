import { useCurrentFrame } from "remotion";

import type { EspressioneUmana } from "../modelli/espressioni";
import type { Tappa } from "../modelli/movimento";
import {
  battito,
  labbra,
  parlaOra,
  respiro,
  semeDi,
  tappa,
} from "../modelli/movimento";
import { lineamenti, mescola } from "../modelli/testa/lineamenti";
import type { Braccio, Vestiti } from "./Corpo";
import { ANCA, Corpo, PASSO_GRADI } from "./Corpo";
import type { Pettinatura } from "./Testa";
import type { Detta } from "./boccaVoce";
import { boccaDallaVoce } from "./boccaVoce";
import { SEDUTO } from "./GambeSedute";
import { ConLuce, ConSagoma } from "./Pezzo";
import { ConScala, SCALA_TESTA } from "./stile";
import { Testa } from "./Testa";
import type { ColoriViso, Vista } from "./Viso";

export type Posa2D = "ferma" | "telefono" | "spiega" | "accenna" | "mostra";

const GIU: Braccio = { spalla: 4, gomito: -4, mano: "giu" };
// le pose come angoli delle braccia (sinistro, destro) e quanto si piega la testa (gradi, in avanti positivo)
// `profilo`: il braccio destro quando il pupazzo e' di profilo, se la posa vista di lato e' diversa
const POSE: Record<
  Posa2D,
  { sinistro: Braccio; destro: Braccio; profilo?: Braccio; china: number }
> = {
  ferma: {
    sinistro: GIU,
    destro: { spalla: 5, gomito: -5, mano: "giu" },
    china: 0,
  },
  telefono: {
    sinistro: GIU,
    destro: { spalla: 2, gomito: -128, mano: "telefono", scorcio: 0.78 },
    china: 9,
  },
  spiega: {
    sinistro: GIU,
    destro: { spalla: 10, gomito: 74, mano: "aperta", scorcio: 0.86 },
    profilo: { spalla: 8, gomito: -84, mano: "aperta" },
    china: -2,
  },
  // le due pose di chi spiega in un'inquadratura stretta: la mano aperta resta vicino al busto, dentro il quadro, invece di
  // allungarsi verso chi ascolta e uscire dal bordo (una mano staccata, di un braccio che non si vede); il polso la gira col
  // palmo in su, all'altezza della vita o del petto, come chi porge un argomento (non la mano alzata di chi saluta)
  accenna: {
    sinistro: GIU,
    destro: { spalla: 6, gomito: 144, mano: "aperta", scorcio: 0.86, polso: 34 },
    profilo: { spalla: 8, gomito: -84, mano: "aperta" },
    china: -2,
  },
  mostra: {
    sinistro: GIU,
    destro: { spalla: 2, gomito: 128, mano: "aperta", scorcio: 0.86, polso: 20 },
    profilo: { spalla: 8, gomito: -84, mano: "aperta" },
    china: 0,
  },
};

const tra = (a: number, b: number, t: number) => a + (b - a) * t;
const destroIn = (p: (typeof POSE)[Posa2D], v: Vista) =>
  v === "profilo" && p.profilo ? p.profilo : p.destro;
// da seduti le braccia giu' posano le mani in grembo
const inGrembo = (b: Braccio, seduto: boolean | undefined, v: Vista): Braccio =>
  seduto && b.mano === "giu"
    ? v === "profilo"
      ? { ...b, spalla: 4, gomito: -72 }
      : // di fronte l'avambraccio viene verso chi guarda: corto di scorcio, la mano sul ginocchio
        { ...b, spalla: 3, gomito: -18, scorcio: 0.34 }
    : b;

// il gomito si apre prima della spalla, cosi' la mano scende invece di spazzare di traverso; il telefono resta in mano
// finche' il braccio e' giu' (va in tasca) e compare appena il braccio parte (esce di tasca)
const mescolaBraccio = (a: Braccio, b: Braccio, t: number): Braccio => {
  const cambio = a.mano === "telefono" ? 0.92 : b.mano === "telefono" ? 0.08 : 0.5;
  return {
    spalla: tra(a.spalla, b.spalla, t),
    gomito: tra(a.gomito, b.gomito, Math.pow(t, 0.6)),
    mano: t < cambio ? a.mano : b.mano,
    scorcio: tra(a.scorcio ?? 1, b.scorcio ?? 1, t),
    polso: tra(a.polso ?? 0, b.polso ?? 0, t),
  };
};

// un passo ogni PASSO_F fotogrammi; la falcata cresce e cala in pochi fotogrammi all'inizio e alla fine
const PASSO_F = 18;
function passoDi(cammina: [number, number][] | undefined, f: number) {
  const tratto = cammina?.find(([da, a]) => f >= da && f < a);
  if (!tratto) return 0;
  const ampio = Math.min(1, (f - tratto[0]) / 6, (tratto[1] - f) / 6);
  return ampio * Math.sin(((f - tratto[0]) / PASSO_F) * Math.PI * 2);
}

// il collo: la testa gira attorno a qui; gli occhi stanno un palmo sopra
const COLLO = -1196;
const OCCHI = -1310;
// la testa e' grande come nelle tavole: il disegno della testa e' fatto a misura 1
const TESTA = SCALA_TESTA;

/**
 * Un personaggio del fumetto 2D, i piedi in (0, 0): un pupazzo a ritaglio che cambia vista come nei fogli di
 * turnaround e si muove con le stesse tappe dei personaggi 3D (pose, espressioni, parlato).
 */
export const Pupazzo: React.FC<{
  nome: string;
  vista: Tappa<Vista>[];
  specchio?: boolean;
  posa: Tappa<Posa2D>[];
  espressione: Tappa<EspressioneUmana>[];
  parla?: [number, number][];
  vestiti: Vestiti;
  viso: ColoriViso;
  capelli: string;
  pettinatura?: Pettinatura;
  barba?: boolean;
  occhiali?: boolean;
  rughe?: boolean;
  /** le ciglia all'angolo dell'occhio (i personaggi femminili) */
  ciglia?: boolean;
  cammina?: [number, number][];
  seduto?: boolean;
  /** la voce vera: se c'e', la bocca segue il volume e le vocali delle frasi invece dei tratti `parla` */
  voce?: Detta[];
  /** dove guardano gli occhi di lato, -1..1 verso il davanti */
  guarda?: number;
  /** da seduto, di fronte e di tre quarti disegna anche la sedia di legno */
  sedia?: boolean;
}> = ({
  nome,
  vista,
  specchio,
  posa,
  espressione,
  parla,
  vestiti,
  viso,
  capelli,
  pettinatura,
  barba,
  occhiali,
  rughe,
  ciglia,
  cammina,
  seduto,
  voce,
  guarda,
  sedia,
}) => {
  const f = useCurrentFrame();
  const seme = semeDi(nome);
  const r = respiro(f, seme);
  const v = tappa(vista, f, 1).ora;
  const p = tappa(posa, f);
  const a = POSE[p.prima];
  const b = POSE[p.ora];
  const e = tappa(espressione, f);
  const l = mescola(lineamenti(e.prima), lineamenti(e.ora), e.t);
  const detta = voce ? boccaDallaVoce(voce, f) : undefined;
  const parlando = detta ? voce!.some((d) => f >= d.da && f < d.da + d.inviluppo.length) : parlaOra(parla, f);
  if (detta && detta.tonda) l.bocca = { ...l.bocca, tonda: Math.max(l.bocca.tonda, 0.8) };
  // chi parla alza le sopracciglia sulle sillabe forti: il volume medio degli ultimi frame, cosi' non tremano
  const accento = voce ? [0, 1, 2, 3, 4, 5].reduce((m, k) => m + boccaDallaVoce(voce, f - k).apri, 0) / 6 : 0;
  l.sopracciglio = { ...l.sopracciglio, alto: l.sopracciglio.alto + Math.max(0, accento - 0.35) * 0.9 };
  // la mano aperta batte gli accenti: sale un poco sulle sillabe forti (di profilo il gomito piega dall'altra parte)
  const batte = (b: Braccio): Braccio => (b.mano === "aperta" ? { ...b, gomito: b.gomito + (v === "profilo" ? -1 : 1) * Math.max(0, accento - 0.3) * 18 } : b);
  // lo sguardo verso chi ascolta o chi parla (verso il davanti della vista: con lo specchio si gira da se')
  if (guarda !== undefined) l.occhio = { ...l.occhio, sguardo: [guarda, l.occhio.sguardo[1]] };
  const passo = passoDi(cammina, f);
  // quando gira la testa sbatte le palpebre: lo stacco fra le viste si nota meno
  const giraDaPoco = vista.some(({ da }) => da > 0 && f >= da && f < da + 4);
  const china = tra(a.china, b.china, p.t);
  // chi guarda il telefono abbassa anche gli occhi
  if (p.ora === "telefono")
    l.occhio = {
      ...l.occhio,
      sguardo: [l.occhio.sguardo[0], tra(0, -0.8, p.t)],
    };
  const testa =
    (r.testaSi * 60 + china + (parlando ? 1.5 * Math.sin(f / 4.5) : 0)) *
    (v === "profilo" ? 1 : 0.4);
  // i capelli lunghi pendono: restano quasi a piombo quando la testa si piega, ondeggiano piano e col passo
  const ondeggia = -(testa + r.testaNo * 20) * 0.7 + 1.2 * Math.sin(f / 15 + (seme % 7)) + passo * 4;
  // ognuno tiene la testa appena inclinata a modo suo: nessuno sta dritto come un manichino
  const inclina = v === "profilo" ? 0 : ((seme % 5) - 2) * 1.6;
  const posto = `rotate(${testa + r.testaNo * 20 + inclina} 0 ${COLLO}) translate(${v === "profilo" ? 8 : 0} ${OCCHI + r.petto * 120}) scale(${TESTA})`;
  const testaIn = (strato: "dietro" | "davanti") => (
    <g transform={posto}>
      {/* la testa (calotta e viso, non i capelli lunghi) e' una zona vietata ai cartelli: `data-ingombro` la fa misurare dal controllo d'impaginazione */}
      {strato === "davanti" && <rect x={-100} y={-170} width={200} height={310} fill="none" data-ingombro="volto" data-pieno="1" />}
      <ConScala scala="T">
        <Testa
        vista={v}
        strato={strato}
        l={l}
        chiusa={giraDaPoco ? 1 : battito(f, seme)}
        apri={detta ? detta.apri : parlando ? labbra(f, seme) * 0.9 : 0}
        colori={viso}
        capelli={capelli}
        pettinatura={pettinatura}
        barba={barba}
        occhiali={occhiali}
        rughe={rughe}
        ciglia={ciglia}
        ondeggia={ondeggia}
      />
      </ConScala>
    </g>
  );
  // in piedi e fermi il peso passa piano da un piede all'altro: il corpo dondola attorno ai piedi
  const dondola = seduto || passo ? 0 : 0.5 * Math.sin(f / 45 + (seme % 11));
  return (
    <ConLuce verso={specchio ? -1 : 1}>
    <g transform={specchio ? "scale(-1 1)" : undefined}>
      {/* l'ombra sul pavimento, sotto i piedi */}
      <ellipse cx={seduto && v === "profilo" ? 170 : 0} cy={4} rx={170} ry={28} fill="url(#retinoFitto)" />
      {/* a gambe aperte l'anca scende, cosi' il piede d'appoggio resta sul pavimento */}
      <g
        transform={`translate(0 ${(seduto ? SEDUTO : 0) - ANCA * (1 - Math.cos((passo * PASSO_GRADI * Math.PI) / 180))}) rotate(${dondola})`}
      >
        {/* la sagoma: lo stesso pupazzo tutto d'inchiostro col tratto largo (le regole `.sagoma` in `Retini`), sotto quello
            vero. Il contorno esterno viene piu' grosso delle righe interne, come una linea a pennino che preme sul bordo;
            disegnata cosi' costa un terzo di un filtro che allarga l'alfa */}
        <g className="sagoma">
          <ConSagoma>
        {testaIn("dietro")}
        <Corpo
          vista={v}
          v={vestiti}
          sinistro={inGrembo(mescolaBraccio(a.sinistro, b.sinistro, p.t), seduto, v)}
          destro={batte(inGrembo(mescolaBraccio(destroIn(a, v), destroIn(b, v), p.t), seduto, v))}
          respiro={r.petto * 120}
          passo={passo}
          seduto={seduto}
          sedia={sedia}
        />
        {testaIn("davanti")}
          </ConSagoma>
        </g>
        {testaIn("dietro")}
        <Corpo
          vista={v}
          v={vestiti}
          sinistro={inGrembo(mescolaBraccio(a.sinistro, b.sinistro, p.t), seduto, v)}
          destro={batte(inGrembo(mescolaBraccio(destroIn(a, v), destroIn(b, v), p.t), seduto, v))}
          respiro={r.petto * 120}
          passo={passo}
          seduto={seduto}
          sedia={sedia}
        />
        {testaIn("davanti")}
      </g>
    </g>
    </ConLuce>
  );
};
