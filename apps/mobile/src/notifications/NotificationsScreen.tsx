import * as React from "react";
import { Linking, View } from "react-native";

import { failedMessageOf, notificationText, type AppNotification } from "@/features/notifications/notificationModel";
import { AgendaError } from "~/agenda/AgendaError";
import { moneyText } from "~/customers/customerText";
import { useMarkNotificationsRead, useNotifications, useRetryMessage, useRevokeOtherSessions } from "~/data/notifications";
import { t } from "~/i18n";
import { useSession } from "~/session/SessionProvider";
import { DATE_LOCALE } from "~/vaho/date/dateText";
import { EmptyState, Skeleton, toast, toastError } from "~/vaho/feedback";
import { ListSection } from "~/vaho/lists";
import { ScreenScroll } from "~/vaho/overlays";
import { Button, VahoPressable } from "~/vaho/primitives";
import { useVahoTheme } from "~/vaho/theme";
import { Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

import { DEMO_NOTIFICATIONS } from "./demoNotifications";
import { openNotification } from "./openNotification";

const formatDate = (value: Date | number, options?: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(DATE_LOCALE, options).format(value);

interface RowAction {
  label: string;
  onPress: () => void;
}

/** Un aviso: qué pasó y cuándo. Lo que se resuelve sin abrir nada (llamar, reintentar) va en botones debajo. */
function NotificationRow({ item, currency, last, actions, onOpen }: { item: AppNotification; currency?: string; last: boolean; actions: readonly RowAction[]; onOpen: () => void }) {
  const { title, description, date } = notificationText(item, { t, formatDate, formatMoney: (value) => moneyText(value, currency) });
  return (
    <View className={cn(!last && "border-b border-border/60")}>
      <VahoPressable
        accessibilityRole="button"
        accessibilityLabel={[item.read ? null : "Sin leer", title, description, date].filter(Boolean).join(", ")}
        onPress={onOpen}
        className="flex-row gap-3 px-card py-3"
        pressedClassName="active:bg-muted"
      >
        <View className={cn("mt-2 size-2 rounded-full", item.read ? "bg-transparent" : "bg-primary")} />
        <View className="flex-1 gap-0.5">
          <Text weight={item.read ? "medium" : "semibold"}>{title}</Text>
          {description ? (
            <Text size="sm" tone="secondary">
              {description}
            </Text>
          ) : null}
          <Text variant="caption">{date}</Text>
        </View>
      </VahoPressable>
      {actions.length > 0 ? (
        <View className="flex-row flex-wrap gap-2 pb-3 pl-9 pr-card">
          {actions.map(({ label, onPress }) => (
            <Button key={label} variant="outline" size="sm" onPress={onPress}>
              {label}
            </Button>
          ))}
        </View>
      ) : null}
    </View>
  );
}

/** La bandeja de avisos: lo que pasó en la sucursal y le toca a quien mira. Tocar uno lo da por leído y abre su pantalla. */
export function NotificationsScreen() {
  const { status, access, branch } = useSession();
  const { theme } = useVahoTheme();
  const { data, error, isPending, refetch } = useNotifications();
  const markRead = useMarkNotificationsRead();
  const retry = useRetryMessage();
  const revoke = useRevokeOtherSessions();
  // Mirando como otro rol no se guarda nada: tampoco lo leído.
  const canMark = status === "authenticated" && !access.previewing;
  const items = status === "demo" ? DEMO_NOTIFICATIONS : (data?.items ?? []);
  const unread = items.filter((item) => !item.read).map((item) => item.id);

  const read = (item: AppNotification) => {
    if (!item.read && canMark) markRead.mutate([item.id]);
  };
  const actionsOf = (item: AppNotification): readonly RowAction[] => {
    if (item.kind === "newDevice") {
      return [{ label: t("notifications.action.notMe"), onPress: () => { read(item); revoke.mutate(undefined, { onSuccess: ({ closed }) => toast.success(t("notifications.revoked", { count: closed })), onError: toastError }); } }];
    }
    const failed = failedMessageOf(item);
    if (!failed) return [];
    return [
      ...(failed.phone ? [{ label: t("notifications.action.call"), onPress: () => { read(item); Linking.openURL(`tel:${failed.phone}`).catch(() => toast.error("Este teléfono no puede hacer llamadas")); } }] : []),
      ...(failed.messageId ? [{ label: t("notifications.action.retry"), onPress: () => { read(item); retry.mutate(failed.messageId, { onSuccess: () => toast.success(t("notifications.retried")), onError: toastError }); } }] : []),
    ];
  };

  return (
    <ScreenScroll style={{ backgroundColor: theme.colors.background }} contentContainerStyle={{ gap: theme.space.section }}>
      {status !== "demo" && isPending ? (
        <Skeleton width="100%" height={240} />
      ) : error && !data ? (
        <AgendaError error={error} onRetry={refetch} />
      ) : items.length === 0 ? (
        <EmptyState icon="notification" title="Estás al día" description="Aquí te avisamos de reservas, cancelaciones y lo que necesite tu atención." />
      ) : (
        <>
          {unread.length > 0 && canMark ? (
            <View className="flex-row justify-end">
              <Button variant="ghost" size="sm" disabled={markRead.isPending} onPress={() => markRead.mutate(unread, { onError: toastError })}>
                Marcar todo como leído
              </Button>
            </View>
          ) : null}
          <ListSection>
            {items.map((item, index) => (
              <NotificationRow
                key={item.id}
                item={item}
                currency={branch?.currency}
                last={index === items.length - 1}
                actions={actionsOf(item)}
                onOpen={() => {
                  read(item);
                  // Un aviso de seguridad no lleva a ninguna pantalla: se lee aquí.
                  if (item.href) openNotification(item.href, notificationText(item, { t, formatDate, formatMoney: moneyText }).title, access);
                }}
              />
            ))}
          </ListSection>
        </>
      )}
    </ScreenScroll>
  );
}
