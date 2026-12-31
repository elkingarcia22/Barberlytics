import * as React from "react";
import { useAppT } from "@/app/i18n";
import { useCompactViewport } from "@/lib/viewport";
import { SingleSelect } from "@/components/forms/SingleSelect";
import type { AppMessageKey } from "@/app/i18n/types";
import type { MetricsSectionId } from "./metricsSections";

const SECTION_KEYS: Readonly<Record<MetricsSectionId, AppMessageKey>> = {
  clientela: "book.met.tab.clientela",
  hoy: "book.ret.tab.today",
  nuevos: "book.ret.tab.newcomers",
  camino: "book.ret.tab.journey",
  barberos: "book.ret.tab.barbers",
  seguimiento: "book.met.tab.followUps",
};

/** Las vistas en el orden en que se leen: la clientela, lo que era Retención y el seguimiento. */
const ORDER: readonly MetricsSectionId[] = ["clientela", "hoy", "nuevos", "camino", "seguimiento"];

/**
 * La vista de Métricas: un selector, el primero de la tarjeta de filtros. En pantalla chica va fuera de la hoja, en la
 * misma fila que «Filtros».
 */
export function MetricsMenu({ section, onSelect }: { section: MetricsSectionId; onSelect: (id: MetricsSectionId) => void }) {
  const t = useAppT();
  const compact = useCompactViewport();
  const id = React.useId();
  const select = (
    <SingleSelect
      id={id}
      className={compact ? "min-h-11 px-3" : "min-h-10 px-3 py-1.5"}
      aria-label={t("book.met.view")}
      value={section}
      onValueChange={(value) => onSelect(value as MetricsSectionId)}
      options={ORDER.map((view) => ({ value: view, label: t(SECTION_KEYS[view]) }))}
      data-testid="metrics-menu"
    />
  );
  if (compact) return select;
  return (
    <div className="flex w-full shrink-0 items-center gap-2 sm:w-48">
      <label htmlFor={id} className="shrink-0 text-sm text-text-secondary">
        {t("book.met.view")}
      </label>
      <div className="min-w-0 flex-1">{select}</div>
    </div>
  );
}
