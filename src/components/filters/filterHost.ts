import * as React from "react";

/**
 * Dónde vive un `FilterPanel` cuando la lista reúne sus controles en una sola hoja (pantalla chica).
 *
 * - `inline`: la hoja está abierta; el panel pinta sus campos ahí mismo, sin botón ni otra hoja encima.
 * - `count`: la hoja está cerrada; el panel no pinta nada y solo cuenta cuántos filtros hay puestos, para
 *   que el botón de la lista lo diga.
 *
 * Sin anfitrión (`null`), el panel es el de siempre: su botón y su superficie.
 */
export interface FilterHost {
  mode: "inline" | "count";
  report: (id: string, count: number) => void;
}

export const FilterHostContext = React.createContext<FilterHost | null>(null);

/** Le dice al anfitrión cuántos filtros hay puestos; al desmontarse deja de contar. */
export function useReportFilterCount(count: number): FilterHost | null {
  const host = React.useContext(FilterHostContext);
  const id = React.useId();
  const report = host?.report;
  React.useEffect(() => {
    if (!report) return;
    report(id, count);
    return () => report(id, 0);
  }, [report, id, count]);
  return host;
}
