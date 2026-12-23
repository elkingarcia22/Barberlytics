import type * as React from "react";
import { useAppT } from "@/app/i18n";
import { FilterPanel } from "@/components/filters";
import { Text } from "@/components/typography";

interface FilterSheetRowProps {
  /** Lo que ocupa el resto de la fila en vez del resumen: el selector de la vista. */
  leading?: React.ReactNode;
  /** De qué son las cifras, en una línea: «Todas las sucursales · 6 meses». Con `leading`, va debajo. */
  summary?: React.ReactNode;
  count: number;
  onClear: () => void;
  /** Nombre accesible del botón: «Filtros de las métricas». */
  ariaLabel?: string;
  testId: string;
  children: React.ReactNode;
}

/**
 * Los filtros de un tablero en pantalla chica: una fila que dice de qué son las cifras y un botón «Filtros» con su
 * cifra. Los selectores que en escritorio van en línea viven en su hoja, cada uno con su nombre (`FilterField`).
 */
export function FilterSheetRow({ leading, summary, count, onClear, ariaLabel, testId, children }: FilterSheetRowProps) {
  const t = useAppT();
  const line = summary && (
    <Text size="sm" tone="muted" className="min-w-0 flex-1" data-testid={`${testId}-summary`}>
      {summary}
    </Text>
  );
  return (
    <div className="flex min-w-0 flex-col gap-2" data-testid={`${testId}-row`}>
      <div className="flex min-w-0 items-center justify-between gap-2">
        {leading ? <div className="min-w-0 flex-1">{leading}</div> : (line ?? <span />)}
        <FilterPanel count={count} onClear={onClear} label={t("calendar.filters.button")} ariaLabel={ariaLabel} clearLabel={t("calendar.filters.clear")} testId={testId} triggerClassName="h-11 shrink-0">
          {children}
        </FilterPanel>
      </div>
      {leading && line}
    </div>
  );
}

/** Un campo de la hoja de filtros que no es un `FilterPanelSelect` (una fecha, varios servicios): su nombre y el control. */
export function FilterField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Text as="span" variant="label" className="block">
        {label}
      </Text>
      {children}
    </div>
  );
}
