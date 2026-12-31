import { parseISO } from "date-fns";
import { useLocalSearchParams } from "expo-router";
import { View } from "react-native";

import { canEditBlock, canRemoveBlock } from "@/features/calendar/calendarAccess";
import { findBarber } from "@/features/calendar/calendarModel";
import { BLOCK_CATEGORY_KEYS } from "@/features/calendar/types";
import { useApproveBlock, useCalendarBlocks } from "~/data/agendaViews";
import { dayKey, useRemoveBlock } from "~/data/calendar";
import { t } from "~/i18n";
import { ActionFooter, type FooterAction } from "~/vaho/blocks";
import { Avatar, Badge } from "~/vaho/data-display";
import { shortRange } from "~/vaho/date/dateText";
import { OfflineBanner } from "~/vaho/device";
import { useOnline } from "~/vaho/device/network";
import { toastError } from "~/vaho/feedback";
import { InfoCardSkeleton } from "~/vaho/layout";
import { goBack } from "~/vaho/navigation";
import { confirm, RecordScreen } from "~/vaho/overlays";
import { Button } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";

import { agendaNotice } from "./agendaNotice";
import { editBlock, showInAgenda } from "./agendaRoutes";
import { MissingRecord } from "./MissingRecord";
import { blockDay, blockStatus, blockText, TIME_OFF_BADGE } from "./timeOffText";
import { useAgendaDay } from "./useAgendaDay";

/** Un bloqueo: de quién, cuándo y por qué. Si espera aprobación, se decide aquí; si no, se puede quitar. */
export function BlockScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const blocks = useCalendarBlocks();
  const block = blocks.data?.find((item) => item.id === id);
  const { ctx, can, now } = useAgendaDay(dayKey(new Date()));
  const approve = useApproveBlock();
  const remove = useRemoveBlock();
  const isOffline = useOnline() === false;

  if ((blocks.error && !blocks.data) || (blocks.data && !block)) {
    return <MissingRecord error={blocks.data ? null : blocks.error} title="No encontramos este bloqueo" onRetry={blocks.refetch} />;
  }

  const barber = ctx && block ? findBarber(ctx.catalog, block.barberId) : undefined;
  const done = (title: string) => ({
    onSuccess: () => {
      agendaNotice(title, { description: barber?.name });
      goBack();
    },
    onError: toastError,
  });
  const drop = async ({ title, message, label, notice }: { title: string; message: string; label: string; notice: string }) => {
    if (await confirm({ title, message, confirmLabel: label, destructive: true })) remove.mutate({ id }, done(notice));
  };
  const actions: FooterAction[] = !block
    ? []
    : block.status === "pending" && can.canDecideTimeOff
      ? [
          { id: "approve", label: t("calendar.timeOff.approve"), disabled: isOffline, loading: approve.isPending, onSelect: () => approve.mutate(id, done(t("calendar.timeOff.approved"))), testID: "bloqueo-aprobar" },
          { id: "reject", label: t("calendar.timeOff.reject"), disabled: isOffline, onSelect: () => void drop({ title: "¿Rechazar este bloqueo?", message: "Se quita de la agenda y ese rato se puede reservar.", label: t("calendar.timeOff.reject"), notice: t("calendar.timeOff.rejected") }) },
        ]
      : [
          ...(canEditBlock(can, block) ? [{ id: "edit", label: t("calendar.blockOptions.edit"), disabled: isOffline, onSelect: () => editBlock(id), testID: "bloqueo-editar" }] : []),
          ...(canRemoveBlock(can, block) ? [{ id: "remove", label: "Quitar el bloqueo", tone: "danger", disabled: isOffline, loading: remove.isPending, onSelect: () => void drop({ title: "¿Quitar este bloqueo?", message: "Ese rato se podrá reservar.", label: "Quitar", notice: "Bloqueo quitado" }) } satisfies FooterAction] : []),
        ];
  const status = block ? TIME_OFF_BADGE[blockStatus(block)] : null;

  return (
    <RecordScreen
      ids={[id]}
      openId={id}
      onOpenChange={() => undefined}
      title={block ? t(BLOCK_CATEGORY_KEYS[block.category]) : "Abriendo el bloqueo"}
      titleLeading={<Avatar name={barber?.name ?? ""} src={barber?.avatarUrl} size="lg" />}
      description={barber?.name}
      footer={actions.length ? <ActionFooter busy={approve.isPending || remove.isPending} actions={actions} /> : undefined}
    >
      <OfflineBanner lastSync={blocks.dataUpdatedAt ? new Date(blocks.dataUpdatedAt) : undefined} />
      {block && status ? (
        <View className="gap-3">
          <View className="flex-row">
            <Badge variant={status.variant}>{status.label}</Badge>
          </View>
          <Text weight="semibold">{blockText(block, now)}</Text>
          {block.repeat === "none" ? null : <Text size="sm">{shortRange(parseISO(block.startDate), parseISO(block.endDate), now)}</Text>}
          {block.description ? <Text>{`«${block.description}»`}</Text> : null}
          {block.requestedBy ? (
            <Text size="sm" tone="muted">
              {t("calendar.timeOff.blockRequested", { name: block.requestedBy })}
            </Text>
          ) : null}
          <Button variant="outline" onPress={() => showInAgenda(dayKey(blockDay(block, now)), { barberId: block.barberId, timeOff: { type: "block", id: block.id } })} testID="bloqueo-ver">
            {t("calendar.timeOff.showInCalendar")}
          </Button>
        </View>
      ) : (
        <InfoCardSkeleton rows={3} />
      )}
    </RecordScreen>
  );
}
