import * as React from "react";
import { useSearchParams } from "react-router";
import { Send } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { QueryBoundary } from "@/lib/query";
import type { RailActionSpec } from "@/components/action-rail";
import { ScreenActions } from "@/components/app-shell";
import { DataListBlock } from "@/components/blocks";
import { ListItem } from "@/components/data-display/ListItem";
import { EmptyState, LoadingRegion, SkeletonTable } from "@/components/feedback";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LoyaltyShell } from "@/features/loyalty/LoyaltyHeader";
import { useLoyaltySettingsAction } from "@/features/loyalty/useLoyaltySettingsAction";
import { CampaignDrawer } from "./CampaignDrawer";
import { CampaignPanel } from "./CampaignPanel";
import { CampaignsInsights } from "./CampaignsInsights";
import { CampaignsOverviewCards, CampaignsOverviewSkeleton } from "./CampaignsOverviewCards";
import { useCampaignsTable } from "./campaignsCells";
import { CAMPAIGN_VIEWS, PHASE_KEYS, PHASE_VARIANT, VIEW_KEYS, inView, parseView, sortCampaigns } from "./campaignsModel";
import { useCampaigns, type Campaign } from "./campaigns";

const VIEW_PARAM = "vista";
/** `?campana=<id>`: el panel de esa campaña abierto, para compartirlo o volver a él. */
const OPEN_PARAM = "campana";
const PAGE_SIZE = 20;

/**
 * Fidelización › Campañas (docs/FIDELIZACION.md): arriba lo que dejaron las campañas que ya salieron (mensajes,
 * reservas, lo cobrado y el retorno) y «Lo que funcionó» (por etapa, con o sin cupón, y lo que volvió de más), debajo
 * la tabla con sus vistas —en curso, programadas, terminadas, canceladas— y, al abrir una, su panel con el embudo, las
 * reservas día por día y cada persona. Solo el dueño y el administrador la ven.
 */
export function CampaignsPage() {
  const t = useAppT();
  return (
    <LoyaltyShell tab="campaigns" description={t("campaigns.hint")} ownsActions>
      <CampaignsSection />
    </LoyaltyShell>
  );
}

function CampaignsSection() {
  const t = useAppT();
  const campaigns = useCampaigns();
  const [params, setParams] = useSearchParams();
  const [creating, setCreating] = React.useState(false);
  /** Repetir una campaña: con estos clientes ya marcados. */
  const [repeatFor, setRepeatFor] = React.useState<readonly string[] | null>(null);
  const openId = params.get(OPEN_PARAM);

  const setParam = (key: string, value: string | null) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (value === null) next.delete(key);
        else next.set(key, value);
        return next;
      },
      { replace: true },
    );

  const settingsAction = useLoyaltySettingsAction("momentos");
  // Una sola barra: la de la pantalla lleva también «Configurar».
  const actions: RailActionSpec[] = [{ id: "new", label: t("campaigns.new"), icon: <Send className="size-5" strokeWidth={2} />, scope: ["screen"], onSelect: () => setCreating(true) }, ...(settingsAction ? [settingsAction] : [])];
  const drawerOpen = creating || repeatFor !== null;

  return (
    <>
      <QueryBoundary
        query={campaigns}
        loading={
          <div className="flex flex-col" data-testid="campaigns-loading">
            <CampaignsOverviewSkeleton />
            <LoadingRegion>
              <SkeletonTable rows={8} columns={6} avatar={false} />
            </LoadingRegion>
          </div>
        }
      >
        {(data) =>
          data.items.length === 0 ? (
            <EmptyState icon="send" title={t("campaigns.emptyTitle")} description={t("campaigns.emptyHint")} action={<Button onClick={() => setCreating(true)}>{t("campaigns.new")}</Button>} />
          ) : (
            <>
              <CampaignsOverviewCards items={data.items} />
              <CampaignsInsights />
              <CampaignsTable items={data.items} view={parseView(params.get(VIEW_PARAM))} onView={(view) => setParam(VIEW_PARAM, view === "all" ? null : view)} onOpen={(id) => setParam(OPEN_PARAM, id)} />
            </>
          )
        }
      </QueryBoundary>
      <ScreenActions moreLabel={t("action.more")} actions={actions} selectedCount={0} onClearSelection={() => undefined} isBlocked={drawerOpen || openId !== null} />
      <CampaignPanel
        id={openId}
        onClose={() => setParam(OPEN_PARAM, null)}
        onRepeat={(ids) => {
          setParam(OPEN_PARAM, null);
          setRepeatFor(ids);
        }}
      />
      {drawerOpen && (
        <CampaignDrawer
          initialSelected={repeatFor ?? undefined}
          onClose={() => {
            setCreating(false);
            setRepeatFor(null);
          }}
        />
      )}
    </>
  );
}

interface CampaignsTableProps {
  items: readonly Campaign[];
  view: (typeof CAMPAIGN_VIEWS)[number];
  onView: (view: (typeof CAMPAIGN_VIEWS)[number]) => void;
  onOpen: (id: string) => void;
}

function CampaignsTable({ items, view, onView, onOpen }: CampaignsTableProps) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const rows = sortCampaigns(items.filter((item) => inView(item, view)));
  const { columns, cells } = useCampaignsTable({ onOpen: (item) => onOpen(item.id) });
  const views = CAMPAIGN_VIEWS.map((id) => ({ id, label: t(VIEW_KEYS[id]), count: items.filter((item) => inView(item, id)).length })).filter((item) => item.id === "all" || item.id === view || item.count > 0);

  return (
    <section aria-label={t("campaigns.tableTitle")} className="mb-section flex flex-col gap-stack" data-testid="campaigns-list">
      <DataListBlock
        tableId="clientes-campanas"
        title={t("campaigns.tableTitle")}
        views={views}
        view={view}
        onViewChange={(id) => onView(parseView(id))}
        viewsLabel={t("campaigns.viewsLabel")}
        noun={t("campaigns.noun")}
        gender="f"
        rows={rows}
        columns={columns}
        cells={cells}
        getRowId={(item) => item.id}
        getRowLabel={(item) => item.name}
        searchBy={(item) => `${item.name} · ${item.body} · ${item.couponCode ?? ""}`}
        searchPlaceholder={t("campaigns.search")}
        pageSize={PAGE_SIZE}
        emptyState={<p className="py-6 text-center text-sm text-text-muted">{t("campaigns.emptyView")}</p>}
        renderListItem={(item) => (
          <ListItem
            title={
              <button type="button" onClick={() => onOpen(item.id)} className="truncate text-left hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
                {item.name}
              </button>
            }
            description={t("campaigns.row.mobile", { sent: formatNumber(item.results.sent), booked: formatNumber(item.results.bookedClients) })}
            actions={<Badge variant={PHASE_VARIANT[item.phase]}>{t(PHASE_KEYS[item.phase])}</Badge>}
          />
        )}
      />
    </section>
  );
}
