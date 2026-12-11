import * as React from "react";
import { useNavigate } from "react-router";
import { Ban, Filter, MessageSquareText, Repeat, Sparkles, Users } from "lucide-react";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { describeError } from "@/lib/api";
import { Chip } from "@/components/ai-interaction";
import { BarChart } from "@/components/charts";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { DrawerSection, DrawerShell } from "@/components/overlays";
import { Text } from "@/components/typography";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { useMoney } from "@/features/calendar/calendarFormat";
import { usePhaseDetail } from "./campaignsCells";
import { PERSON_KEYS, PERSON_RESULTS, PERSON_VARIANT, PHASE_KEYS, countByResult, funnelOf, notBookedOf, pct, personResultOf, rhythmSplitOf, type FunnelStep, type PersonResult } from "./campaignsModel";
import { useCampaignActions, useCampaignDetail, type CampaignDetail, type CampaignRecipient } from "./campaigns";

const SHORT: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" };
const FUNNEL_KEYS = { chosen: "campaigns.funnel.chosen", delivered: "campaigns.funnel.delivered", replied: "campaigns.funnel.replied", booked: "campaigns.funnel.booked", paid: "campaigns.funnel.paid" } as const;
const FUNNEL_OF_KEYS = { chosen: null, delivered: "campaigns.funnel.ofChosen", replied: "campaigns.funnel.ofDelivered", booked: "campaigns.funnel.ofDelivered", paid: "campaigns.funnel.ofBooked" } as const;
const CHART_HEIGHT = 180;

export interface CampaignPanelProps {
  /** La campaña abierta; `null` cierra el panel. */
  id: string | null;
  onClose: () => void;
  /** Volver a escribirles a estos clientes: abre el cajón de campaña con ellos marcados. */
  onRepeat: (clientIds: readonly string[]) => void;
}

/**
 * El panel de una campaña: cómo le fue (el embudo de elegidos a los que vinieron y pagaron), las reservas día por
 * día de su ventana de 14, cada persona con lo que pasó y el mensaje que salió. Desde aquí se repite con los que no
 * reservaron o se cancela lo que falta por salir.
 */
export function CampaignPanel({ id, onClose, onRepeat }: CampaignPanelProps) {
  const t = useAppT();
  const detail = useCampaignDetail(id);
  const { cancel } = useCampaignActions();
  const phaseDetail = usePhaseDetail();
  const data = detail.data;
  const retry = data ? notBookedOf(data) : [];
  const launched = data !== undefined && (data.phase === "running" || data.phase === "finished");

  const footer = data ? (
    <>
      {data.status !== "cancelled" && data.results.scheduled > 0 && (
        <Button
          variant="outline"
          disabled={cancel.isPending}
          onClick={() => cancel.mutate(data.id, { onSuccess: () => toast.success(t("campaigns.cancelDone")), onError: (error) => toast.error(describeError(error).description) })}
          data-testid="campaign-cancel"
        >
          <Ban /> {t("campaigns.cancel")}
        </Button>
      )}
      {launched && retry.length > 0 && (
        <Button onClick={() => onRepeat(retry)} data-testid="campaign-repeat">
          <Repeat /> {t("campaigns.repeat", { count: retry.length })}
        </Button>
      )}
    </>
  ) : null;

  return (
    <DrawerShell
      open={id !== null}
      onOpenChange={(open) => !open && onClose()}
      size="lg"
      title={data?.name ?? t("campaigns.panel.loading")}
      description={data ? `${t(PHASE_KEYS[data.phase])} · ${phaseDetail(data)} · ${t("campaigns.panel.by", { by: data.by })}` : undefined}
      actions={footer}
    >
      {detail.isPending || !data ? (
        <div className="space-y-3" data-testid="campaign-panel-loading">
          <Skeleton className="h-48 w-full rounded-xl" />
          <Skeleton className="h-40 w-full rounded-xl" />
        </div>
      ) : (
        <div className="space-y-3" data-testid="campaign-panel">
          {data.phase === "running" && (
            <Text size="sm" tone="muted" data-testid="campaign-measuring">
              {t("campaigns.panel.measuring", { day: data.windowDay })}
            </Text>
          )}
          {data.phase !== "scheduled" && <CampaignFunnel data={data} />}
          {data.phase !== "scheduled" && data.results.sent > 0 && <CampaignExtra data={data} />}
          {data.phase !== "scheduled" && data.days.length > 0 && <CampaignDays data={data} />}
          <CampaignPeople data={data} />
          <CampaignMessage data={data} />
        </div>
      )}
    </DrawerShell>
  );
}

function CampaignFunnel({ data }: { data: CampaignDetail }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const steps = funnelOf(data);
  const top = steps[0].value;
  const excluded = Object.entries(data.excluded).filter(([, count]) => count > 0);
  const stepHint = (step: FunnelStep) => {
    if (step.id === "chosen") return excluded.length > 0 ? t("campaigns.funnel.excluded", { count: formatNumber(top - data.recipients), why: excluded.map(([key, count]) => `${formatNumber(count)} ${t(`campaigns.excluded.${key}` as "campaigns.excluded.noConsent").toLowerCase()}`).join(", ") }) : null;
    const key = FUNNEL_OF_KEYS[step.id];
    return key ? t(key, { pct: pct(step.value, step.of) }) : null;
  };
  return (
    <DrawerSection icon={Filter} tone="brand" title={t("campaigns.funnel.title")} hint={t("campaigns.funnel.hint")}>
      <ol className="space-y-3" data-testid="campaign-funnel">
        {steps.map((step) => (
          <li key={step.id} className="space-y-1" data-step={step.id}>
            <div className="flex items-baseline justify-between gap-3">
              <Text as="span" size="sm" weight="medium">
                {t(FUNNEL_KEYS[step.id])}
              </Text>
              <Text as="span" size="sm" weight="semibold" tabular>
                {formatNumber(step.value)}
              </Text>
            </div>
            <Progress value={pct(step.value, top)} color={step.id === "booked" || step.id === "paid" ? "success" : "primary"} aria-label={`${t(FUNNEL_KEYS[step.id])}: ${formatNumber(step.value)}`} />
            {stepHint(step) && (
              <Text as="p" size="xs" tone="muted">
                {stepHint(step)}
              </Text>
            )}
          </li>
        ))}
      </ol>
    </DrawerSection>
  );
}

/** ¿Las trajo la campaña? Les tocaba volver frente a no les tocaba: lo de los segundos es lo que volvió de más. */
function CampaignExtra({ data }: { data: CampaignDetail }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const split = rhythmSplitOf(data.people);
  const rows = [
    { id: "due", label: t("campaigns.ins.due"), side: split.due },
    { id: "notDue", label: t("campaigns.ins.notDue"), side: split.notDue },
  ];
  return (
    <DrawerSection icon={Sparkles} tone="positive" title={t("campaigns.extra.title")} badge={t("campaigns.extra.badge", { count: formatNumber(split.notDue.booked) })} hint={t("campaigns.extra.hint")}>
      <div className="space-y-3" data-testid="campaign-extra">
        {rows.map((row) => (
          <div key={row.id} className="space-y-1">
            <div className="flex items-baseline justify-between gap-3">
              <Text as="span" size="sm">
                {row.label}
              </Text>
              <Text as="span" size="sm" weight="semibold" tabular>
                {t("campaigns.ins.rate", { pct: pct(row.side.booked, row.side.delivered), booked: formatNumber(row.side.booked), delivered: formatNumber(row.side.delivered) })}
              </Text>
            </div>
            <Progress value={pct(row.side.booked, row.side.delivered)} color={row.id === "notDue" ? "success" : "primary"} aria-label={`${row.label}: ${pct(row.side.booked, row.side.delivered)} %`} />
          </div>
        ))}
        <Text as="p" size="xs" tone="muted">
          {t("campaigns.extra.verdict", { extra: formatNumber(split.notDue.booked), due: formatNumber(split.due.booked) })}
        </Text>
      </div>
    </DrawerSection>
  );
}

function CampaignDays({ data }: { data: CampaignDetail }) {
  const t = useAppT();
  const chart = data.days.map((day) => ({ label: t("campaigns.days.label", { day: day.day }), value: day.booked }));
  return (
    <BarChart
      title={t("campaigns.days.title")}
      description={t("campaigns.days.hint")}
      data={chart}
      seriesName={t("campaigns.days.series")}
      height={CHART_HEIGHT}
      empty={chart.every((row) => row.value === 0)}
      // Son personas: el eje no lleva medios.
      onChartReady={(instance) => instance.setOption({ yAxis: { minInterval: 1 } })}
    />
  );
}

function CampaignPeople({ data }: { data: CampaignDetail }) {
  const t = useAppT();
  const navigate = useNavigate();
  const formatMoney = useMoney();
  const { formatDate, formatNumber } = useLocale();
  const [shown, setShown] = React.useState<PersonResult | null>(null);
  const counts = countByResult(data.people);
  const people = data.people.filter((person) => shown === null || personResultOf(person) === shown).sort((a, b) => PERSON_RESULTS.indexOf(personResultOf(a)) - PERSON_RESULTS.indexOf(personResultOf(b)));

  const detailOf = (person: CampaignRecipient): string | null => {
    const result = personResultOf(person);
    if (result === "failed") return person.failReason;
    const parts = [
      person.reply ? `«${person.reply}»` : null,
      person.bookedAt ? t("campaigns.person.bookedOn", { date: formatDate(new Date(person.bookedAt), SHORT) }) : null,
      person.paid && person.revenue > 0 ? formatMoney(person.revenue) : null,
      person.couponUsed ? t("campaigns.person.coupon") : null,
      person.bookedAt ? (person.due ? t("campaigns.person.wasDue") : t("campaigns.person.extra")) : null,
    ];
    return parts.filter(Boolean).join(" · ") || null;
  };

  return (
    <DrawerSection icon={Users} tone="neutral" title={t("campaigns.people.title")} badge={formatNumber(data.people.length)} hint={t("campaigns.people.hint")}>
      <div className="mb-3 flex flex-wrap gap-1.5" role="group" aria-label={t("campaigns.people.filter")}>
        <Chip size="sm" label={t("campaigns.people.all")} count={data.people.length} selected={shown === null} onClick={() => setShown(null)} />
        {PERSON_RESULTS.filter((result) => (counts.get(result) ?? 0) > 0).map((result) => (
          <Chip key={result} size="sm" label={t(PERSON_KEYS[result])} count={counts.get(result)} selected={shown === result} onClick={() => setShown(shown === result ? null : result)} />
        ))}
      </div>
      <ListItemGroup data-testid="campaign-people">
        {people.map((person) => {
          const result = personResultOf(person);
          return (
            <ListItem
              key={person.clientId}
              size="sm"
              leading={<CustomerAvatar name={person.name} avatarUrl={person.avatarUrl} />}
              title={person.name}
              description={detailOf(person) ?? undefined}
              meta={<Badge variant={PERSON_VARIANT[result]}>{t(PERSON_KEYS[result])}</Badge>}
              onClick={() => navigate(`/clientes/${person.clientId}`)}
            />
          );
        })}
      </ListItemGroup>
    </DrawerSection>
  );
}

function CampaignMessage({ data }: { data: CampaignDetail }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const usd = (amount: number) => formatNumber(amount, { style: "currency", currency: "USD", minimumFractionDigits: 2 });
  return (
    <DrawerSection icon={MessageSquareText} tone="neutral" title={t("campaigns.message.title")} hint={t("campaigns.message.hint")}>
      <Text size="sm" className="whitespace-pre-line rounded-xl bg-surface-subtle p-3">
        {data.body}
      </Text>
      <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
        <div>
          <dt className="text-xs text-text-muted">{t("campaigns.message.coupon")}</dt>
          <dd className="font-medium">{data.couponCode ? t("campaigns.message.couponUses", { code: data.couponCode, count: formatNumber(data.results.couponUses) }) : t("campaigns.message.noCoupon")}</dd>
        </div>
        <div>
          <dt className="text-xs text-text-muted">{t("campaigns.message.cost")}</dt>
          <dd className="font-medium tabular-nums">{usd(data.results.cost)}</dd>
        </div>
      </dl>
    </DrawerSection>
  );
}
