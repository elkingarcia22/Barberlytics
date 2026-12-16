import * as React from "react";
import { useNavigate, useParams } from "react-router";
import { ArrowLeft, Ban, Repeat } from "lucide-react";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { describeError } from "@/lib/api";
import { QueryBoundary } from "@/lib/query";
import type { RailActionSpec } from "@/components/action-rail";
import { ScreenActions, ShellHeaderSlot } from "@/components/app-shell";
import { EmptyState, LoadingRegion, SkeletonDetail } from "@/components/feedback";
import { Breadcrumbs } from "@/components/navigation";
import { Text } from "@/components/typography";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/utility";
import { LOYALTY_PATH, LOYALTY_ROOT } from "@/features/loyalty/loyaltyRoutes";
import { useLoyaltyAccess } from "@/features/loyalty/useLoyaltySettingsAction";
import { CampaignDrawer } from "./CampaignDrawer";
import { CampaignPeopleTable } from "./CampaignPeopleTable";
import { CampaignDays, CampaignExtra, CampaignFunnel, CampaignMessage, CampaignNumbers } from "./CampaignSections";
import { usePhaseDetail } from "./campaignsCells";
import { PHASE_KEYS, PHASE_VARIANT, hasResults, notBookedOf } from "./campaignsModel";
import { useCampaignActions, useCampaignDetail, type CampaignDetail } from "./campaigns";

/**
 * Fidelización › Campañas › una campaña (`/fidelizacion/campanas/:campaignId`): su página, no un cajón. Arriba sus
 * tres cifras; debajo cómo le fue (de los elegidos a los que pagaron) y sus reservas día por día, si trajo gente de
 * más, el mensaje y, al final, la tabla de sus personas. Repetir y cancelar van en la barra de la pantalla.
 * Lo que dicen todas las campañas juntas está en Métricas.
 */
export function CampaignPage() {
  const t = useAppT();
  const navigate = useNavigate();
  const { campaignId = "" } = useParams();
  const allowed = useLoyaltyAccess();
  const detail = useCampaignDetail(allowed && campaignId ? campaignId : null);
  const back = () => navigate(LOYALTY_PATH.campaigns);
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ShellHeaderSlot>
        <Breadcrumbs items={[{ label: t("loyalty.title"), onClick: () => navigate(LOYALTY_ROOT) }, { label: t("loyalty.tab.campaigns"), onClick: back }, detail.data?.name ?? "…"]} />
      </ShellHeaderSlot>
      {!allowed ? (
        <EmptyState icon="lock" title={t("loyalty.forbidden")} />
      ) : (
        <QueryBoundary
          query={detail}
          loading={
            <LoadingRegion data-testid="campaign-page-loading">
              <SkeletonDetail />
            </LoadingRegion>
          }
          error={(error, retry) => (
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
          )}
        >
          {(data) => <CampaignView data={data} />}
        </QueryBoundary>
      )}
    </div>
  );
}

function CampaignView({ data }: { data: CampaignDetail }) {
  const t = useAppT();
  const phaseDetail = usePhaseDetail();
  const { cancel } = useCampaignActions();
  /** Repetir: el cajón de campaña con los que no reservaron ya marcados. */
  const [repeatFor, setRepeatFor] = React.useState<readonly string[] | null>(null);
  const retry = notBookedOf(data);
  const launched = data.phase === "running" || data.phase === "finished";
  const results = hasResults(data);
  const showDays = results && data.days.length > 0;

  const actions: RailActionSpec[] = [
    ...(data.status !== "cancelled" && data.results.scheduled > 0
      ? [
          {
            id: "cancel",
            label: t("campaigns.cancel"),
            icon: <Ban className="size-5" strokeWidth={2} />,
            scope: ["screen"],
            tone: "danger",
            onSelect: () => cancel.mutate(data.id, { onSuccess: () => toast.success(t("campaigns.cancelDone")), onError: (error) => toast.error(describeError(error).description) }),
          } satisfies RailActionSpec,
        ]
      : []),
    ...(launched && retry.length > 0 ? [{ id: "repeat", label: t("campaigns.repeat", { count: retry.length }), icon: <Repeat className="size-5" strokeWidth={2} />, scope: ["screen"], primary: true, onSelect: () => setRepeatFor(retry) } satisfies RailActionSpec] : []),
  ];

  return (
    <>
      <PageHeader
        title={
          <span className="flex flex-wrap items-center gap-3">
            {data.name}
            <Badge variant={PHASE_VARIANT[data.phase]}>{t(PHASE_KEYS[data.phase])}</Badge>
          </span>
        }
        description={`${phaseDetail(data)} · ${t("campaigns.panel.by", { by: data.by })}`}
      />
      <ScreenActions moreLabel={t("action.more")} actions={actions} selectedCount={0} onClearSelection={() => undefined} isBlocked={repeatFor !== null || cancel.isPending} />
      <div className="flex flex-col gap-section pb-section" data-testid="campaign-page">
        <div className="flex flex-col gap-stack">
          <CampaignNumbers data={data} />
          {data.phase === "running" && (
            <Text size="sm" tone="muted" data-testid="campaign-measuring">
              {t("campaigns.panel.measuring", { day: data.windowDay })}
            </Text>
          )}
        </div>
        {results && (
          <div className="grid grid-cols-1 gap-stack lg:grid-cols-12">
            <CampaignFunnel data={data} className={showDays ? "lg:col-span-5" : "lg:col-span-12"} />
            {showDays && <CampaignDays data={data} className="lg:col-span-7" />}
          </div>
        )}
        <div className="grid grid-cols-1 gap-stack lg:grid-cols-12">
          {results && <CampaignExtra data={data} className="lg:col-span-5" />}
          <CampaignMessage data={data} className={results ? "lg:col-span-7" : "lg:col-span-12"} />
        </div>
        <CampaignPeopleTable data={data} />
      </div>
      {repeatFor && <CampaignDrawer initialSelected={repeatFor} onClose={() => setRepeatFor(null)} />}
    </>
  );
}
