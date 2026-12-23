import type * as React from "react";

import { createLiveSheet } from "~/vaho/overlays/liveSheet";

export interface DetailTab {
  id: string;
  label: string;
  /** Cuántas filas trae; una pestaña en cero no sale. */
  count: number;
  body: React.ReactNode;
}

export interface DetailStat {
  label: string;
  value: string;
  hint?: string;
  /** Lo que está mal y hay que atender. */
  tone?: "negative";
}

export interface DetailHero {
  /** Qué es la cifra: «Se están alejando». */
  eyebrow: string;
  /** La misma cifra que se tocó. */
  value: string;
  lead?: string;
  /** Hacia dónde va (`DeltaPill`). */
  trend?: React.ReactNode;
  stats?: readonly DetailStat[];
}

export interface DetailDestination {
  id: string;
  /** «Ver en Seguimiento». */
  label: string;
  onSelect: () => void;
}

export interface DetailSubpage {
  title: string;
  onBack: () => void;
  content: React.ReactNode;
}

export interface DetailDrawerProps {
  title: string;
  /** De dónde sale: el periodo, la sucursal. */
  description?: string;
  hero?: DetailHero;
  /** La gráfica en grande, con toda la hoja para ella. */
  chart?: React.ReactNode;
  tabs?: readonly DetailTab[];
  empty?: string;
  /** El único botón del pie: la pantalla donde vive lo que se ve. */
  destination?: DetailDestination;
  /** Otros sitios: van en el «⋯». */
  moreDestinations?: readonly DetailDestination[];
  /** El siguiente paso de un caso que se resuelve aquí. Sustituye a `destination`. */
  actions?: React.ReactNode;
  /** Lo que se abrió desde una fila: ocupa la misma pantalla y vuelve. */
  subpage?: DetailSubpage | null;
  loading?: boolean;
  children?: React.ReactNode;
}

/**
 * useDetailDrawer: el detalle de una cifra. La pantalla le da el contenido, que sigue vivo con el detalle abierto, y
 * recibe la función que la abre: `const open = useDetailDrawer({ … })`.
 */
export const { useSheet: useDetailDrawer, useEntry: useDetailEntry } = createLiveSheet<DetailDrawerProps>("detail", "/detalle/[id]");
