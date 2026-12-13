import { useSagoma } from "./Pezzo";
import { schiarisci } from "./stile";

// Il riflesso della luce sui capelli: una falce chiara dello stesso tono, senza contorno, in alto a sinistra della
// calotta (la luce dei set viene da li'), e due tocchi piu' piccoli lungo la stessa curva. I capelli scuri hanno il
// riflesso piu' acceso, se no sul nero non si vedrebbe.

/** `d`: le falci gia' posizionate per la pettinatura; il colore lo decide la luminosita' dei capelli. */
export const Riflesso: React.FC<{ d: string; colore: string }> = ({ d, colore }) => {
  // eslint-disable-next-line react-hooks/rules-of-hooks
  if (useSagoma()) return null;
  const n = parseInt(colore.slice(1), 16);
  const luce = ((n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) / 255;
  return <path d={d} fill={schiarisci(colore, luce < 0.25 ? 0.32 : 0.42)} />;
};

/** Una falce lungo un arco: centro, raggi, angoli d'inizio e fine (gradi, 0 = destra, antiorario), spessore massimo. */
export function falce(cx: number, cy: number, rx: number, ry: number, da: number, a: number, spessore: number): string {
  const p = (t: number, k: number) => {
    const r = ((da + (a - da) * t) * Math.PI) / 180;
    return [cx + (rx - k) * Math.cos(r), cy - (ry - k) * Math.sin(r)];
  };
  const n = 12;
  const fuori = Array.from({ length: n + 1 }, (_, i) => p(i / n, 0));
  const dentro = Array.from({ length: n + 1 }, (_, i) => p(1 - i / n, spessore * Math.sin(Math.PI * (1 - i / n))));
  return `M ${[...fuori, ...dentro].map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L ")} Z`;
}
