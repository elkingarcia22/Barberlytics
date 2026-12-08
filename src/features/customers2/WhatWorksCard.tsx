import { Lightbulb } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { useMoney } from "@/features/calendar/calendarFormat";
import { REASON_KEYS } from "./bookModel";
import { FOLLOW_UP_ACTION_KEYS } from "./followUpModel";
import type { ResultCase } from "./followUpTypes";
import { whatWorksOf, type WorkAction, type WorkGroup } from "./whatWorksModel";

const ACTION_KEYS = FOLLOW_UP_ACTION_KEYS;

/**
 * «Qué funciona», arriba de Resultados (reunión con Gilbert del 2026-12-01): por motivo, cuántos volvieron con cada
 * acción y cuántos sin mensaje (los apartados para medir), y en una línea qué conviene. Solo para quien gestiona; sin
 * casos cerrados con acción no se pinta.
 */
export function WhatWorksCard({ cases }: { cases: readonly ResultCase[] }) {
  const t = useAppT();
  const groups = whatWorksOf(cases);
  if (groups.length === 0) return null;
  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-border/60 bg-surface p-card shadow-card" aria-labelledby="what-works-title" data-testid="what-works">
      <div className="flex flex-col gap-1">
        <h2 id="what-works-title" className="flex items-center gap-inline text-sm font-semibold text-text-primary">
          <span aria-hidden className="h-4 w-[3px] shrink-0 rounded-full bg-primary" />
          {t("book.works.title")}
        </h2>
        <p className="text-sm text-text-secondary">{t("book.works.hint")}</p>
      </div>
      {/* Una fila por motivo a todo el ancho: nada de rejilla de tarjetas que deje huecos cuando los motivos son impares. */}
      <ul className="flex flex-col divide-y divide-border/60">
        {groups.map((group) => (
          <WorkGroupRow key={group.reason} group={group} />
        ))}
      </ul>
    </section>
  );
}

/**
 * Un motivo: a la izquierda su nombre y lo que conviene; a la derecha, una columna por acción (y la de sin mensaje) con
 * el porcentaje grande, su barra y el detalle. La que mejor funciona va resaltada.
 */
function WorkGroupRow({ group }: { group: WorkGroup }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const formatMoney = useMoney();
  const reason = t(REASON_KEYS[group.reason]);
  const actionName = (action: WorkAction) => t(ACTION_KEYS[action]).toLocaleLowerCase();
  const advice = group.advice
    ? group.advice.against.label === "action"
      ? t("book.works.advice.action", { reason, best: actionName(group.advice.best.action), other: actionName(group.advice.against.row.action), bestRate: formatNumber(group.advice.best.rate), otherRate: formatNumber(group.advice.against.row.rate) })
      : t("book.works.advice.baseline", { reason, best: actionName(group.advice.best.action), bestRate: formatNumber(group.advice.best.rate), baseRate: formatNumber(group.advice.against.rate) })
    : t("book.works.few");

  return (
    <li className="grid gap-4 py-4 first:pt-0 last:pb-0 lg:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] lg:gap-8" data-testid={`what-works-${group.reason}`}>
      <div className="flex min-w-0 flex-col gap-1">
        <p className="text-sm font-semibold text-text-primary">{reason}</p>
        <p className={group.advice ? "flex items-start gap-2 text-sm text-text-secondary" : "flex items-start gap-2 text-sm text-text-muted"}>
          <Lightbulb className={group.advice ? "mt-0.5 size-4 shrink-0 text-primary" : "mt-0.5 size-4 shrink-0 text-text-muted"} aria-hidden />
          {advice}
        </p>
      </div>
      <ul className="grid min-w-0 grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] gap-x-6 gap-y-4">
        {group.rows.map((row) => (
          <Cell
            key={row.action}
            label={t(ACTION_KEYS[row.action])}
            rate={row.rate}
            detail={[t("book.works.count", { returned: formatNumber(row.returned), closed: formatNumber(row.closed) }), row.revenue !== null && row.revenue > 0 ? t("book.works.money", { amount: formatMoney(row.revenue) }) : null].filter(Boolean).join(" · ")}
            strong={group.advice?.best.action === row.action}
          />
        ))}
        {group.baseline && <Cell label={t("book.works.baseline")} rate={group.baseline.rate} detail={t("book.works.baselineCount", { closed: formatNumber(group.baseline.closed) })} muted />}
      </ul>
    </li>
  );
}

/** Una acción: su nombre, el porcentaje que volvió en grande, la barra y cuántos y cuánto dejaron. */
function Cell({ label, rate, detail, strong = false, muted = false }: { label: string; rate: number; detail: string; strong?: boolean; muted?: boolean }) {
  const { formatNumber } = useLocale();
  return (
    <li className="flex min-w-0 flex-col gap-1.5">
      <span className={strong ? "truncate text-sm font-medium text-text-primary" : "truncate text-sm text-text-secondary"}>{label}</span>
      <span className={muted ? "text-xl font-semibold tabular-nums text-text-muted" : strong ? "text-xl font-semibold tabular-nums text-primary" : "text-xl font-semibold tabular-nums text-text-primary"}>{formatNumber(rate)} %</span>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden>
        <div className={muted ? "h-full rounded-full bg-text-muted/40" : strong ? "h-full rounded-full bg-primary" : "h-full rounded-full bg-primary/50"} style={{ width: `${Math.max(rate, 2)}%` }} />
      </div>
      <span className="truncate text-xs tabular-nums text-text-muted">{detail}</span>
    </li>
  );
}
