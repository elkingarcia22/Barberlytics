import * as React from "react";
import { View } from "react-native";

import { findBarber } from "@/features/calendar/calendarModel";
import { ABSENCE_BLOCK_PREFIX } from "@/features/calendar/timeOff/timeOffModel";
import { BLOCK_CATEGORY_KEYS, type TimeBlock } from "@/features/calendar/types";
import { absenceKindSchema, type Absence, type AbsenceKind } from "@/features/team/absenceTypes";
import { describeError } from "@/lib/api/errors";
import { useAbsences, useCalendarBlocks } from "~/data/agendaViews";
import { dayKey } from "~/data/calendar";
import { t } from "~/i18n";
import { useSession } from "~/session/SessionProvider";
import type { RailAction } from "~/vaho/actions";
import { Badge, IconTile } from "~/vaho/data-display";
import { OfflineBanner } from "~/vaho/device";
import { useOfflineBlock } from "~/vaho/device/network";
import { EmptyState } from "~/vaho/feedback";
import { FilterChips, useFilterSheet, type ActiveFilter } from "~/vaho/filters";
import { Field } from "~/vaho/forms";
import { DataList, type ListItemSpec } from "~/vaho/lists";
import { RadioGroup, SegmentedControl } from "~/vaho/selection";

import { addAbsence, newBlock, openAbsence, openBlockReview } from "./agendaRoutes";
import { countText } from "./agendaText";
import { ABSENCE_KIND, blockStatus, blockText, daysText, TIME_OFF_BADGE } from "./timeOffText";
import { useAgendaDay } from "./useAgendaDay";

type Kind = "all" | AbsenceKind | "block";
type Status = "pending" | "approved" | "all";
export type TimeOffRow = { id: string; type: "absence"; status: Absence["status"]; endDate: string; startDate: string; absence: Absence } | { id: string; type: "block"; status: Absence["status"]; endDate: string; startDate: string; block: TimeBlock };

/** Ausencias y bloqueos en una sola lista, de hoy en adelante: lo que falta por aprobar, primero. */
export function timeOffRows(absences: readonly Absence[], blocks: readonly TimeBlock[], today: string): readonly TimeOffRow[] {
  const rows: TimeOffRow[] = [
    ...absences.filter(({ status }) => status !== "rejected").map((absence): TimeOffRow => ({ id: absence.id, type: "absence", status: absence.status, startDate: absence.startDate, endDate: absence.endDate, absence })),
    // Una ausencia aprobada deja su propio bloqueo en la agenda: contarlo sería contarla dos veces.
    ...blocks.filter(({ id }) => !id.startsWith(ABSENCE_BLOCK_PREFIX)).map((block): TimeOffRow => ({ id: block.id, type: "block", status: blockStatus(block), startDate: block.startDate, endDate: block.endDate, block })),
  ];
  const order = (row: TimeOffRow) => (row.status === "pending" ? 0 : 1);
  return rows.filter(({ endDate }) => endDate >= today).sort((a, b) => order(a) - order(b) || a.startDate.localeCompare(b.startDate));
}

const KIND_LABEL: Readonly<Record<Kind, string>> = {
  all: t("calendar.timeOff.all"),
  ...{ vacation: ABSENCE_KIND.vacation.label, sick: ABSENCE_KIND.sick.label, personal: ABSENCE_KIND.personal.label },
  block: t("calendar.timeOff.blocks"),
};
const KINDS: readonly Kind[] = ["all", ...absenceKindSchema.options, "block"];

/** Vacaciones, incapacidades, permisos y bloqueos: verlos, pedirlos y, quien puede, aprobarlos. */
export function TimeOffScreen() {
  const { status: session } = useSession();
  const [today] = React.useState(() => dayKey(new Date()));
  const { ctx, can, now, refetch } = useAgendaDay(today);
  const absences = useAbsences();
  const blocks = useCalendarBlocks();
  const offline = useOfflineBlock("Pedir una ausencia");
  const [picked, setStatus] = React.useState<Status | null>(null);
  const [kind, setKind] = React.useState<Kind>("all");

  const isReady = Boolean(absences.data && blocks.data);
  const all = timeOffRows(absences.data ?? [], blocks.data ?? [], today);
  const pending = all.filter((row) => row.status === "pending").length;
  // Sin nada por aprobar, entrar a una lista vacía no ayuda: se ven todas.
  const status = picked ?? (isReady && pending === 0 ? "all" : "pending");
  const rows = all.filter((row) => (status === "all" || row.status === status) && (kind === "all" || (row.type === "block" ? kind === "block" : row.absence.kind === kind)));
  const error = isReady ? null : (absences.error ?? blocks.error);
  const reload = () => Promise.all([absences.refetch({ throwOnError: true }), blocks.refetch({ throwOnError: true }), refetch()]);

  const active: ActiveFilter[] = kind === "all" ? [] : [{ id: "kind", label: KIND_LABEL[kind], onRemove: () => setKind("all") }];
  const openFilters = useFilterSheet({
    title: t("calendar.filters.button"),
    count: active.length,
    resultCount: rows.length,
    noun: "resultado",
    nounPlural: "resultados",
    onClear: () => setKind("all"),
    render: () => (
      <Field label={t("calendar.timeOff.what")}>
        <RadioGroup aria-label={t("calendar.timeOff.what")} options={KINDS.map((value) => ({ value, label: KIND_LABEL[value] }))} value={kind} onValueChange={(value) => setKind(value as Kind)} />
      </Field>
    ),
  });

  const item = (row: TimeOffRow): ListItemSpec => {
    const { variant, label } = TIME_OFF_BADGE[row.status];
    const badge = <Badge variant={variant}>{label}</Badge>;
    if (row.type === "block") {
      const barber = ctx ? findBarber(ctx.catalog, row.block.barberId) : undefined;
      return {
        leading: <IconTile icon="lock" tone={row.status === "pending" ? "warning" : "neutral"} />,
        title: [t(BLOCK_CATEGORY_KEYS[row.block.category]), barber?.name.split(" ")[0]].filter(Boolean).join(" · "),
        description: blockText(row.block, now),
        descriptionLines: 2,
        badge,
      };
    }
    const { absence } = row;
    return {
      leading: <IconTile icon={ABSENCE_KIND[absence.kind].icon} tone={row.status === "pending" ? "warning" : "neutral"} />,
      title: `${ABSENCE_KIND[absence.kind].label} · ${absence.memberName.split(" ")[0]}`,
      description: [daysText(row.startDate, row.endDate, now), absence.affected.length ? countText(absence.affected.length) : null].filter(Boolean).join(" · "),
      descriptionLines: 2,
      badge,
    };
  };

  const actions: RailAction[] = [
    { id: "add", label: "Pedir una ausencia", icon: "plus", scope: ["screen"], primary: true, create: true, blockedReason: offline ?? null, onSelect: () => addAbsence() },
    { id: "filters", label: t("calendar.filters.button"), icon: "filter", scope: ["screen"], group: "view", value: active.length ? t("calendar.compact.filtersOn", { count: active.length }) : undefined, onSelect: openFilters },
    ...(can.canCreateBlock ? [{ id: "block", label: t("calendar.block.title"), icon: "lock" as const, scope: ["screen" as const], group: "do" as const, blockedReason: offline ? "Sin conexión. Bloquear un rato necesita internet." : null, onSelect: () => newBlock(today) }] : []),
  ];

  return (
    <DataList
      title={t("calendar.timeOff.title")}
      rows={rows}
      getRowId={(row) => row.id}
      item={item}
      noun="ausencia"
      gender="f"
      onRowPress={(row) => (row.type === "absence" ? openAbsence(row.id) : openBlockReview(row.id))}
      loading={!isReady && !error && session !== "demo"}
      error={error ? describeError(error).title : null}
      onRetry={() => void reload().catch(() => undefined)}
      onRefresh={reload}
      screenActions={actions}
      emptyState={<EmptyState icon="calendar" title={status === "pending" ? t("calendar.timeOff.emptyPending") : t("calendar.timeOff.empty")} description={t("calendar.timeOff.emptyHint")} />}
      header={
        <>
          <OfflineBanner lastSync={absences.dataUpdatedAt ? new Date(absences.dataUpdatedAt) : undefined} />
          <View className="px-page pb-3">
            <SegmentedControl
              aria-label={t("calendar.timeOff.show")}
              value={status}
              onValueChange={(value) => setStatus(value as Status)}
              options={[
                { value: "pending", label: t("calendar.timeOff.pending"), count: pending || undefined },
                { value: "approved", label: t("calendar.timeOff.approvedShort") },
                { value: "all", label: t("calendar.timeOff.all") },
              ]}
            />
          </View>
          {active.length ? (
            <View className="pb-3">
              <FilterChips filters={active} />
            </View>
          ) : null}
        </>
      }
    />
  );
}
