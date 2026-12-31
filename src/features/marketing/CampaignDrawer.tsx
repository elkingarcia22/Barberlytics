import * as React from "react";
import { ArrowLeft } from "@/icons/glyphs/ArrowLeft";
import { ArrowRight } from "@/icons/glyphs/ArrowRight";
import { Send } from "@/icons/glyphs/Send";
import { Ticket } from "@/icons/glyphs/Ticket";
import { UserRound } from "@/icons/glyphs/UserRound";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { describeError, isApiError } from "@/lib/api";
import { Field } from "@/components/forms";
import { SingleSelect } from "@/components/forms/SingleSelect";
import { DatePicker, TimePicker } from "@/components/date";
import { Stepper, ThemaTabs } from "@/components/navigation";
import { DrawerShell } from "@/components/overlays";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { branchName } from "@/features/customers/customersUtils";
import { CONDITION_KEYS, REASON_KEYS, STAGE_KEYS } from "@/features/customers2/bookModel";
import { STATUS_KEYS } from "@/features/customers2/followUpResultsModel";
import { useBookQuery, useFollowUpResultsQuery } from "@/features/customers2/queries";
import { useSettingsList } from "@/features/settings/settingsQueries";
import { couponItemSchema } from "@/features/settings/settingsTypes";
import { PanelSwitch } from "@/features/customers2/FollowUpQueueFilters";
import { CampaignPreviewCard, CampaignPreviewSkeleton } from "./CampaignPreviewCard";
import { CampaignRecipientsStep } from "./CampaignRecipientsStep";
import { NO_CRITERIA, hasCriteria, lastCaseByClient, rowsMatching, toggleAll, type AudienceCriteria } from "./campaignAudienceModel";
import { isPastSchedule, scheduleOf } from "./campaignSchedule";
import { useCampaignActions, useCampaignPreview, useCustomerGroups, type CampaignDraft } from "./campaigns";

const MAX_BODY = 600;
const MIN_BODY = 5;
const MIN_NAME = 2;
const PREVIEW_DELAY_MS = 300;
const CLOCK_MS = 30_000;
const NO_COUPON = "none";
/** Las marcas del mensaje van tal cual: `t()` reemplazaría `{nombre}` si no se le pasan. */
const TOKENS = { nombre: "{nombre}", cupon: "{cupon}" };
/** Entre qué horas se puede programar; el servidor corre al horario legal de la sede. */
const SEND_HOURS = { min: "07:00", max: "21:00" } as const;
const DEFAULT_TIME = "10:00";
const STEP = { who: 0, message: 1, send: 2 } as const;
type Step = (typeof STEP)[keyof typeof STEP];

const startOfToday = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
};

export interface CampaignDrawerProps {
  onClose: () => void;
  /** Los marcados en la lista: llegan ya elegidos. */
  initialSelected?: readonly string[];
  /** Los filtros de la lista: llegan puestos y, si no hay marcados, con todos los que cumplen ya elegidos. */
  initialCriteria?: AudienceCriteria;
}

/**
 * Una campaña por WhatsApp en tres pasos: **Quiénes** (la lista de clientes con los filtros de Clientes; se marcan uno
 * a uno o todos los que se ven), **Mensaje** (nombre, texto con {nombre} y {cupon}, cupón) y **Envío** (cuándo y la
 * vista previa, que se calcula sola: a cuántos sí, a quiénes no y por qué, cómo le llega y lo que cuesta).
 */
export function CampaignDrawer({ onClose, initialSelected = [], initialCriteria = NO_CRITERIA }: CampaignDrawerProps) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const book = useBookQuery();
  const results = useFollowUpResultsQuery(true, "all");
  const groups = useCustomerGroups();
  const coupons = useSettingsList("coupons", couponItemSchema);
  const preview = useCampaignPreview();
  const { create } = useCampaignActions();

  const [step, setStep] = React.useState<Step>(STEP.who);
  const [criteria, setCriteria] = React.useState<AudienceCriteria>(initialCriteria);
  const [search, setSearch] = React.useState("");
  const [selected, setSelected] = React.useState<ReadonlySet<string>>(() => new Set(initialSelected));
  const [onlySelected, setOnlySelected] = React.useState(initialSelected.length > 0);

  const rows = React.useMemo(() => book.data?.items ?? [], [book.data]);
  const barbers = book.data?.barbers ?? [];
  const lastCase = React.useMemo(() => lastCaseByClient(results.data?.cases ?? []), [results.data]);
  const conditionRows = React.useMemo(() => rowsMatching(rows, { ...criteria, conditions: null }, lastCase), [rows, criteria, lastCase]);
  const visible = React.useMemo(() => rowsMatching(rows, criteria, lastCase, search), [rows, criteria, lastCase, search]);

  /* Llegó con la lista filtrada y nadie marcado: los que cumplen ya van elegidos (una sola vez, cuando hay datos). */
  const seeded = React.useRef(initialSelected.length > 0 || !hasCriteria(initialCriteria));
  React.useEffect(() => {
    if (seeded.current || book.data === undefined) return;
    seeded.current = true;
    setSelected(new Set(visible.map((row) => row.id)));
  }, [book.data, visible]);

  const criteriaLabel = [
    criteria.stage && t(STAGE_KEYS[criteria.stage]),
    criteria.condition && t(CONDITION_KEYS[criteria.condition]),
    criteria.reason && t(REASON_KEYS[criteria.reason]),
    criteria.followUp && t(STATUS_KEYS[criteria.followUp]),
    criteria.barber && barbers.find((barber) => barber.id === criteria.barber)?.name,
    criteria.branch && branchName(criteria.branch),
  ]
    .filter(Boolean)
    .join(" · ");

  const [ownName, setOwnName] = React.useState<string | null>(null);
  const name = ownName ?? (criteriaLabel || t("campaigns.build.peopleName"));
  const [body, setBody] = React.useState(() => t("campaigns.defaultBody", TOKENS));
  const [coupon, setCoupon] = React.useState<string | null>(null);
  const [when, setWhen] = React.useState<"now" | "later">("now");
  const [scheduleDay, setScheduleDay] = React.useState<Date | undefined>(undefined);
  const [scheduleTime, setScheduleTime] = React.useState(DEFAULT_TIME);
  const scheduleAt = when === "later" ? scheduleOf(scheduleDay, scheduleTime) : null;
  const [now, setNow] = React.useState(() => new Date());
  const isPast = isPastSchedule(scheduleAt, now);
  const [errors, setErrors] = React.useState<Record<string, string>>({});

  // A quien ya se le escribe para que vuelva (Seguimiento) no le llega por defecto; la queja sin resolver, nunca.
  const [includeFollowUp, setIncludeFollowUp] = React.useState(false);
  const clientIds = rows.filter((row) => selected.has(row.id)).map((row) => row.id);
  const draft: CampaignDraft = { clientIds, body: body.trim(), couponCode: coupon, includeFollowUp };
  const draftKey = JSON.stringify(draft);
  const [previewedKey, setPreviewedKey] = React.useState<string | null>(null);
  const fresh = previewedKey === draftKey && preview.data !== undefined;
  const messageReady = name.trim().length >= MIN_NAME && body.trim().length >= MIN_BODY;

  const fieldErrors = (error: unknown) => {
    const fields = isApiError(error) ? error.fieldErrors : undefined;
    if (!fields) {
      toast.error(describeError(error).title, { description: describeError(error).description });
      return;
    }
    setErrors(Object.fromEntries(Object.entries(fields).map(([key, messages]) => [key, messages[0] ?? ""])));
    if (fields.name || fields.body || fields.couponCode) setStep(STEP.message);
  };

  /* En «Envío» la vista previa se pide sola (y otra vez si se vuelve con cambios). */
  const look = React.useEffectEvent((key: string) => {
    setErrors({});
    preview.mutate(JSON.parse(key) as CampaignDraft, { onSuccess: () => setPreviewedKey(key), onError: fieldErrors });
  });
  React.useEffect(() => {
    if (step !== STEP.send || clientIds.length === 0) return;
    const timer = window.setTimeout(() => look(draftKey), PREVIEW_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [step, draftKey, clientIds.length]);

  /* La hora elegida puede vencer con el formulario abierto: el reloj avanza mientras se programa. */
  React.useEffect(() => {
    if (when !== "later") return;
    const timer = window.setInterval(() => setNow(new Date()), CLOCK_MS);
    return () => window.clearInterval(timer);
  }, [when]);

  const send = () => {
    setErrors({});
    // Entre un avance del reloj y otro pudo vencer: se mira otra vez justo antes de mandar.
    const current = new Date();
    if (isPastSchedule(scheduleAt, current)) {
      setNow(current);
      return;
    }
    create.mutate(
      { ...draft, name: name.trim(), scheduleAt: scheduleAt ? scheduleAt.toISOString() : null },
      {
        onSuccess: (campaign) => {
          toast.success(t("campaigns.sent", { count: campaign.recipients }), { description: campaign.name });
          onClose();
        },
        onError: fieldErrors,
      }
    );
  };

  const insert = (token: string) => setBody((current) => `${current}${current.endsWith(" ") || current === "" ? "" : " "}${token}`);
  const toggle = (id: string) =>
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const data = preview.data;
  const count = formatNumber(selected.size);

  const footer = {
    [STEP.who]: (
      <Button type="button" onClick={() => setStep(STEP.message)} disabled={selected.size === 0} data-testid="campaign-next">
        {selected.size === 0 ? t("campaigns.who.pickSomeone") : t("campaigns.who.next", { count })} <ArrowRight />
      </Button>
    ),
    [STEP.message]: (
      <>
        <Button type="button" variant="ghost" data-sheet-cancel onClick={() => setStep(STEP.who)}>
          <ArrowLeft /> {t("campaigns.step.back")}
        </Button>
        <Button type="button" onClick={() => setStep(STEP.send)} disabled={!messageReady} data-testid="campaign-next">
          {t("campaigns.step.toSend")} <ArrowRight />
        </Button>
      </>
    ),
    [STEP.send]: (
      <>
        <Button type="button" variant="ghost" data-sheet-cancel onClick={() => setStep(STEP.message)}>
          <ArrowLeft /> {t("campaigns.step.back")}
        </Button>
        <Button type="button" onClick={send} disabled={!fresh || !data || data.eligible === 0 || create.isPending || (when === "later" && (scheduleAt === null || isPast))} data-testid="campaign-send">
          <Send /> {data && fresh ? (data.eligible === 0 ? t("campaigns.sendNobodyEligible") : t("campaigns.send", { count: data.eligible })) : t("campaigns.sendChecking")}
        </Button>
      </>
    ),
  }[step];

  return (
    <DrawerShell open onOpenChange={(open) => !open && onClose()} compactAs="full" compactCancelLabel={t("common.cancel")} compactBack={step === STEP.who ? undefined : () => setStep(step === STEP.send ? STEP.message : STEP.who)} confirmDiscard={selected.size > 0} closeDisabled={create.isPending} size="lg" title={t("campaigns.newTitle")} description={t("campaigns.newHint")} actions={footer}>
      <div className="space-y-5" data-testid="campaign-drawer">
        <Stepper
          size="sm"
          current={step}
          onStepClick={(index) => setStep(index as Step)}
          steps={[
            { id: "who", label: t("campaigns.step.who"), description: selected.size > 0 ? t("campaigns.step.whoCount", { count }) : undefined },
            { id: "message", label: t("campaigns.step.message") },
            { id: "send", label: t("campaigns.step.send") },
          ]}
        />

        {step === STEP.who && (
          <CampaignRecipientsStep
            rows={rows}
            visible={visible}
            barbers={barbers}
            groups={groups.data?.items ?? []}
            criteria={criteria}
            conditionRows={conditionRows}
            onCriteria={(next) => (setCriteria(next), setOnlySelected(false))}
            search={search}
            onSearch={(next) => (setSearch(next), setOnlySelected(false))}
            selected={selected}
            onToggle={toggle}
            onToggleVisible={() => setSelected((current) => toggleAll(current, visible.map((row) => row.id)))}
            onClear={() => (setSelected(new Set()), setOnlySelected(false))}
            onlySelected={onlySelected}
            onOnlySelected={setOnlySelected}
            loading={book.isPending}
          />
        )}

        {step === STEP.message && (
          <div className="space-y-5" data-testid="campaign-message-step">
            <Field label={t("campaigns.name")} required error={errors.name}>
              <Input value={name} onChange={(event) => setOwnName(event.target.value)} maxLength={60} data-testid="campaign-name" />
            </Field>
            <Field label={t("campaigns.body")} required error={errors.body} description={t("campaigns.bodyHint", { ...TOKENS, max: MAX_BODY })}>
              <Textarea value={body} onChange={(event) => setBody(event.target.value)} rows={4} maxLength={MAX_BODY} data-testid="campaign-body" />
            </Field>
            <div className="-mt-3 flex flex-wrap gap-1.5">
              <Button type="button" size="xs" variant="outline" onClick={() => insert("{nombre}")}>
                <UserRound /> {"{nombre}"}
              </Button>
              <Button type="button" size="xs" variant="outline" onClick={() => insert("{cupon}")} disabled={!coupon}>
                <Ticket /> {"{cupon}"}
              </Button>
            </div>
            <Field label={t("campaigns.coupon")} error={errors.couponCode}>
              <SingleSelect
                value={coupon ?? NO_COUPON}
                onValueChange={(value) => setCoupon(value === NO_COUPON ? null : value)}
                options={[{ value: NO_COUPON, label: t("campaigns.noCoupon") }, ...(coupons.data?.items ?? []).filter((item) => item.active).map((item) => ({ value: item.code, label: item.code }))]}
                data-testid="campaign-coupon"
              />
            </Field>
            {!messageReady && (
              <Text size="sm" tone="muted" data-testid="campaign-message-missing">
                {t("campaigns.step.messageMissing")}
              </Text>
            )}
          </div>
        )}

        {step === STEP.send && (
          <div className="space-y-5" data-testid="campaign-send-step">
            <Field label={t("campaigns.when")} error={errors.scheduleAt}>
              <ThemaTabs
                className="mb-0"
                fitContent
                tabs={[
                  { id: "now", label: t("campaigns.whenNow") },
                  { id: "later", label: t("campaigns.whenLater") },
                ]}
                activeTabId={when}
                onTabChange={(id) => (setWhen(id as "now" | "later"), setNow(new Date()))}
              />
            </Field>
            {when === "later" && (
              <div className="grid gap-4 sm:grid-cols-[1fr_10rem]" data-testid="campaign-schedule">
                <Field label={t("campaigns.scheduleDay")} description={t("campaigns.scheduleHint")}>
                  <DatePicker value={scheduleDay} onChange={setScheduleDay} minDate={startOfToday()} />
                </Field>
                <Field label={t("campaigns.scheduleTime")} error={isPast ? t("campaigns.schedulePast") : undefined}>
                  <TimePicker value={scheduleTime} onChange={setScheduleTime} min={SEND_HOURS.min} max={SEND_HOURS.max} data-testid="campaign-schedule-time" />
                </Field>
              </div>
            )}
            {errors.audience && (
              <Text size="sm" tone="negative" role="alert">
                {errors.audience}
              </Text>
            )}
            <PanelSwitch id="campaign-include-follow-up" label={t("campaigns.includeFollowUp")} hint={t("campaigns.includeFollowUpHint")} checked={includeFollowUp} onChange={setIncludeFollowUp} />
            {data ? <CampaignPreviewCard data={data} fresh={fresh} /> : <CampaignPreviewSkeleton />}
          </div>
        )}
      </div>
    </DrawerShell>
  );
}
