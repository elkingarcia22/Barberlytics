import type * as React from "react";
import { ArrowRight } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { MetricCard, type MetricTone } from "@/components/charts";
import { Button } from "@/components/ui/button";
import { SectionHeader } from "@/components/utility";
import type { IconName } from "@/icons";
import { PROFILE_TAB_KEYS, type ProfileTab } from "./profileTabs";

/** Abre otra pestaña de la ficha: cada bloque del Resumen lleva a la pestaña de donde sale, con todo el detalle. */
export type SummaryTabLink = (tab: ProfileTab) => void;

/** «Ver en Perfil», a la derecha del título de un bloque del Resumen. */
export function SummarySeeTab({ tab, openTab }: { tab: ProfileTab; openTab: SummaryTabLink }) {
  const t = useAppT();
  return (
    <Button size="sm" variant="ghost" onClick={() => openTab(tab)} data-testid={`profile-summary-see-${tab}`}>
      {t("book.v2.summary.seeIn", { tab: t(PROFILE_TAB_KEYS[tab]) })} <ArrowRight />
    </Button>
  );
}

/** Un bloque del Resumen como los de Métricas: un título liviano (sin línea) y, a su derecha, el camino a su pestaña. */
export function SummarySection({ title, see, openTab, testId, children }: { title: string; see?: ProfileTab; openTab: SummaryTabLink; testId?: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-stack" aria-label={title} data-testid={testId}>
      <SectionHeader title={title} className="border-0 pb-0" actions={see ? <SummarySeeTab tab={see} openTab={openTab} /> : undefined} />
      {children}
    </section>
  );
}

/**
 * Una tarjeta de dato con la forma de las cifras de Métricas (`MetricCard`: acento, icono en su chip, valor y pie) pero
 * con el valor en texto, no en número grande: sirve para una fórmula, una nota o una fecha. Sin dato, el valor se lee
 * apagado.
 */
export function FactCard({ label, value, empty, caption, icon, tone = "brand", className }: { label: string; value: string; empty: string; caption?: string; icon: IconName; tone?: MetricTone; className?: string }) {
  const missing = value.length === 0;
  return (
    <MetricCard
      className={className}
      label={label}
      value={
        <span className={missing ? "block text-sm font-medium tracking-normal text-text-muted" : "line-clamp-2 text-base font-semibold leading-snug tracking-normal"} title={missing ? undefined : value}>
          {missing ? empty : value}
        </span>
      }
      caption={caption}
      icon={icon}
      tone={missing ? "brand" : tone}
    />
  );
}
