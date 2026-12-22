import { appState, type AppState, type Clase, type MobileInfo } from "../../../mobile/mobilePlatform";

/** Las cuentas de la figura de Paridad: de cómo llega cada pieza a dónde termina, en franjas a escala. */

export type Destination = "app" | "other" | "later" | "web";

export const DESTINATION_LABEL: Readonly<Record<Destination, string>> = {
  app: "En la app",
  other: "La hace otra",
  later: "En espera",
  web: "Solo en la web",
};

const DESTINATION_OF: Readonly<Record<AppState, Destination>> = { stable: "app", beta: "app", absorbed: "other", pending: "later", hold: "later", web: "web" };
const DESTINATIONS: readonly Destination[] = ["app", "other", "later", "web"];

export const destinationOf = (info: MobileInfo): Destination => DESTINATION_OF[appState(info)];

export interface FlowNode<Id extends string> {
  id: Id;
  count: number;
  top: number;
  height: number;
}

export interface FlowRibbon {
  clase: Clase;
  destination: Destination;
  count: number;
  /** Arriba a la izquierda, arriba a la derecha y grosor. */
  from: number;
  to: number;
  thickness: number;
}

export interface ParityFlow {
  classes: readonly FlowNode<Clase>[];
  destinations: readonly FlowNode<Destination>[];
  ribbons: readonly FlowRibbon[];
}

interface FlowSize {
  height: number;
  gap: number;
  /** Lo mínimo que mide una franja, para poder tocarla. */
  minBand: number;
}

const sum = (values: readonly number[]): number => values.reduce((total, value) => total + value, 0);

/** Alto de cada franja: a escala, y las que no llegan al mínimo lo toman de las demás. */
function bandHeights(counts: readonly number[], { height, gap, minBand }: FlowSize): number[] {
  const room = height - gap * (counts.length - 1);
  const total = sum(counts);
  const isSmall = (count: number) => (count / total) * room < minBand;
  const small = counts.filter(isSmall);
  const scale = (room - small.length * minBand) / (total - sum(small));
  return counts.map((count) => (isSmall(count) ? minBand : count * scale));
}

function stack<Id extends string>(items: readonly { id: Id; count: number; height: number }[], height: number, gap: number): FlowNode<Id>[] {
  const used = sum(items.map((item) => item.height)) + gap * (items.length - 1);
  const start = (height - used) / 2;
  return items.map((item, index) => ({ ...item, top: start + sum(items.slice(0, index).map((before) => before.height + gap)) }));
}

export function parityFlow(all: readonly MobileInfo[], order: readonly Clase[], size: FlowSize): ParityFlow {
  const counts = order.map((clase) => all.filter((info) => info.clase === clase).length);
  const heights = bandHeights(counts, size);
  const classes = stack(order.map((id, index) => ({ id, count: counts[index], height: heights[index] })), size.height, size.gap);

  const links = classes.flatMap((node) =>
    DESTINATIONS.map((destination) => {
      const count = all.filter((info) => info.clase === node.id && destinationOf(info) === destination).length;
      return { clase: node.id, destination, count, thickness: (count / node.count) * node.height };
    }).filter((link) => link.count > 0)
  );
  const destinations = stack(
    DESTINATIONS.map((id) => {
      const own = links.filter((link) => link.destination === id);
      return { id, count: sum(own.map((link) => link.count)), height: sum(own.map((link) => link.thickness)) };
    }).filter((node) => node.count > 0),
    size.height,
    size.gap
  );

  const topOf = (nodes: readonly FlowNode<string>[], id: string) => nodes.find((node) => node.id === id)?.top ?? 0;
  const ribbons = links.map((link, index) => {
    const before = links.slice(0, index);
    return {
      ...link,
      from: topOf(classes, link.clase) + sum(before.filter((item) => item.clase === link.clase).map((item) => item.thickness)),
      to: topOf(destinations, link.destination) + sum(before.filter((item) => item.destination === link.destination).map((item) => item.thickness)),
    };
  });
  return { classes, destinations, ribbons };
}
