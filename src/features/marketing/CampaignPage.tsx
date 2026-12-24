import * as React from "react";
import { useNavigate, useParams, useSearchParams } from "react-router";
import { ArrowLeft } from "@/icons/glyphs/ArrowLeft";
import { Ban } from "@/icons/glyphs/Ban";
import { Repeat } from "@/icons/glyphs/Repeat";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { useCompactViewport } from "@/lib/viewport";
import { ThemaTabs } from "@/components/navigation";
import { describeError } from "@/lib/api";
import { QueryBoundary } from "@/lib/query";
import { useRailConfirm, type RailActionSpec } from "@/components/action-rail";
import { ScreenActions } from "@/components/app-shell";
import { EmptyState, LoadingRegion, SkeletonDetail } from "@/components/feedback";
import { DashboardGrid, ModuleShell, type ModuleShellProps } from "@/components/blocks";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { LOYALTY_PATH, LOYALTY_ROOT } from "@/features/loyalty/loyaltyRoutes";
import { useLoyaltyAccess } from "@/features/loyalty/useLoyaltySettingsAction";
import { CampaignDrawer } from "./CampaignDrawer";
import { CampaignChartDrawer } from "./CampaignChartDrawer";
import { CampaignCouponCard, CampaignDaysChart, CampaignFunnelChart, CampaignResultsCard, CampaignRhythmCard, CampaignSpeedCard, CampaignStagesCard } from "./CampaignCharts";
import { CampaignPeopleTable, type PeopleView } from "./CampaignPeopleTable";
import { CampaignMessage, CampaignNumbers } from "./CampaignSections";
import { CAMPAIGN_PARAM, CAMPAIGN_TABS, parseCampaignTab, tabSlugOf, type CampaignChartDetail, type CampaignTab } from "./campaignPageModel";
import { usePhaseDetail } from "./campaignsCells";
import { PERSON_RESULTS, PHASE_KEYS, PHASE_VARIANT, hasResults, notBookedOf } from "./campaignsModel";
import { useCampaignActions, useCampaignDetail, type CampaignDetail } from "./campaigns";
import { StatusBadge } from "@/components/data-display";

const TAB_KEYS = { data: "campaigns.page.tabData", followUp: "campaigns.page.tabFollowUp" } as const;

/**
 * Fidelización › Campañas › una campaña (`/fidelizacion/campanas/:campaignId`): su página, no un cajón, con dos
 * pestañas (`?vista=seguimiento`). «Datos y métricas» es su tablero: tres cifras arriba y debajo gráficas de formas
 * distintas (embudo, días, resultado, etapa, lo de más, rapidez y cupón), cada una con su cajón, y el mensaje.
 * «Seguimiento» es la tabla de sus personas, una vista por resultado (`&resultado=`). Repetir y cancelar van en la
 * barra de la pantalla. Lo que dicen todas las campañas juntas está en Métricas.
 */
export function CampaignPage() {
  const t = useAppT();
  const navigate = useNavigate();
  const { campaignId = "" } = useParams();
  const allowed = useLoyaltyAccess();
  const detail = useCampaignDetail(allowed && campaignId ? campaignId : null);
  const back = () => navigate(LOYALTY_PATH.campaigns);
  const crumbs = (name: string) => [{ label: t("loyalty.title"), onClick: () => navigate(LOYALTY_ROOT) }, { label: t("loyalty.tab.campaigns"), onClick: back }, name];
  return (
    <QueryBoundary
      query={detail}
      loading={
        <ModuleShell breadcrumbs={crumbs("…")} forbidden={allowed ? undefined : t("loyalty.forbidden")}>
          <LoadingRegion data-testid="campaign-page-loading">
            <SkeletonDetail />
          </LoadingRegion>
        </ModuleShell>
      }
      error={(error, retry) => (
        <ModuleShell breadcrumbs={crumbs("…")}>
          <EmptyState
            icon="send"
            title={t("campaigns.page.notFound")}
            description={describeError(error).description}
            action={
              <div className="flex gap-2">
                <Button variant="outline" onClick={back}>
                  <ArrowLeft /> {t("campaigns.page.back")}
                </Button>
                <Button onClick={retry}>{t("common.retry")}</Button>
              </div>
            }
          />
        </ModuleShell>
      )}
    >
      {(data) => <CampaignView data={data} breadcrumbs={crumbs(data.name)} />}
    </QueryBoundary>
  );
}

function CampaignView({ data, breadcrumbs }: { data: CampaignDetail; breadcrumbs: ModuleShellProps["breadcrumbs"] }) {
  const t = useAppT();
  const phaseDetail = usePhaseDetail();
  const { cancel } = useCampaignActions();
  /** Repetir: el cajón de campaña con los que no reservaron ya marcados. */
  const [repeatFor, setRepeatFor] = React.useState<readonly string[] | null>(null);
  const retry = notBookedOf(data);
  const launched = data.phase === "running" || data.phase === "finished";
  const results = hasResults(data);
  const [params, setParams] = useSearchParams();
  const tab = parseCampaignTab(params.get(CAMPAIGN_PARAM.tab));
  const resultParam = params.get(CAMPAIGN_PARAM.result);
  const peopleView: PeopleView = (PERSON_RESULTS as readonly string[]).includes(resultParam ?? "") ? (resultParam as PeopleView) : "all";
  const [chart, setChart] = React.useState<CampaignChartDetail | null>(null);
  const goTo = (next: CampaignTab, view: PeopleView = "all") =>
    setParams(
      (current) => {
        const out = new URLSearchParams(current);
        if (next === "data") out.delete(CAMPAIGN_PARAM.tab);
        else out.set(CAMPAIGN_PARAM.tab, tabSlugOf(next));
        if (view === "all") out.delete(CAMPAIGN_PARAM.result);
        else out.set(CAMPAIGN_PARAM.result, view);
        return out;
      },
      { replace: true },
    );

  const actions: RailActionSpec[] = [
    ...(data.status !== "cancelled" && data.results.scheduled > 0
      ? [
          {
            id: "cancel",
            label: t("campaigns.cancel"),
            icon: <Ban className="size-5" strokeWidth={2} />,
            scope: ["screen"],
            tone: "danger",
            confirm: { title: t("campaigns.cancelConfirm.title"), description: t("campaigns.cancelConfirm.body", { count: data.results.scheduled }), confirmLabel: t("campaigns.cancel"), cancelLabel: t("campaigns.cancelConfirm.keep") },
            onSelect: () => cancel.mutate(data.id, { onSuccess: () => toast.success(t("campaigns.cancelDone")), onError: (error) => toast.error(describeError(error).description) }),
          } satisfies RailActionSpec,
        ]
      : []),
    ...(launched && retry.length > 0 ? [{ id: "repeat", label: t("campaigns.repeat", { count: retry.length }), icon: <Repeat className="size-5" strokeWidth={2} />, scope: ["screen"], primary: true, onSelect: () => setRepeatFor(retry) } satisfies RailActionSpec] : []),
  ];
  const confirmed = useRailConfirm(actions);
  const compact = useCompactViewport();
  const tabs = CAMPAIGN_TABS.map((id) => ({ id, label: t(TAB_KEYS[id]) }));

  return (
    <ModuleShell
      breadcrumbs={breadcrumbs}
      title={
        <span className="flex flex-wrap items-center gap-3">
          {data.name}
          <StatusBadge vocabulary={PHASE_VARIANT} status={data.phase} label={t(PHASE_KEYS[data.phase])} />
        </span>
      }
      description={`${phaseDetail(data)} · ${t("campaigns.panel.by", { by: data.by })}`}
      // Con pestañas el marco es el de un módulo y quita «Atrás»; una campaña es una ficha: en pantalla chica van dentro.
      tabs={compact ? [] : tabs}
      tab={tab}
      onTabChange={(id) => goTo(id as CampaignTab)}
    >
      <ScreenActions moreLabel={t("action.more")} actions={confirmed.actions} selectedCount={0} onClearSelection={() => undefined} isBlocked={repeatFor !== null || chart !== null || cancel.isPending} />
      {confirmed.dialog}
      {compact && <ThemaTabs className="mb-stack" variant="page" fitContent tabs={tabs} activeTabId={tab} onTabChange={(id) => goTo(id as CampaignTab)} />}
      <div className="flex flex-col gap-section pb-section" data-testid="campaign-page">
        {tab === "data" ? (
          <>
            <div className="flex flex-col gap-stack">
              <CampaignNumbers data={data} />
              {data.phase === "running" && (
                <Text size="sm" tone="muted" data-testid="campaign-measuring">
                  {t("campaigns.panel.measuring", { day: data.windowDay })}
                </Text>
              )}
            </div>
            {results && <CampaignDashboard data={data} onDetail={setChart} />}
            <CampaignMessage data={data} />
          </>
        ) : (
          <CampaignPeopleTable data={data} view={peopleView} onViewChange={(view) => goTo("followUp", view)} />
        )}
      </div>
      <CampaignChartDrawer
        data={data}
        detail={chart}
        onClose={() => setChart(null)}
        onFollowUp={(result) => {
          setChart(null);
          goTo("followUp", result ?? "all");
        }}
      />
      {repeatFor && <CampaignDrawer initialSelected={repeatFor} onClose={() => setRepeatFor(null)} />}
    </ModuleShell>
  );
}

/** El tablero de una campaña que ya salió: tres filas, cada tarjeta con una forma distinta a la de al lado. */
function CampaignDashboard({ data, onDetail }: { data: CampaignDetail; onDetail: (detail: CampaignChartDetail) => void }) {
  const showDays = data.days.length > 0;
  return (
    <div className="flex flex-col gap-stack" data-testid="campaign-dashboard">
      <DashboardGrid>
        <CampaignFunnelChart data={data} onDetail={onDetail} className={showDays ? "lg:col-span-5" : "lg:col-span-12"} />
        {showDays && <CampaignDaysChart data={data} onDetail={onDetail} className="lg:col-span-7" />}
      </DashboardGrid>
      <DashboardGrid className="md:grid-cols-2">
        <CampaignResultsCard data={data} onDetail={onDetail} className="lg:col-span-4" />
        <CampaignStagesCard data={data} onDetail={onDetail} className="lg:col-span-4" />
        <CampaignRhythmCard data={data} onDetail={onDetail} className="md:col-span-2 lg:col-span-4" />
      </DashboardGrid>
      <DashboardGrid>
        <CampaignSpeedCard data={data} onDetail={onDetail} className={data.couponCode ? "lg:col-span-7" : "lg:col-span-12"} />
        {data.couponCode && <CampaignCouponCard data={data} onDetail={onDetail} className="lg:col-span-5" />}
      </DashboardGrid>
    </div>
  );
}
