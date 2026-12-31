import * as React from "react";
import { useNavigate, useSearchParams } from "react-router";
import {
  addDays,
  addWeeks,
  format,
  isValid,
  parseISO,
  startOfWeek,
} from "date-fns";
import { CalendarDays } from "@/icons/glyphs/CalendarDays";
import { ChevronLeft } from "@/icons/glyphs/ChevronLeft";
import { Copy } from "@/icons/glyphs/Copy";
import { ChevronRight } from "@/icons/glyphs/ChevronRight";
import { Pencil } from "@/icons/glyphs/Pencil";
import { RotateCcw } from "@/icons/glyphs/RotateCcw";
import { Trash2 } from "@/icons/glyphs/Trash2";
import { UserRound } from "@/icons/glyphs/UserRound";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { useAccess } from "@/features/access";
import { useLocale } from "@/i18n";
import { describeError } from "@/lib/api";
import { QueryBoundary } from "@/lib/query";
import { calendarLocale } from "@/components/date/calendarLocale";
import { EmptyState, LoadingRegion, SkeletonTableRows } from "@/components/feedback";
import { Button } from "@/components/ui/button";
import {
  ShiftWeekGrid,
  type ShiftDay,
  type ShiftRow,
} from "@/components/scheduling";
import { EditShiftDrawer } from "./EditShiftDrawer";
import { hoursAccess } from "./hours/shiftEditing";
import { SchedulePlansView } from "./hours/SchedulePlansView";
import { ClosuresView } from "./hours/ClosuresView";
import {
  useClearOverride,
  useCopyWeek,
  useSetOverride,
  useWeekQuery,
} from "./queries";
import type { WeekRow } from "./types";
import { useBranchId } from "./teamUtils";
import { ListGroupSkeleton } from "./teamShared";
import { ConfirmDialog } from "@/components/overlays";
import { TimesheetView } from "./operations/TimesheetView";
import { ModuleShell, PageActions } from "@/components/blocks";
import { PeriodStepper } from "@/components/date/PeriodStepper";
import { DayShiftsList } from "./hours/DayShiftsList";
import { useCompactViewport } from "@/lib/viewport";

/**
 * Horas de trabajo: el turno de cada barbero, semana por semana. Tocar un
 * turno abre el mismo editor que el calendario (solo ese día o «este y los
 * siguientes»); la semana pasada se copia con un botón. El horario fijo
 * completo sigue en la ficha.
 */

const capitalize = (value: string) =>
  value.charAt(0).toUpperCase() + value.slice(1);

export function WorkHoursPage({ now }: { now?: Date } = {}) {
  const t = useAppT();
  const compact = useCompactViewport();
  const navigate = useNavigate();
  const { locale, formatNumber } = useLocale();
  // Ver la semana del equipo no es cambiarla: los turnos de un día van por «Equipo · Editar».
  const access = useAccess();
  const canEdit = access.can("team", "edit");
  // Cambiar el turno de un día: también recepción y el barbero de renta (el suyo), como en el calendario.
  const hours = hoursAccess(access);
  const dateLocale = calendarLocale(locale);
  const branchId = useBranchId();
  const [searchParams, setSearchParams] = useSearchParams();
  const today = React.useMemo(() => now ?? new Date(), [now]);
  const thisWeek = startOfWeek(today, { weekStartsOn: 1 });
  const weekParam = searchParams.get("semana");
  const parsed = weekParam ? parseISO(weekParam) : null;
  const weekStart =
    parsed && isValid(parsed)
      ? startOfWeek(parsed, { weekStartsOn: 1 })
      : thisWeek;
  const weekKey = format(weekStart, "yyyy-MM-dd");
  const setWeek = (next: Date) =>
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current);
        const key = format(next, "yyyy-MM-dd");
        if (key === format(thisWeek, "yyyy-MM-dd")) params.delete("semana");
        else params.set("semana", key);
        return params;
      },
      { replace: true },
    );

  const week = useWeekQuery(branchId, weekKey);
  // «Fichajes»: lo que marcó cada empleado esa semana, contra su horario (solo quien gestiona).
  const manages = access.role === "owner" || access.role === "admin";
  const views = manages
    ? ["turnos", "horarios", "cierres", "fichajes"]
    : ["turnos", "horarios", "cierres"];
  const requested = searchParams.get("vista") ?? "turnos";
  const view = views.includes(requested) ? requested : "turnos";
  const setView = (next: string) =>
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current);
        if (next === "turnos") params.delete("vista");
        else params.set("vista", next);
        return params;
      },
      { replace: true },
    );
  const setOverride = useSetOverride();
  const clearOverride = useClearOverride();
  const copyWeek = useCopyWeek();
  /** El turno que se va a borrar: se confirma antes. */
  const [clearing, setClearing] = React.useState<{ memberId: string; name: string; date: string } | null>(null);
  const [editing, setEditing] = React.useState<{
    row: WeekRow;
    day: ShiftDay;
  } | null>(null);
  const days = React.useMemo(
    () => Array.from({ length: 7 }, (_, index) => addDays(weekStart, index)),
    [weekStart],
  );
  const rangeLabel = `${format(days[0], "d MMM", { locale: dateLocale })} – ${format(days[6], "d MMM", { locale: dateLocale })}`;
  const fail = (error: unknown) =>
    toast.error(describeError(error).title, {
      description: describeError(error).description,
    });

  const isThisWeek = weekKey === format(thisWeek, "yyyy-MM-dd");
  const copyPrevious = () =>
    copyWeek.mutate(
      { branchId, from: format(addWeeks(weekStart, -1), "yyyy-MM-dd"), to: weekKey },
      {
        onSuccess: (result) => toast.success(result.changed > 0 ? t("hours.week.copied", { count: result.changed }) : t("hours.week.copiedNone")),
        onError: fail,
      },
    );

  const rows: ShiftRow[] = (week.data?.rows ?? []).map((row) => ({
    id: row.memberId,
    name: row.name,
    avatarUrl: row.avatarUrl,
    days: row.days.map((day) => ({
      date: parseISO(day.date),
      range: day.range,
      overridden: day.overridden,
    })),
  }));
  const workingToday = (week.data?.rows ?? []).filter((row) =>
    row.days.some(
      (day) => day.date === format(today, "yyyy-MM-dd") && day.range,
    ),
  ).length;

  return (
    <ModuleShell
      className="space-y-4"
      breadcrumbs={[{ label: t("team.title"), onClick: () => navigate("/usuarios") }, t("teamHours.title")]}
      title={t("teamHours.title")}
      description={t("teamHours.description")}
      phoneDescription={false}
      back
      actions={
        // En escritorio estos dos van en la barra de la semana; en el teléfono, en la fila de acciones.
        compact && (view === "turnos" || view === "fichajes") ? (
          <PageActions
            isBlocked={editing !== null || clearing !== null}
            actions={[
              ...(isThisWeek ? [] : [{ id: "this-week", label: t("teamHours.thisWeek"), icon: <CalendarDays className="size-5" />, onSelect: () => setWeek(thisWeek) }]),
              ...(canEdit && view === "turnos" ? [{ id: "copy-week", label: t("hours.week.copyPrevious"), icon: <Copy className="size-5" />, disabled: copyWeek.isPending, onSelect: copyPrevious }] : []),
            ]}
          />
        ) : undefined
      }
      meta={
        week.data ? (
          <>
            <span>{t("teamHours.barbers", { count: formatNumber(week.data.rows.length) })}</span>
            <span>{t("teamHours.workingToday", { count: formatNumber(workingToday) })}</span>
          </>
        ) : undefined
      }
      tabs={[
        { id: "turnos", label: t("teamHours.tab.shifts") },
        { id: "horarios", label: t("hours.tab.plans") },
        { id: "cierres", label: t("hours.tab.closures") },
        ...(manages ? [{ id: "fichajes", label: t("teamHours.tab.clock") }] : []),
      ]}
      tab={view}
      onTabChange={setView}
    >
      {compact && (view === "turnos" || view === "fichajes") && (
        <PeriodStepper variant="spread" testId="hours-week-nav" label={capitalize(rangeLabel)} onStep={(direction) => setWeek(addWeeks(weekStart, direction))} previousLabel={t("teamHours.prevWeek")} nextLabel={t("teamHours.nextWeek")} />
      )}
      {!compact && (view === "turnos" || view === "fichajes") && (
        <div
          className="flex flex-wrap items-center gap-2"
          data-testid="hours-toolbar"
        >
          <Button
            variant="outline"
            size="icon"
            aria-label={t("teamHours.prevWeek")}
            onClick={() => setWeek(addWeeks(weekStart, -1))}
          >
            <ChevronLeft />
          </Button>
          <span className="min-w-[10rem] text-center text-sm font-semibold text-text-primary">
            {capitalize(rangeLabel)}
          </span>
          <Button
            variant="outline"
            size="icon"
            aria-label={t("teamHours.nextWeek")}
            onClick={() => setWeek(addWeeks(weekStart, 1))}
          >
            <ChevronRight />
          </Button>
          {!isThisWeek && (
            <Button variant="outline" onClick={() => setWeek(thisWeek)}>
              {t("teamHours.thisWeek")}
            </Button>
          )}
          {/* Repetir la semana pasada tal cual (con sus cambios de día), como en las apps de turnos. */}
          {canEdit && view === "turnos" && (
            <Button
              variant="outline"
              className="ml-auto"
              disabled={copyWeek.isPending}
              onClick={copyPrevious}
              data-testid="hours-copy-week"
            >
              <Copy /> {t("hours.week.copyPrevious")}
            </Button>
          )}
        </div>
      )}

      {view === "horarios" ? (
        <SchedulePlansView
          branchId={branchId}
          rows={week.data?.rows ?? []}
          rowsLoading={week.isPending}
          access={hours}
          manages={manages}
          today={today}
        />
      ) : view === "cierres" ? (
        <ClosuresView branchId={branchId} manages={manages} today={today} />
      ) : view === "fichajes" ? (
        <TimesheetView
          branchId={branchId}
          from={weekKey}
          to={format(days[6], "yyyy-MM-dd")}
        />
      ) : (
        <QueryBoundary
          query={week}
          loading={
            compact ? <ListGroupSkeleton rows={8} /> :
            /* El mismo marco de la rejilla de turnos: persona y los siete días. */
            <LoadingRegion className="overflow-hidden rounded-xl border border-border bg-surface">
              <SkeletonTableRows columns={8} rows={8} />
            </LoadingRegion>
          }
          empty={{
            when: (data) => data.rows.length === 0,
            render: (
              <EmptyState
                icon="users"
                title={t("teamHours.empty")}
                description={t("teamHours.emptyHint")}
              />
            ),
          }}
        >
          {(data) => compact ? (
            <DayShiftsList
              weekStart={weekStart}
              today={today}
              rows={data.rows}
              closures={data.closures ?? []}
              access={hours}
              canSeeCalendar={(memberId) => canEdit || memberId === access.member?.id}
              onEdit={(row, day) => setEditing({ row, day })}
              onOpenProfile={(memberId) => navigate(`/usuarios/miembros/${memberId}?pestana=calendario`)}
              onOpenCalendar={(memberId) => navigate(`/calendario?equipo=${memberId}`)}
            />
          ) : (
            <ShiftWeekGrid
              days={days}
              rows={rows}
              today={today}
              rowActions={(row) => [
                {
                  id: "profile",
                  label: t("teamHours.openProfile"),
                  icon: <UserRound className="size-4" />,
                  onSelect: () =>
                    navigate(`/usuarios/miembros/${row.id}?pestana=calendario`),
                },
                ...(canEdit || row.id === access.member?.id
                  ? [
                      {
                        id: "calendar",
                        label: t("teamMember.action.schedule"),
                        icon: <CalendarDays className="size-4" />,
                        onSelect: () =>
                          navigate(`/calendario?equipo=${row.id}`),
                      },
                    ]
                  : []),
              ]}
              shiftActions={(row, day) => {
                const source = data.rows.find(
                  (item) => item.memberId === row.id,
                );
                if (!source || !hours.canEditDay(row.id)) return [];
                const key = format(day.date, "yyyy-MM-dd");
                return [
                  {
                    id: "edit",
                    label: t("teamHours.editDay"),
                    icon: <Pencil className="size-4" />,
                    onSelect: () => setEditing({ row: source, day }),
                  },
                  ...(day.range
                    ? [
                        {
                          id: "clear",
                          label: t("teamHours.deleteShift"),
                          icon: <Trash2 className="size-4" />,
                          onSelect: () => setClearing({ memberId: row.id, name: row.name, date: key }),
                        },
                      ]
                    : []),
                  ...(day.overridden
                    ? [
                        {
                          id: "restore",
                          label: t("teamHours.restoreFixed"),
                          icon: <RotateCcw className="size-4" />,
                          onSelect: () =>
                            clearOverride.mutate(
                              { memberId: row.id, date: key },
                              {
                                onSuccess: () =>
                                  toast.success(t("teamHours.restored")),
                                onError: fail,
                              },
                            ),
                        },
                      ]
                    : []),
                ];
              }}
            />
          )}
        </QueryBoundary>
      )}

      <EditShiftDrawer
        open={editing !== null}
        onOpenChange={(open) => !open && setEditing(null)}
        row={editing?.row ?? null}
        day={editing?.day ?? null}
        onOpenAppointment={(item) =>
          navigate(`/calendario?fecha=${item.date}&cita=${item.id}`)
        }
        closure={
          editing
            ? (week.data?.closures?.find(
                (item) => item.date === format(editing.day.date, "yyyy-MM-dd"),
              ) ?? null)
            : null
        }
      />
      <ConfirmDialog
        open={clearing !== null}
        onOpenChange={(open) => !open && setClearing(null)}
        variant="destructive"
        title={t("teamHours.deleteShiftTitle", { name: clearing?.name ?? "" })}
        description={t("teamHours.deleteShiftHint")}
        confirmLabel={t("action.delete")}
        cancelLabel={t("common.cancel")}
        loading={setOverride.isPending}
        onConfirm={() =>
          clearing &&
          setOverride.mutate(
            { memberId: clearing.memberId, date: clearing.date, range: null },
            { onSuccess: () => toast.success(t("teamHours.cleared")), onError: fail, onSettled: () => setClearing(null) },
          )
        }
      />
    </ModuleShell>
  );
}
