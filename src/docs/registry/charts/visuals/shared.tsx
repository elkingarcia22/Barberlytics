import * as React from "react";
import { cn } from "@/lib/utils";
import { useInsideFit } from "../../../components/fitContext";
import type { DocVisual } from "../../types";
import { toSeries } from "../_shared";

/**
 * Datos de demo de la barbería y piezas pequeñas que comparten las fichas de las gráficas: el número de una
 * anatomía, el marco de las miniaturas de Tipos y la entrada de historial del molde.
 */

export const DIAS_ABIERTOS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"] as const;
export const MESES_SEMESTRE = ["Jul", "Ago", "Sep", "Oct", "Nov", "Dic"] as const;
export const BARBEROS = ["Mateo", "Daniela", "Camilo", "Julián", "Andrés"] as const;

/** Citas atendidas por día de la semana. */
export const CITAS_POR_DIA = toSeries(DIAS_ABIERTOS, [18, 22, 24, 27, 34, 41]);
/** Ingresos por día en miles de pesos. */
export const INGRESOS_POR_DIA = toSeries(DIAS_ABIERTOS, [820, 940, 1010, 1180, 1560, 1890]);
/** Ingresos por mes en millones de pesos. */
export const INGRESOS_POR_MES = toSeries(MESES_SEMESTRE, [18.4, 19.1, 20.6, 21.3, 22.8, 24.5]);
/** Citas del mes por barbero. */
export const CITAS_POR_BARBERO = toSeries(BARBEROS, [42, 38, 31, 27, 19]);
/** Los servicios más pedidos del mes. */
export const SERVICIOS = toSeries(["Corte clásico", "Corte + barba", "Fade", "Barba", "Cejas"], [64, 48, 37, 29, 12]);
/** Un mes que cae: para el tono negativo. */
export const NO_SHOWS_POR_MES = toSeries(MESES_SEMESTRE, [9, 8, 11, 7, 6, 4]);

export const ERROR_REPORTES = "No se pudo traer el reporte de la sucursal. Inténtalo de nuevo en un momento.";

/** El número de una parte en la anatomía, encima de la pieza. */
export function Pin({ n, className }: { n: number; className?: string }) {
  return (
    <span aria-hidden className={cn("pointer-events-none absolute z-raised flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground shadow-premium", className)}>
      {n}
    </span>
  );
}

/** El número en línea, para meterlo en un slot (acciones, pie) de la propia pieza. */
export function InlinePin({ n }: { n: number }) {
  return (
    <span aria-hidden className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
      {n}
    </span>
  );
}

/** Ancho fijo para las miniaturas de Tipos y Estados: la gráfica mide su lienzo al montar. */
export function Frame({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("w-[300px] max-w-full text-left", className)}>{children}</div>;
}

export const MOLD_HISTORY: NonNullable<DocVisual["history"]>[number] = {
  date: "17 dic 2026",
  title: "Ficha con el molde de Botón",
  body: "Tipos, anatomía, estados, teclado y lista propia de accesibilidad.",
};

/** Lo que entiende el teclado en una gráfica de lienzo: el canvas no toma el foco, sus controles sí. */
export const CANVAS_KEYBOARD: NonNullable<DocVisual["keyboard"]> = [
  { key: "Tab", does: "recorre las acciones y los filtros de la cabecera; el lienzo no toma el foco" },
  { key: "Shift + Tab", does: "vuelve al control anterior" },
  { key: "Enter / Espacio", does: "activa la acción o el filtro que tiene el foco" },
];

/** El resumen para lector de pantalla a partir de una serie `{ label, value }`. */
export function seriesSummary(data: readonly { label: string; value: number }[], unit = ""): React.ReactNode {
  return (
    <ul>
      {data.map((item) => (
        <li key={item.label}>
          {item.label}: {item.value}
          {unit}
        </li>
      ))}
    </ul>
  );
}

/** La gráfica a su tamaño real en la vitrina de Tipos: ocupa el ancho de la pantalla hasta su tope. */
export function Stage({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("w-[640px] max-w-full text-left", className)}>{children}</div>;
}

/** Escala de las miniaturas: la pieza se pinta a su tamaño real y se reduce, así el lienzo tiene sitio para sus ejes. */
const MINI_SCALE = 0.6;

/** Una tarjeta de gráfica entera reducida para que quepa en la tarjeta de Tipos. */
export function Mini({ children, width = 440, height = 230 }: { children: React.ReactNode; width?: number; height?: number }) {
  // Dentro de una caja que ya encoge, a tamaño real: la caja la ajusta una sola vez.
  if (useInsideFit()) return <div className="text-left" style={{ width }}>{children}</div>;
  return (
    <div className="relative overflow-hidden text-left" style={{ width: width * MINI_SCALE, height: height * MINI_SCALE }}>
      <div className="absolute left-0 top-0 origin-top-left" style={{ width, transform: `scale(${MINI_SCALE})` }}>
        {children}
      </div>
    </div>
  );
}
