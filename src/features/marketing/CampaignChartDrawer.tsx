import * as React from "react";
import { ArrowRight } from "@/icons/glyphs/ArrowRight";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { ListItemGroup } from "@/components/data-display/ListItem";
import { DrawerShell } from "@/components/overlays";
import { Button } from "@/components/ui/button";
import { STAGE_KEYS } from "@/features/customers2/bookModel";
import { DetailTabs, type DetailTab } from "@/features/loyalty/summary/OpinionDetails";
import { CampaignPersonItem } from "./CampaignPeopleTable";
import {
  FUNNEL_KEYS,
  REPLY_SPEEDS,
  SPEED_KEYS,
  peopleInStage,
  peopleInStep,
  peopleOnDay,
  peopleOnSide,
  peopleWithCoupon,
  peopleWithResult,
  peopleWithSpeed,
  stagesOf,
  type CampaignChartDetail,
} from "./campaignPageModel";
import { PERSON_KEYS, PERSON_RESULTS, funnelOf, type PersonResult } from "./campaignsModel";
import type { CampaignDetail, CampaignRecipient } from "./campaigns";

const TITLE_KEYS: Readonly<Record<CampaignChartDetail["kind"], AppMessageKey>> = {
  step: "campaigns.funnel.title",
  day: "campaigns.days.title",
  result: "campaigns.results.title",
  stage: "campaigns.stages.title",
  rhythm: "campaigns.extra.title",
  speed: "campaigns.speed.title",
  coupon: "campaigns.coupon.titlePlain",
};

interface CampaignChartDrawerProps {
  data: CampaignDetail;
  detail: CampaignChartDetail | null;
  onClose: () => void;
  /** «Ver en Seguimiento»: la tabla de personas, en la vista del resultado si se abrió uno. */
  onFollowUp: (result: PersonResult | null) => void;
}

/**
 * El cajón de una gráfica de la campaña: una pestaña por parte (el paso del embudo, el día, el resultado, la etapa…),
 * con las personas que hay detrás; cada una abre su ficha. Al pie, el camino a Seguimiento.
 */
export function CampaignChartDrawer({ data, detail, onClose, onFollowUp }: CampaignChartDrawerProps) {
  const t = useAppT();
  const [seen, setSeen] = React.useState(detail);
  const [tab, setTab] = React.useState<string | null>(detail?.tab ?? null);
  if (detail !== seen) {
    setSeen(detail);
    setTab(detail?.tab ?? null);
  }
  const tabsOf = useChartTabs();
  const tabs = detail ? tabsOf(data, detail.kind) : [];
  const shown = tabs.filter((item) => item.count > 0);
  const current = shown.find((item) => item.id === tab) ?? shown[0];
  const result = detail?.kind === "result" && current ? (current.id as PersonResult) : null;
  return (
    <DrawerShell
      open={detail !== null}
      onOpenChange={(open) => !open && onClose()}
      title={detail ? t(TITLE_KEYS[detail.kind], { code: data.couponCode ?? "" }) : undefined}
      description={data.name}
      size="lg"
      actions={
        <Button variant="outline" onClick={() => onFollowUp(result)} data-testid="campaign-detail-followup">
          {t("campaigns.page.toFollowUp")} <ArrowRight />
        </Button>
      }
    >
      {detail && (
        <div data-testid={`campaign-detail-${detail.kind}`}>
          <DetailTabs tabs={tabs} tab={tab} onTab={setTab} empty={t("campaigns.people.none")} />
        </div>
      )}
    </DrawerShell>
  );
}

function People({ people, testId }: { people: readonly CampaignRecipient[]; testId: string }) {
  return (
    <ListItemGroup data-testid={testId}>
      {people.map((person) => (
        <CampaignPersonItem key={person.clientId} person={person} />
      ))}
    </ListItemGroup>
  );
}

/** Las pestañas de cada gráfica, en el orden de la gráfica. */
function useChartTabs(): (data: CampaignDetail, kind: CampaignChartDetail["kind"]) => DetailTab[] {
  const t = useAppT();
  return (data, kind) => {
  const tabOf = (id: string, label: string, people: readonly CampaignRecipient[]): DetailTab => ({ id, label, count: people.length, body: <People people={people} testId={`campaign-detail-tab-${id}`} /> });
  switch (kind) {
    case "step":
      return funnelOf(data).map((step) => tabOf(step.id, t(FUNNEL_KEYS[step.id]), peopleInStep(data.people, step.id)));
    case "day":
      return data.days.filter((day) => day.booked > 0).map((day) => tabOf(String(day.day), t("campaigns.days.label", { day: day.day }), peopleOnDay(data, day.day)));
    case "result":
      return PERSON_RESULTS.map((result) => tabOf(result, t(PERSON_KEYS[result]), peopleWithResult(data.people, result)));
    case "stage":
      return stagesOf(data.people).map((row) => tabOf(row.stage, t(STAGE_KEYS[row.stage]), peopleInStage(data.people, row.stage)));
    case "rhythm":
      return [tabOf("notDue", t("campaigns.ins.notDue"), peopleOnSide(data.people, "notDue")), tabOf("due", t("campaigns.ins.due"), peopleOnSide(data.people, "due"))];
    case "speed":
      return REPLY_SPEEDS.map((speed) => tabOf(speed, t(SPEED_KEYS[speed]), peopleWithSpeed(data.people, speed)));
    case "coupon":
      return [tabOf("with", t("campaigns.coupon.with"), peopleWithCoupon(data.people, "with")), tabOf("without", t("campaigns.coupon.without"), peopleWithCoupon(data.people, "without"))];
  }
  };
}
