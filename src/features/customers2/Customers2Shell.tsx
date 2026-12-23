import type * as React from "react";
import { useNavigate, useSearchParams } from "react-router";
import { useAppT } from "@/app/i18n";
import { useCompactViewport } from "@/lib/viewport";
import { ModuleShell } from "@/components/blocks";
import { useAccess } from "@/features/access";
import { FollowUpRulesActions, FollowUpRulesHost } from "./FollowUpRules";
import { RESULTS_PARAM } from "./followUpResultsModel";

/** Seguimiento y Métricas leen los mismos casos: al pasar de una a otra se llevan los filtros (motivo, responsable, fechas). */
const SHARED_FILTERS: readonly string[] = [RESULTS_PARAM.reason, RESULTS_PARAM.assignee, RESULTS_PARAM.from, RESULTS_PARAM.to];
/** La vista de Métricas en la URL (`?seccion=`). */
export const METRICS_SECTION_PARAM = "seccion";
const SHARES_FILTERS: ReadonlySet<Customers2Tab> = new Set(["followUps", "metrics"]);

export type Customers2Tab = "list" | "followUps" | "barbers" | "metrics";

const TAB_PATH: Readonly<Record<Customers2Tab, string>> = {
  list: "/clientes/lista",
  followUps: "/clientes/seguimiento",
  barbers: "/clientes/barberos",
  metrics: "/clientes/metricas",
};

/**
 * El marco común de Clientes (`ModuleShell`): migas, título y la tira de pestañas de página —Seguimiento, Lista, Por barbero y
 * Métricas (que desde el 2026-12-08 incluye lo que era Retención; «Por barbero» salió de ella a su propia pestaña)—.
 * Fidelización y Satisfacción salieron a su propio módulo del menú el 2026-12-14 (`features/loyalty`).
 * Son tres pantallas del mismo módulo, no tres entradas del menú; cada pestaña conserva su URL para poder enlazarla.
 * Por barbero y Métricas solo las ve quien gestiona y ve las cifras (dueño y administrador), igual que antes en el menú.
 * `ownsRulesAction`: la pantalla ya lleva «Reglas del seguimiento» entre sus acciones (Lista, Seguimiento); si no, la
 * cabecera la pone sola, en la barra o arriba según la preferencia.
 */
export function Customers2Shell({ tab, description, ownsRulesAction = false, forbidden, children }: { tab: Customers2Tab; description: string; ownsRulesAction?: boolean; forbidden?: string; children?: React.ReactNode }) {
  const t = useAppT();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const access = useAccess();
  const managers = access.can("kpis", "active") && !access.isBarber;
  const tabs = [
    { id: "followUps", label: t("nav.clients2.followUps") },
    { id: "list", label: t("nav.clients2.list") },
    ...(managers ? [{ id: "barbers", label: t("book.ret.tab.barbers") }, { id: "metrics", label: t("nav.clients2.metrics") }] : []),
  ];
  const pathTo = (next: Customers2Tab): string => {
    if (!SHARES_FILTERS.has(tab) || !SHARES_FILTERS.has(next)) return TAB_PATH[next];
    const kept = new URLSearchParams(SHARED_FILTERS.flatMap((key) => (params.get(key) ? [[key, params.get(key) as string]] : [])));
    // Con filtros del seguimiento, Métricas abre en su vista de Seguimiento: la que los usa.
    if (next === "metrics" && kept.size > 0) kept.set(METRICS_SECTION_PARAM, "seguimiento");
    return kept.size > 0 ? `${TAB_PATH[next]}?${kept.toString()}` : TAB_PATH[next];
  };
  const compact = useCompactViewport();
  const current = tabs.find((item) => item.id === tab)?.label ?? t("nav.clients2.list");
  return (
    <ModuleShell
      breadcrumbs={[{ label: t("book.title"), onClick: () => navigate(TAB_PATH.followUps) }, current]}
      title={t("book.title")}
      // En pantalla chica el título y la pestaña ya lo dicen: la descripción empujaría la lista.
      description={compact ? undefined : description}
      actions={ownsRulesAction ? undefined : <FollowUpRulesActions />}
      tabs={tabs}
      tab={tab}
      onTabChange={(id) => navigate(pathTo(id as Customers2Tab))}
      forbidden={forbidden}
    >
      <FollowUpRulesHost />
      {children}
    </ModuleShell>
  );
}
