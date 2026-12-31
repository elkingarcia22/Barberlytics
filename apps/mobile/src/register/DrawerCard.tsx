import { View } from "react-native";

import { differenceLabel, expectedInDrawer, type RegisterClosure, type RegisterDay } from "@/features/transactions/registerModel";
import { beforePeriod, clock } from "~/agenda/agendaText";
import { MoneyLine } from "~/agenda/BillLines";
import { useChargeShortage, useTeamNames } from "~/data/register";
import { t } from "~/i18n";
import { Badge, Separator } from "~/vaho/data-display";
import { toast, toastError } from "~/vaho/feedback";
import { InfoCard } from "~/vaho/layout";
import { ListItem, ListSection } from "~/vaho/lists";
import { confirm } from "~/vaho/overlays";
import { openInlineList } from "~/vaho/panel";
import { Button } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";

import { closeRegister } from "./registerRoutes";
import { useRegisterAccess } from "./useRegisterAccess";

const plural = (count: number) => `${count} ${count === 1 ? "cuenta cobrada" : "cuentas cobradas"}`;

/** Lo que entró por cada medio. A ciegas no se dice cuánto efectivo se espera, ni lo que permitiría calcularlo. */
export function InflowCard({ data, closeBlocked }: { data: RegisterDay; closeBlocked?: string }) {
  const { formatMoney } = useRegisterAccess();
  const { expected, closure, closures, shift } = data;
  const isBlind = expected.cash === null;
  const optional: readonly [string, number | undefined, string][] = [
    [t("transactions.register.transfer"), expected.transfer, ""],
    [t("transactions.register.online"), expected.online, ""],
    [t("transactions.register.refundsCash"), isBlind ? 0 : expected.refundsCash, "−"],
    [t("transactions.register.movementsIn"), isBlind ? 0 : expected.movementsIn, "+"],
    [t("transactions.register.movementsOut"), isBlind ? 0 : expected.movementsOut, "−"],
    [t("transactions.register.renterCash"), expected.renterCash, ""],
  ];
  return (
    <InfoCard
      testID="caja-entradas"
      title="Lo que entró"
      description={[closures.length > (closure ? 1 : 0) ? t("transactions.register.shiftLabel", { shift }) : null, plural(expected.accounts)].filter(Boolean).join(" · ")}
      actions={closure ? <Badge variant="neutral">{t("transactions.register.closed")}</Badge> : undefined}
    >
      <View>
        <MoneyLine strong label={t("transactions.register.cash")} value={expected.cash === null ? t("transactions.register.blindValue") : formatMoney(expected.cash)} />
        <MoneyLine label={t("transactions.register.card")} value={formatMoney(expected.card)} />
        <MoneyLine label={t("transactions.register.link")} value={formatMoney(expected.link)} />
        {optional.map(([label, value, sign]) => (value ? <MoneyLine key={label} label={label} value={`${sign}${formatMoney(value)}`} /> : null))}
      </View>
      {closure ? null : (
        <View className="gap-2">
          <Button variant="outline" fullWidth disabled={Boolean(closeBlocked)} onPress={() => closeRegister(data.date)}>
            Contar y cerrar
          </Button>
          {closeBlocked ? <Text variant="muted">{closeBlocked}</Text> : null}
        </View>
      )}
    </InfoCard>
  );
}

/** Cómo quedó la caja: lo que debía haber, lo que se contó y quién la cerró. */
export function ClosureCard({ closure }: { closure: RegisterClosure }) {
  const { formatMoney } = useRegisterAccess();
  const { difference } = closure;
  return (
    <InfoCard testID="caja-cierre" title={t("transactions.register.result")} actions={<Badge variant={difference === 0 ? "positive" : "warning"}>{differenceLabel(t, formatMoney, difference)}</Badge>}>
      <View>
        <MoneyLine label={t("transactions.register.opening")} value={formatMoney(closure.opening)} />
        <MoneyLine label={t("transactions.register.shouldHave")} value={formatMoney(expectedInDrawer(closure.opening, closure.expectedCash))} />
        <Separator />
        <MoneyLine strong label={t("transactions.register.counted")} value={formatMoney(closure.counted)} />
      </View>
      {closure.blind && difference !== 0 ? <Text variant="muted">{t("transactions.register.blindReview")}</Text> : null}
      {closure.note ? <Text>{closure.note}</Text> : null}
      <Text variant="muted">{beforePeriod(t("transactions.register.closedBy", { name: closure.closedBy, time: beforePeriod(clock(new Date(closure.closedAt))) }))}.</Text>
      <Shortage closure={closure} />
    </InfoCard>
  );
}

/** Los turnos que ya se cerraron ese día. A ciegas, sin la diferencia: con ella se deduce lo esperado. */
export function ShiftList({ closures, blind }: { closures: readonly RegisterClosure[]; blind: boolean }) {
  const { formatMoney } = useRegisterAccess();
  if (closures.length === 0) return null;
  return (
    <View className="gap-3">
      <ListSection title={t("transactions.register.shifts")}>
        {closures.map((item, index) => (
          <ListItem
            key={item.id}
            title={t("transactions.register.shiftLabel", { shift: item.shift ?? index + 1 })}
            description={[`${item.closedBy}, ${clock(new Date(item.closedAt))}`, blind ? null : differenceLabel(t, formatMoney, item.difference)].filter(Boolean).join(" · ")}
            descriptionLines={2}
            meta={formatMoney(item.counted)}
          />
        ))}
      </ListSection>
      {closures.map((item) => (
        <Shortage key={item.id} closure={item} />
      ))}
    </View>
  );
}

/** El faltante se puede descontar en la nómina de quien responda por él. Lo decide quien gestiona. */
function Shortage({ closure }: { closure: RegisterClosure }) {
  const { isManager, formatMoney } = useRegisterAccess();
  const isShort = closure.difference < 0;
  const team = useTeamNames(isShort && isManager);
  const charge = useChargeShortage();
  if (!isShort || !isManager) return null;
  if (closure.shortage) {
    const { memberId, by } = closure.shortage;
    return <Text variant="muted">{t("transactions.register.shortageCharged", { name: team.data?.find(({ id }) => id === memberId)?.name ?? "su cuenta", by })}</Text>;
  }
  const amount = formatMoney(-closure.difference);
  const discount = async (memberId: string) => {
    const name = team.data?.find(({ id }) => id === memberId)?.name ?? "";
    const accepted = await confirm({ title: `¿Descontar ${amount} a ${name}?`, message: "Sale de su nómina de este ciclo como faltante de caja.", confirmLabel: "Descontar", destructive: true });
    if (!accepted) return;
    charge.mutateAsync({ closureId: closure.id, memberId }).then(() => toast.success(t("transactions.register.shortageDone")), toastError);
  };
  return (
    <Button
      variant="outline"
      fullWidth
      loading={charge.isPending}
      disabled={!team.data}
      onPress={() =>
        openInlineList({
          title: t("transactions.register.shortageWho"),
          description: t("transactions.register.shortageHint"),
          options: (team.data ?? []).filter(({ isActive }) => isActive).map(({ id, name }) => ({ value: id, label: name })),
          value: null,
          onValueChange: (value) => void discount(String(value)),
        })
      }
    >
      {`Descontar ${amount} en nómina`}
    </Button>
  );
}
