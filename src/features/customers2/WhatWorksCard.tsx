import { Lightbulb } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { useMoney } from "@/features/calendar/calendarFormat";
import { REASON_KEYS } from "./bookModel";
import type { ResultCase } from "./followUpTypes";
import { whatWorksOf, type WorkAction, type WorkGroup } from "./whatWorksModel";

const ACTION_KEYS = { reminder: "book.fu.plays.action.reminder", discount: "book.fu.plays.action.discount", gift: "book.fu.plays.action.gift" } as const;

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
      <div className="grid grid-cols-1 gap-stack lg:grid-cols-2">
        {groups.map((group) => (
          <WorkGroupBlock key={group.reason} group={group} />
        ))}
      </div>
    </section>
  );
}

function WorkGroupBlock({ group }: { group: WorkGroup }) {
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
    <div className="flex flex-col gap-3 rounded-xl border border-border/60 p-3" data-testid={`what-works-${group.reason}`}>
      <p className="text-sm font-semibold text-text-primary">{reason}</p>
      <ul className="flex flex-col gap-2">
        {group.rows.map((row) => (
          <Bar
            key={row.action}
            label={t(ACTION_KEYS[row.action])}
            rate={row.rate}
            detail={[t("book.works.count", { returned: formatNumber(row.returned), closed: formatNumber(row.closed) }), row.revenue !== null && row.revenue > 0 ? t("book.works.money", { amount: formatMoney(row.revenue) }) : null].filter(Boolean).join(" · ")}
            strong={group.advice?.best.action === row.action}
          />
        ))}
        {group.baseline && <Bar label={t("book.works.baseline")} rate={group.baseline.rate} detail={t("book.works.baselineCount", { closed: formatNumber(group.baseline.closed) })} muted />}
      </ul>
      <p className="flex items-start gap-2 text-sm text-text-secondary">
        <Lightbulb className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
        {advice}
      </p>
    </div>
  );
}

function Bar({ label, rate, detail, strong = false, muted = false }: { label: string; rate: number; detail: string; strong?: boolean; muted?: boolean }) {
  const { formatNumber } = useLocale();
  return (
    <li className="flex flex-col gap-1">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className={strong ? "font-semibold text-text-primary" : muted ? "text-text-muted" : "text-text-secondary"}>{label}</span>
        <span className="text-right tabular-nums text-text-secondary">
          <span className="font-semibold text-text-primary">{formatNumber(rate)} %</span> · {detail}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted" aria-hidden>
        <div className={muted ? "h-full rounded-full bg-text-muted/40" : strong ? "h-full rounded-full bg-primary" : "h-full rounded-full bg-primary/50"} style={{ width: `${Math.max(rate, 2)}%` }} />
      </div>
    </li>
  );
}
