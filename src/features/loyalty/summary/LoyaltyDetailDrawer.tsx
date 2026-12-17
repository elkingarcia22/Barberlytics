import * as React from "react";
import { useNavigate } from "react-router";
import { ArrowRight } from "@/icons/glyphs/ArrowRight";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { Button } from "@/components/ui/button";
import { PARAM, paramValue } from "@/features/customers2/bookModel";
import { SatisfactionDrawer, type SatisfactionDrawerPage } from "@/features/customers2/satisfaction/SatisfactionDrawer";
import type { ClientSatisfaction, ClientTrend } from "@/features/customers2/satisfaction/clientSatisfaction";
import { THEME_KEYS } from "@/features/customers2/satisfaction/satisfactionLabels";
import { SATISFACTION_PARAM } from "@/features/customers2/satisfaction/satisfactionModel";
import type { RecoveryStatus, SatisfactionResponse, SatisfactionTheme } from "@/features/customers2/satisfaction/satisfactionTypes";
import type { MomentGoalId, MomentImpact, PromoAnswer, TouchKind, TouchSummary, TouchedClient } from "@/features/customers2/touches";
import { RESULTS_PARAM } from "@/features/customers2/followUpResultsModel";
import { BroughtDetail, PromoDetail, StagesDetail } from "./BroughtDetails";
import { ClientsDetail, NpsDetail, OpinionMonthDetail, RecoveryDetail, SentimentDetail, StarsDetail, ThemeDetail, type OpenInside } from "./OpinionDetails";
import type { Campaign, CampaignInsights } from "@/features/marketing/campaigns";
import { LOYALTY_PATH, campaignPath } from "../loyaltyRoutes";
import { CampaignStagesDetail, CampaignsDetail } from "./CampaignsDetail";
import { rankedCampaignsOf, type CampaignStage } from "./campaignsSummaryModel";
import { MomentDetail } from "./MomentDetail";
import { loyaltyMomentsOf } from "./momentsModel";
import { KIND_GO_KEYS, KIND_PATH } from "./summaryKinds";
import { TOUCH_KINDS, broughtVisitsOf, monthDate, monthKeyOf } from "./summaryModel";

const MONTH_YEAR: Intl.DateTimeFormatOptions = { month: "long", year: "numeric" };

export type NpsView = "promoters" | "passives" | "detractors";

/** Lo que abre cada gráfica o cifra del Resumen; `tab`, en qué pestaña empieza cuando se tocó solo una parte. */
export type LoyaltyDetail =
  | { kind: "opinionMonth"; month: string; tab?: undefined }
  | { kind: "stars"; tab?: undefined }
  | { kind: "nps"; tab?: NpsView }
  | { kind: "sentiment"; tab?: undefined }
  | { kind: "theme"; theme: SatisfactionTheme; tab?: undefined }
  | { kind: "recovery"; tab?: RecoveryStatus }
  | { kind: "clients"; ids?: readonly string[]; tab?: ClientTrend }
  | { kind: "brought"; month: string | null; tab?: TouchKind }
  | { kind: "stages"; tab?: TouchedClient["stage"] }
  | { kind: "promo"; tab?: PromoAnswer }
  | { kind: "moment"; tab?: MomentGoalId }
  | { kind: "campaign"; tab?: string }
  | { kind: "campaignStage"; tab?: CampaignStage };

interface LoyaltyDetailDrawerProps {
  detail: LoyaltyDetail | null;
  /** Las respuestas que se ven en el tablero, con sus filtros. */
  items: readonly SatisfactionResponse[];
  /** Los clientes que las dieron, como en la tarjeta de la clientela. */
  clients: readonly ClientSatisfaction[];
  /** Todas las de la sede: al entrar a un cliente se ve su historial completo, sin los filtros del tablero. */
  history: readonly SatisfactionResponse[];
  touches: TouchSummary;
  /** Lo que dejó cada momento, con los filtros del tablero. */
  moments: readonly MomentImpact[];
  /** Todas las campañas y lo que dicen juntas (no siguen los filtros del tablero). */
  campaigns: readonly Campaign[];
  campaignInsights: CampaignInsights | undefined;
  /** El enlace a Satisfacción con los filtros del tablero y lo que se añada. */
  linkTo: (params?: Record<string, string>) => string;
  readOnly: boolean;
  respondHours: number;
  onClose: () => void;
}

/**
 * El detalle de una gráfica del Resumen: las cifras de lo tocado arriba, lo que hay detrás debajo y, al pie, el camino a
 * la pestaña donde vive todo. Es el cajón de Satisfacción: de una respuesta o un cliente se entra a su página y se
 * vuelve, sin abrir otro encima.
 */
export function LoyaltyDetailDrawer({ detail, items, clients, history, touches, moments, campaigns, campaignInsights, linkTo, readOnly, respondHours, onClose }: LoyaltyDetailDrawerProps) {
  const t = useAppT();
  const navigate = useNavigate();
  const { formatDate } = useLocale();
  const [stack, setStack] = React.useState<SatisfactionDrawerPage[]>([]);
  // Un punto del mapa con un solo cliente abre directo su página; «Volver» lleva a la lista.
  const [seen, setSeen] = React.useState(detail);
  // La pestaña vive aquí y no en el detalle: al volver de un cliente se sigue donde se estaba.
  const [tab, setTab] = React.useState<string | null>(null);
  if (seen !== detail) {
    setSeen(detail);
    setTab(detail?.tab ?? null);
    setStack(detail?.kind === "clients" && detail.ids?.length === 1 ? [{ kind: "client", id: detail.ids[0] }] : []);
  }
  const go = (path: string) => {
    setStack([]);
    onClose();
    navigate(path);
  };
  const inside: OpenInside = { onResponse: (item) => setStack([{ kind: "response", id: item.id }]), onClient: (id) => setStack([{ kind: "client", id }]) };

  const tabs = { tab, onTab: setTab };
  const onProfile = (clientId: string) => go(`/clientes/${clientId}`);
  const groups = { onBarber: (id: string) => go(linkTo({ [SATISFACTION_PARAM.barber]: id })), onService: (service: string) => go(linkTo({ [SATISFACTION_PARAM.service]: service })) };

  const pageOf = (shown: LoyaltyDetail): { title: string; body: React.ReactNode; more?: { label: string; path: string } } => {
    const all = { label: t("loyalty.summary.toSatisfaction"), path: linkTo() };
    switch (shown.kind) {
      case "opinionMonth": {
        const start = monthDate(shown.month);
        const before = monthKeyOf(new Date(start.getFullYear(), start.getMonth() - 1, 1));
        const inMonth = (key: string) => items.filter((item) => monthKeyOf(new Date(item.answeredAt)) === key);
        return { title: t("loyalty.detail.opinionMonth", { month: formatDate(start, MONTH_YEAR) }), body: <OpinionMonthDetail items={inMonth(shown.month)} previous={inMonth(before)} {...inside} {...groups} {...tabs} />, more: all };
      }
      case "stars":
        return {
          title: t("loyalty.detail.stars"),
          body: <StarsDetail items={items} {...inside} {...groups} {...tabs} />,
          more: all,
        };
      case "nps":
        return { title: t("loyalty.detail.nps"), body: <NpsDetail items={items} {...inside} {...tabs} />, more: { ...all, path: linkTo({ [SATISFACTION_PARAM.view]: tab === "promoters" || tab === "passives" ? tab : "detractors" }) } };
      case "sentiment":
        return { title: t("loyalty.health.sentimentTitle"), body: <SentimentDetail items={items} {...inside} {...tabs} onTheme={(theme) => go(linkTo({ [SATISFACTION_PARAM.theme]: theme }))} />, more: all };
      case "theme":
        return { title: t(THEME_KEYS[shown.theme]), body: <ThemeDetail items={items} theme={shown.theme} {...inside} {...tabs} />, more: { ...all, path: linkTo({ [SATISFACTION_PARAM.theme]: shown.theme }) } };
      case "recovery":
        return { title: t("loyalty.dash.recovery"), body: <RecoveryDetail items={items} {...inside} {...tabs} />, more: { ...all, path: linkTo({ [SATISFACTION_PARAM.view]: "attention" }) } };
      case "clients": {
        // Varios en el mismo punto: solo ellos. Uno solo ya se abrió encima, y detrás queda toda la lista.
        const ids = shown.ids && shown.ids.length > 1 ? new Set(shown.ids) : null;
        return { title: t("loyalty.health.title"), body: <ClientsDetail rows={ids ? clients.filter((row) => ids.has(row.clientId)) : clients} samePoint={ids !== null} {...inside} {...tabs} />, more: all };
      }
      case "brought": {
        // El pie lleva a la pestaña de lo que se está viendo: la elegida o, si no trajo nada, la primera que sí.
        const withVisits = TOUCH_KINDS.filter((kind) => broughtVisitsOf(touches, shown.month).some((visit) => visit.kind === kind));
        const current = withVisits.find((kind) => kind === tab) ?? withVisits[0];
        return {
          title: shown.month ? t("loyalty.detail.broughtMonth", { month: formatDate(monthDate(shown.month), MONTH_YEAR) }) : t("loyalty.detail.brought"),
          body: <BroughtDetail touches={touches} month={shown.month} onProfile={onProfile} {...tabs} />,
          more: current ? { label: t(KIND_GO_KEYS[current]), path: KIND_PATH[current] } : undefined,
        };
      }
      case "stages":
        return { title: t("loyalty.all.stagesTitle"), body: <StagesDetail touches={touches} onProfile={onProfile} {...tabs} /> };
      case "moment": {
        // El pie lleva a los casos del momento que se está viendo, en la tabla de Momentos.
        const sent = loyaltyMomentsOf(moments).filter((item) => item.sent > 0);
        const current = sent.find((item) => item.reason === tab) ?? sent[0];
        const params = new URLSearchParams({ vista: "resultados", ...(current ? { [RESULTS_PARAM.reason]: current.reason } : {}) });
        return { title: t("loyalty.detail.moments"), body: <MomentDetail items={moments} {...tabs} />, more: { label: t("loyalty.moments.seeCases"), path: `${LOYALTY_PATH.moments}?${params}` } };
      }
      case "campaign": {
        // El pie lleva a la página de la campaña que se está viendo.
        const current = rankedCampaignsOf(campaigns).find((item) => item.id === tab) ?? rankedCampaignsOf(campaigns)[0];
        return {
          title: t("loyalty.dash.campaignRank"),
          body: <CampaignsDetail items={campaigns} {...tabs} />,
          more: current ? { label: t("loyalty.detail.toCampaign"), path: campaignPath(current.id) } : { label: t("loyalty.dash.toCampaigns"), path: LOYALTY_PATH.campaigns },
        };
      }
      case "campaignStage":
        return {
          title: t("campaigns.ins.stageTitle"),
          body: campaignInsights ? <CampaignStagesDetail insights={campaignInsights} {...tabs} /> : null,
          more: { label: t("loyalty.dash.toCampaigns"), path: LOYALTY_PATH.campaigns },
        };
      case "promo": {
        const answer: PromoAnswer = tab === "ignores" || touches.responds === 0 ? "ignores" : "responds";
        return { title: t("loyalty.all.promoTitle"), body: <PromoDetail touches={touches} onProfile={onProfile} {...tabs} />, more: { label: t("loyalty.all.seeList"), path: `/clientes?${PARAM.promo}=${paramValue("promo", answer)}` } };
      }
    }
  };
  const page = detail ? pageOf(detail) : null;
  const more = page?.more;

  return (
    <SatisfactionDrawer
      stack={stack}
      items={history}
      onNavigate={setStack}
      readOnly={readOnly}
      respondHours={respondHours}
      onClose={onClose}
      root={
        page && detail
          ? {
              title: page.title,
              body: (
                <div className="flex flex-col gap-section" data-testid={`loyalty-detail-${detail.kind}`}>
                  {page.body}
                </div>
              ),
              // Siempre a la vista, como «Ver ficha» en el cliente, y no al final de la lista.
              actions: more ? (
                <Button variant="outline" onClick={() => go(more.path)} data-testid="loyalty-detail-more">
                  {more.label} <ArrowRight />
                </Button>
              ) : undefined,
            }
          : null
      }
    />
  );
}
