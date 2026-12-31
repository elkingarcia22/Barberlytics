import { addDays, isSameDay, parseISO } from "date-fns";
import * as React from "react";
import { View } from "react-native";

import { countByStatus, summarize } from "@/features/transactions/accountSummary";
import type { CashMovement } from "@/features/transactions/registerModel";
import { ACCOUNT_STATUS_KEYS, accountStatusSchema, type Account, type AccountStatus } from "@/features/transactions/types";
import { openAppointment, payAppointment } from "~/agenda/agendaRoutes";
import { clock, dayText } from "~/agenda/agendaText";
import { useNow } from "~/agenda/useNow";
import { dayKey } from "~/data/calendar";
import { useAccounts, useRegisterDay, useUnpaidAccounts } from "~/data/register";
import { t } from "~/i18n";
import { useSession } from "~/session/SessionProvider";
import type { RailAction } from "~/vaho/actions";
import { IconTile } from "~/vaho/data-display";
import { PeriodStepper } from "~/vaho/date";
import { OfflineBanner } from "~/vaho/device";
import { useOnline } from "~/vaho/device/network";
import { AttentionCenter, EmptyState, SkeletonRow } from "~/vaho/feedback";
import { FilterTiles } from "~/vaho/filters";
import { InfoCardSkeleton } from "~/vaho/layout";
import { ListItem, ListSection } from "~/vaho/lists";
import { ModuleScreen } from "~/vaho/navigation";
import { Button } from "~/vaho/primitives";
import { SCREEN_MARGIN } from "~/vaho/theme/spacing";
import { Text } from "~/vaho/typography";

import { ACCOUNT_LOOK, accountLine, accountName, byNewest } from "./accountText";
import { ClosureCard, InflowCard, ShiftList } from "./DrawerCard";
import { LoadFailure } from "./LoadFailure";
import { closeRegister, newMovement, newSale, openAccount } from "./registerRoutes";
import { useRegisterAccess } from "./useRegisterAccess";

type Filter = AccountStatus | "all";
const OFFLINE = (action: string) => `Sin conexión. ${action} necesita internet.`;
const EMPTY: readonly never[] = [];

/** La caja de un día: lo que entró, lo que falta por cobrar y cómo se cerró. */
export function RegisterScreen() {
  const { forbidden } = useRegisterAccess();
  if (forbidden) return <ModuleScreen title="Caja" forbidden={forbidden} />;
  return <RegisterHome />;
}

function RegisterHome() {
  const { status, branchError } = useSession();
  const { formatMoney, showTotals } = useRegisterAccess();
  const now = useNow();
  const [dateKey, setDateKey] = React.useState(() => dayKey(new Date()));
  const [filter, setFilter] = React.useState<Filter>("all");
  const date = parseISO(dateKey);
  const isToday = isSameDay(date, now);
  const register = useRegisterDay(dateKey);
  const accounts = useAccounts(dateKey);
  const unpaid = useUnpaidAccounts();
  const isOffline = useOnline() === false;
  const isDemo = status === "demo";

  const goTo = (next: Date) => {
    setDateKey(dayKey(next > now ? now : next));
    setFilter("all");
  };
  const refetch = () => Promise.all([register.refetch(), accounts.refetch(), unpaid.refetch()]);

  const items = accounts.data?.items ?? EMPTY;
  const isOpen = Boolean(register.data && !register.data.closure);
  const actions: RailAction[] = [
    ...(isToday ? [{ id: "sale", label: t("calendar.quickSale.title"), icon: "plus" as const, scope: ["screen" as const], primary: true, create: true, blockedReason: isOffline ? OFFLINE("Vender") : null, onSelect: newSale }] : []),
    ...(isOpen
      ? [
          { id: "movement", label: "Anotar entrada o salida", icon: "wallet" as const, scope: ["screen" as const], blockedReason: isOffline ? OFFLINE("Anotar") : null, onSelect: () => newMovement(dateKey) },
          { id: "close", label: "Contar y cerrar", icon: "lock" as const, scope: ["screen" as const], blockedReason: isOffline ? OFFLINE("Cerrar la caja") : null, onSelect: () => closeRegister(dateKey) },
        ]
      : []),
    { id: "refresh", label: "Actualizar", icon: "refresh", scope: ["screen"], onSelect: () => void refetch() },
  ];

  const summary = summarize(items);
  const caption = showTotals && summary.billedCount > 0 ? summary.collected === summary.billed ? `Cobrados ${formatMoney(summary.collected)}` : `Cobrados ${formatMoney(summary.collected)} de ${formatMoney(summary.billed)}` : undefined;
  const syncedAt = Math.min(register.dataUpdatedAt || Infinity, accounts.dataUpdatedAt || Infinity);
  const data = register.data;

  return (
    <ModuleScreen title="Caja" actions={actions}>
      <OfflineBanner lastSync={Number.isFinite(syncedAt) ? new Date(syncedAt) : undefined} />
      <View className="gap-section">
        <PeriodStepper
          label={dayText(date, now)}
          caption={caption}
          onStep={(direction) => goTo(addDays(date, direction))}
          previousLabel="Día anterior"
          nextLabel="Día siguiente"
          nextDisabled={isToday}
          today={isToday ? undefined : { label: "Hoy", onSelect: () => goTo(now) }}
          picker={{ selected: date, onSelect: goTo, "aria-label": "Elegir otro día", maxDate: now }}
        />
        {unpaid.data && unpaid.data.items.length > 0 ? <Unpaid items={unpaid.data.items} total={unpaid.data.total} /> : null}

        {data ? (
          <>
            <InflowCard data={data} closeBlocked={isOffline ? OFFLINE("Cerrar la caja") : undefined} />
            {data.closure ? <ClosureCard closure={data.closure} /> : null}
            <ShiftList closures={data.closures.filter(({ id }) => id !== data.closure?.id)} blind={data.expected.cash === null} />
            <Movements items={data.movements ?? EMPTY} onAdd={isOpen && !isOffline ? () => newMovement(dateKey) : undefined} />
          </>
        ) : register.error ? (
          <LoadFailure error={register.error} onRetry={() => void register.refetch()} />
        ) : isDemo ? null : (
          <InfoCardSkeleton title="Lo que entró" rows={4} />
        )}

        {/* Sin sucursal falla todo por lo mismo: se dice una vez, arriba. */}
        {branchError ? null : <Accounts accounts={items} filter={filter} onFilter={setFilter} dateKey={dateKey} loading={accounts.isPending && !isDemo} error={accounts.data ? null : accounts.error} onRetry={() => void accounts.refetch()} />}
      </View>
    </ModuleScreen>
  );
}

/** Lo que quedó sin cobrar en los últimos 30 días: se cobra desde aquí, en su día. */
function Unpaid({ items, total }: { items: readonly Account[]; total: number }) {
  const { formatMoney } = useRegisterAccess();
  const now = useNow();
  return (
    <AttentionCenter
      testID="caja-sin-cobrar"
      label={t("transactions.unpaid.aria")}
      title={t("transactions.unpaid.title", { count: items.length, amount: formatMoney(total) })}
      icon="wallet"
      calmTitle="Nada sin cobrar"
      calmDetail="Los días anteriores están al día."
      topics={[
        {
          id: "unpaid",
          icon: "wallet",
          label: t("transactions.unpaid.topic"),
          hint: "Citas de los últimos 30 días que nadie cobró. Si el cliente no vino, márcalo en la cita.",
          count: items.length,
          tone: "warning",
          cases: items.map((account) => ({
            id: account.id,
            title: accountName(account),
            description: [dayText(new Date(account.date), now), account.barber?.split(" ")[0]].filter(Boolean).join(" · "),
            meta: formatMoney(account.balance),
            action: account.appointmentId ? { label: t("transactions.unpaid.charge"), icon: "wallet", onSelect: () => payAppointment(account.appointmentId!, account.date.slice(0, 10)) } : undefined,
            onView: account.appointmentId ? () => openAppointment(account.appointmentId!, account.date.slice(0, 10)) : undefined,
          })),
        },
      ]}
    />
  );
}

/** El efectivo que entró o salió sin ser un cobro: el sencillo, un pago a un proveedor. */
function Movements({ items, onAdd }: { items: readonly CashMovement[]; onAdd?: () => void }) {
  const { formatMoney } = useRegisterAccess();
  if (items.length === 0) {
    return onAdd ? (
      <View className="flex-row items-center gap-3 px-1">
        <Text variant="muted" className="flex-1">
          Anota el sencillo que entra o lo que se paga con el efectivo del cajón.
        </Text>
        <Button size="sm" variant="outline" accessibilityLabel="Anotar entrada o salida" onPress={onAdd}>
          {t("transactions.register.movementAdd")}
        </Button>
      </View>
    ) : null;
  }
  return (
    <View className="gap-2">
      <ListSection title={t("transactions.register.movements")}>
        {items.map((item) => (
          <ListItem
            key={item.id}
            leading={<IconTile icon={item.type === "in" ? "download" : "upload"} tone={item.type === "in" ? "positive" : "warning"} />}
            title={item.reason}
            description={[clock(new Date(item.at)), item.by, item.expenseId ? t("transactions.register.pettyCashTag") : null].filter(Boolean).join(" · ")}
            descriptionLines={2}
            meta={`${item.type === "in" ? "+" : "−"}${formatMoney(item.amount)}`}
          />
        ))}
      </ListSection>
      {onAdd ? (
        <Button size="sm" variant="ghost" className="self-start" onPress={onAdd}>
          Anotar otra
        </Button>
      ) : null}
    </View>
  );
}

interface AccountsProps {
  accounts: readonly Account[];
  filter: Filter;
  onFilter: (filter: Filter) => void;
  dateKey: string;
  loading: boolean;
  error: unknown;
  onRetry: () => void;
}

const FILTER_LABEL: Readonly<Record<AccountStatus, string>> = { open: t(ACCOUNT_STATUS_KEYS.open), paid: "Cobradas", refunded: "Devueltas", void: "Cuentas anuladas" };

function Accounts({ accounts, filter, onFilter, dateKey, loading, error, onRetry }: AccountsProps) {
  const { access } = useSession();
  const { formatMoney } = useRegisterAccess();
  if (error) return <LoadFailure error={error} onRetry={onRetry} />;
  if (loading) {
    return (
      <View accessibilityLabel="Cargando las cuentas" accessibilityState={{ busy: true }}>
        <ListSection title={t("transactions.listTitle")}>
          <View className="px-card">
            <SkeletonRow />
            <SkeletonRow />
            <SkeletonRow />
          </View>
        </ListSection>
      </View>
    );
  }
  if (accounts.length === 0) return <EmptyState icon="cashRegister" title="Este día no tiene cuentas" description="Aparecen aquí con cada cita y cada venta de producto." />;

  const counts = countByStatus(accounts);
  // La última cuenta de un estado puede cobrarse mientras se mira: el filtro vuelve a «Todas».
  const active: Filter = filter !== "all" && counts[filter] === 0 ? "all" : filter;
  const visible = byNewest(accounts).filter((account) => active === "all" || account.status === active);
  return (
    <View className="gap-3">
      <View style={{ marginHorizontal: -SCREEN_MARGIN }}>
        <FilterTiles
          label={t("transactions.statusAria")}
          value={active}
          onValueChange={onFilter}
          items={[{ value: "all", label: t("transactions.status.all"), count: accounts.length }, ...accountStatusSchema.options.filter((value) => counts[value] > 0).map((value) => ({ value, label: FILTER_LABEL[value], count: counts[value] }))]}
        />
      </View>
      <ListSection records title={t("transactions.listTitle")}>
        {visible.map((account) => {
          const { icon, tone } = ACCOUNT_LOOK[account.status];
          return (
            <ListItem
              key={account.id}
              leading={<IconTile icon={icon} tone={tone} />}
              title={accountName(account)}
              description={accountLine(account)}
              descriptionLines={2}
              meta={formatMoney(account.total)}
              accessory="chevron"
              onPress={() => openAccount(access.role, account.id, dateKey)}
            />
          );
        })}
      </ListSection>
    </View>
  );
}
