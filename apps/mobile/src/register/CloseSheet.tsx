import { parseISO } from "date-fns";
import * as React from "react";
import { View } from "react-native";

import { describeFinding, needsAcknowledge, SEVERITY_KEYS, type Finding } from "@/features/review/reviewModel";
import { denominationsOf } from "@/features/transactions/denominations";
import { differenceLabel, expectedInDrawer, MIN_REASON, registerDifference, type RegisterDay } from "@/features/transactions/registerModel";
import { openAppointment } from "~/agenda/agendaRoutes";
import { beforePeriod, clock, dayText } from "~/agenda/agendaText";
import { MoneyLine } from "~/agenda/BillLines";
import { useNow } from "~/agenda/useNow";
import { useCloseRegister, useRegisterDay, useRegisterReview } from "~/data/register";
import { t } from "~/i18n";
import { Badge, type BadgeVariant } from "~/vaho/data-display";
import { useOfflineBlock } from "~/vaho/device/network";
import { Alert, EmptyState, Skeleton, toast, toastError } from "~/vaho/feedback";
import { Field, FormSheet, NumberField, Textarea } from "~/vaho/forms";
import { InfoCard, InfoCardSkeleton } from "~/vaho/layout";
import { goBack } from "~/vaho/navigation";
import { PanelQuestion } from "~/vaho/panel";
import { Button } from "~/vaho/primitives";
import { Checkbox, SegmentedControl } from "~/vaho/selection";
import { Text } from "~/vaho/typography";

import { CashCount, countedOf, type CountMode } from "./CashCount";
import { LoadFailure } from "./LoadFailure";
import { useRegisterAccess } from "./useRegisterAccess";

const MAX_NOTE = 300;
type Scope = "day" | "shift";

/** Contar el efectivo y cerrar: el día entero o solo el turno. Quien no gestiona cuenta sin ver lo esperado. */
export function CloseSheet({ date }: { date: string }) {
  const { data, error, refetch } = useRegisterDay(date);
  if (data) return <CloseForm data={data} />;
  return <View className="flex-1 bg-background p-page">{error ? <LoadFailure error={error} onRetry={() => void refetch()} /> : <InfoCardSkeleton rows={5} />}</View>;
}

function CloseForm({ data }: { data: RegisterDay }) {
  const { formatMoney, currency, moneyField } = useRegisterAccess();
  const now = useNow();
  const close = useCloseRegister();
  const review = useRegisterReview(data.date);
  const offline = useOfflineBlock("Cerrar la caja");
  const [scope, setScope] = React.useState<Scope>("day");
  const [typedOpening, setOpening] = React.useState<number | null>();
  const [mode, setMode] = React.useState<CountMode>(denominationsOf(currency) ? "bills" : "total");
  const [counts, setCounts] = React.useState<Record<string, number>>({});
  const [total, setTotal] = React.useState<number | null>(null);
  const [note, setNote] = React.useState("");
  const [isAcknowledged, setAcknowledged] = React.useState(false);
  const [isSaved, setSaved] = React.useState(false);
  React.useEffect(() => {
    if (isSaved) goBack();
  }, [isSaved]);

  if (data.closure && !isSaved) return <EmptyState icon="lock" title="La caja de este día ya está cerrada" description={t("transactions.register.closedBy", { name: data.closure.closedBy, time: beforePeriod(clock(new Date(data.closure.closedAt))) })} />;

  // El turno siguiente abre con lo que quedó contado en el cajón.
  const opening = typedOpening === undefined ? (data.closures.at(-1)?.counted ?? 0) : typedOpening;
  const counted = countedOf({ mode, counts, total });
  const expected = data.expected.cash;
  const shouldHave = expected === null ? null : expectedInDrawer(opening ?? 0, expected);
  const difference = counted === null || shouldHave === null ? null : registerDifference(counted, shouldHave);
  const needsNote = difference !== null && difference !== 0;
  // Si la revisión no llega, no frena el cierre: es una ayuda, no un permiso.
  const findings = review.data?.items ?? [];
  const waitsReview = review.isPending || (needsAcknowledge(findings) && !isAcknowledged);
  const isReady = opening !== null && counted !== null && (!needsNote || note.trim().length >= MIN_REASON) && !waitsReview;
  const isDay = scope === "day";

  const save = async () => {
    if (isSaved || !isReady || opening === null || counted === null) return;
    try {
      const closure = await close.mutateAsync({ date: data.date, opening, counted, note: note.trim(), denominations: mode === "bills" ? counts : null, final: isDay });
      toast.success(isDay ? t("transactions.register.closed") : `Turno ${data.shift} cerrado`, { description: closure.blind ? undefined : differenceLabel(t, formatMoney, closure.difference) });
      setSaved(true);
    } catch (error) {
      toastError(error);
      throw error;
    }
  };

  return (
    <FormSheet
      title={t("transactions.register.title")}
      description={dayText(parseISO(data.date), now)}
      submitLabel={isDay ? t("transactions.register.close") : t("transactions.register.closeShift", { shift: data.shift })}
      onSubmit={save}
      dirty={!isSaved && (counted !== null || note !== "" || typedOpening !== undefined)}
      pending={close.isPending && !isSaved}
      disabled={isSaved || !isReady || Boolean(offline)}
      submitOnReturn={false}
    >
      <Findings items={findings} loading={review.isPending} isAcknowledged={isAcknowledged} onAcknowledge={setAcknowledged} />

      <PanelQuestion title="¿Qué cierras?">
        <SegmentedControl
          options={[
            { value: "day", label: "El día" },
            { value: "shift", label: t("transactions.register.shiftLabel", { shift: data.shift }) },
          ]}
          value={scope}
          onChange={(value) => setScope(value as Scope)}
          accessibilityLabel="¿Qué cierras?"
        />
        <Text variant="muted">{isDay ? "No se vuelve a abrir: ya no se anotan entradas ni salidas de este día." : "La caja sigue abierta. El turno siguiente empieza con lo que cuentes."}</Text>
      </PanelQuestion>

      <Field label={t("transactions.register.opening")} description="Con cuánto efectivo abrió. Si abrió vacía, pon 0." required>
        <NumberField value={opening} onValueChange={setOpening} min={0} {...moneyField} stepper="none" />
      </Field>

      <PanelQuestion title="¿Cuánto efectivo hay?">
        {expected === null ? <Text variant="muted">{t("transactions.register.blindHint")}</Text> : null}
        <CashCount mode={mode} onModeChange={setMode} counts={counts} onCountsChange={setCounts} total={total} onTotalChange={setTotal} />
      </PanelQuestion>

      {shouldHave !== null ? (
        <InfoCard testID="cierre-resultado" title={difference === null ? "Falta contar" : differenceLabel(t, formatMoney, difference)}>
          <View>
            <MoneyLine label={t("transactions.register.shouldHave")} value={formatMoney(shouldHave)} />
            {counted !== null ? <MoneyLine label={t("transactions.register.counted")} value={formatMoney(counted)} /> : null}
          </View>
        </InfoCard>
      ) : null}
      {needsNote ? (
        <Field label={t("transactions.register.note")} description={t("transactions.register.noteHint")} required>
          <Textarea value={note} onChangeText={setNote} minRows={2} maxLength={MAX_NOTE} testID="cierre-nota" />
        </Field>
      ) : null}
      {offline ? <Alert tone="warning" title={offline} /> : null}
    </FormSheet>
  );
}

const SEVERITY_BADGE: Readonly<Record<Finding["severity"], BadgeVariant>> = { high: "negative", medium: "warning", info: "neutral" };

interface FindingsProps {
  items: readonly Finding[];
  loading: boolean;
  isAcknowledged: boolean;
  onAcknowledge: (value: boolean) => void;
}

/** Lo raro del día antes de contar. Lo grave se marca como revisado para poder cerrar. */
function Findings({ items, loading, isAcknowledged, onAcknowledge }: FindingsProps) {
  const { formatMoney } = useRegisterAccess();
  if (loading) return <Skeleton height={56} />;
  if (items.length === 0) return null;
  return (
    <InfoCard testID="cierre-revision" title={t("review.title_count", { count: items.length })}>
      <View className="gap-3">
        {items.map((item) => (
          <View key={item.id} className="gap-1">
            <Badge variant={SEVERITY_BADGE[item.severity]}>{t(SEVERITY_KEYS[item.severity])}</Badge>
            <Text>{describeFinding(t, formatMoney, item)}</Text>
            {item.appointmentId && item.date ? (
              <Button size="sm" variant="ghost" className="self-start" onPress={() => openAppointment(item.appointmentId!, item.date!)}>
                {t("transactions.detail.seeAppointment")}
              </Button>
            ) : null}
          </View>
        ))}
      </View>
      {needsAcknowledge(items) ? <Checkbox checked={isAcknowledged} onCheckedChange={(checked) => onAcknowledge(checked === true)} label={t("review.acknowledge")} /> : null}
    </InfoCard>
  );
}
