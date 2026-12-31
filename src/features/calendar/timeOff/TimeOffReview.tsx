import * as React from "react";
import { format, parseISO } from "date-fns";
import { CalendarSearch } from "@/icons/glyphs/CalendarSearch";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { calendarLocale } from "@/components/date/calendarLocale";
import { useLocale } from "@/i18n";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ABSENCE_KIND_KEYS, useDecideAbsence, type Absence } from "@/features/team/workforce";
import { PersonAvatar } from "../calendarShared";
import { findBarber, type ModelContext } from "../calendarModel";
import { useApproveBlock, useRemoveBlock, useRhythmQuery } from "../queries";
import { BLOCK_CATEGORY_KEYS, type TimeBlock } from "../types";
import { coverageFor, daysOf } from "./timeOffModel";
import { PanelFooter, PanelHeadLine } from "@/components/overlays";
import { TimeOffDays } from "./TimeOffDays";
import { TimeOffStatusBadge } from "./TimeOffStatusBadge";
import { toastError } from "@/lib/query";

/**
 * Revisar una solicitud antes de aprobarla. En la cabecera, qué es y cuándo; en
 * el cuerpo, quién la pidió y por qué, y los días uno por uno (`TimeOffDays`):
 * las citas que hay que mover y cómo queda el equipo. Aprobar o rechazar (con
 * motivo) queda al pie.
 */

export function AbsenceReview({ absence, absences, ctx, canDecide, onOpenAppointment, onShowInCalendar, onDone }: { absence: Absence; absences: readonly Absence[]; ctx: ModelContext; canDecide: boolean; onOpenAppointment: (date: Date, id: string) => void; /** Ponerla sola en la rejilla, en el primer día que el barbero trabaja. */ onShowInCalendar?: (on: Date) => void; onDone: () => void }) {
  const t = useAppT();
  const { locale } = useLocale();
  const decide = useDecideAbsence();
  const [rejecting, setRejecting] = React.useState(false);
  const [reason, setReason] = React.useState("");
  const dateLocale = calendarLocale(locale);
  const barber = findBarber(ctx.catalog, absence.memberId);
  const days = daysOf(absence.startDate, absence.endDate);
  const coverage = coverageFor(absence, ctx.catalog.barbers, absences);
  const workDays = coverage.filter((day) => day.works).length;
  const rhythm = useRhythmQuery(absence.branchId);
  const range = days.length === 1 ? format(days[0], "EEEE d 'de' MMMM", { locale: dateLocale }) : t("calendar.timeOff.range", { from: format(days[0], "EEE d MMM", { locale: dateLocale }), to: format(days[days.length - 1], "EEE d MMM", { locale: dateLocale }) });
  const title = t("calendar.timeOff.whose", { kind: t(ABSENCE_KIND_KEYS[absence.kind]), name: absence.memberName.split(" ")[0] });
  const when = format(parseISO(absence.requestedAt), "d MMM", { locale: dateLocale });
  const lead = [range, days.length > 1 && t("calendar.timeOff.daysCount", { count: days.length }), workDays < days.length && workDays > 0 && t("calendar.timeOff.worksDays", { count: workDays })].filter(Boolean).join(" · ");

  const run = (decision: "approve" | "reject") =>
    decide.mutate(
      { id: absence.id, decision, reason: decision === "reject" ? reason.trim() : undefined },
      {
        onSuccess: () => {
          toast.success(t(decision === "approve" ? "calendar.timeOff.approved" : "calendar.timeOff.rejected"), { description: absence.memberName });
          onDone();
        },
        onError: toastError,
      }
    );

  return (
    <div className="flex flex-col gap-5" data-testid="time-off-review">
      <PanelHeadLine title={title} lead={<span className="block first-letter:uppercase">{lead}</span>} />
      <Requester
        avatar={<PersonAvatar name={absence.memberName} avatarUrl={barber?.avatarUrl} />}
        note={absence.note}
        by={absence.requestedBy === absence.memberName ? t("calendar.timeOff.requestedOn", { when }) : t("calendar.timeOff.requested", { name: absence.requestedBy, when })}
        badge={absence.status !== "pending" && <TimeOffStatusBadge status={absence.status} />}
        onShow={onShowInCalendar && (() => onShowInCalendar(coverage.find((day) => day.works)?.date ?? days[0]))}
      />
      <TimeOffDays coverage={coverage} affected={absence.affected} ctx={ctx} rhythm={rhythm.data} onOpenAppointment={onOpenAppointment} />

      {canDecide && absence.status === "pending" && (
        <PanelFooter className="gap-2">
          {rejecting && <Input value={reason} onChange={(event) => setReason(event.target.value)} placeholder={t("calendar.timeOff.rejectReason")} aria-label={t("calendar.timeOff.rejectReason")} autoFocus data-testid="time-off-reason" />}
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" disabled={decide.isPending || (rejecting && reason.trim().length < 3)} onClick={() => (rejecting ? run("reject") : setRejecting(true))} data-testid="time-off-reject">
              {t("calendar.timeOff.reject")}
            </Button>
            <Button className="flex-1" disabled={decide.isPending} onClick={() => run("approve")} data-testid="time-off-approve">
              {t("calendar.timeOff.approve")}
            </Button>
          </div>
        </PanelFooter>
      )}
    </div>
  );
}

/** Un bloqueo que puso un barbero y espera aprobación: qué, cuándo y quién lo pidió. */
export function BlockReview({ block, ctx, canDecide, onShowInCalendar, onDone }: { block: TimeBlock; ctx: ModelContext; canDecide: boolean; onShowInCalendar?: () => void; onDone: () => void }) {
  const t = useAppT();
  const { locale } = useLocale();
  const approve = useApproveBlock();
  const remove = useRemoveBlock();
  const barber = findBarber(ctx.catalog, block.barberId);
  const dateLocale = calendarLocale(locale);
  const days = daysOf(block.startDate, block.endDate);
  const when = days.length === 1 ? format(days[0], "EEEE d 'de' MMMM", { locale: dateLocale }) : t("calendar.timeOff.range", { from: format(days[0], "EEE d MMM", { locale: dateLocale }), to: format(days[days.length - 1], "EEE d MMM", { locale: dateLocale }) });
  const done = (key: "calendar.timeOff.approved" | "calendar.timeOff.rejected") => ({
    onSuccess: () => {
      toast.success(t(key), { description: barber?.name });
      onDone();
    },
    onError: toastError,
  });
  return (
    <div className="flex flex-col gap-5" data-testid="block-review">
      <PanelHeadLine title={t(BLOCK_CATEGORY_KEYS[block.category])} lead={<span className="block first-letter:uppercase">{`${when} · ${block.startTime}–${block.endTime}`}</span>} />
      <Requester
        avatar={<PersonAvatar name={barber?.name ?? ""} avatarUrl={barber?.avatarUrl} />}
        name={barber?.name}
        note={block.description}
        by={block.requestedBy && block.requestedBy !== barber?.name ? t("calendar.timeOff.blockRequested", { name: block.requestedBy }) : undefined}
        onShow={onShowInCalendar}
      />
      {canDecide && block.status === "pending" && (
        <PanelFooter className="flex-row gap-2">
          <Button variant="outline" className="flex-1" disabled={remove.isPending} onClick={() => remove.mutate({ id: block.id }, done("calendar.timeOff.rejected"))}>
            {t("calendar.timeOff.reject")}
          </Button>
          <Button className="flex-1" disabled={approve.isPending} onClick={() => approve.mutate(block.id, done("calendar.timeOff.approved"))} data-testid="block-approve">
            {t("calendar.timeOff.approve")}
          </Button>
        </PanelFooter>
      )}
    </div>
  );
}

interface RequesterProps {
  avatar: React.ReactNode;
  /** De quién es, cuando la cabecera no lo dice. */
  name?: string;
  /** Lo que escribió al pedirla. */
  note?: string | null;
  by?: string;
  badge?: React.ReactNode;
  /** Verla sola en la rejilla, como un filtro: las citas se apagan y queda ella. */
  onShow?: () => void;
}

/** Quién la pidió y por qué, en una línea, con el botón para verla en el calendario. */
function Requester({ avatar, name, note, by, badge, onShow }: RequesterProps) {
  const t = useAppT();
  return (
    <div className="flex items-center gap-3 max-lg:flex-wrap">
      {avatar}
      <span className="flex min-w-0 flex-1 flex-col max-lg:basis-40">
        {name && <Text size="sm" weight="medium">{name}</Text>}
        {note && <Text size="sm">«{note}»</Text>}
        {by && <Text size="ui" tone="muted">{by}</Text>}
      </span>
      {badge}
      {onShow && (
        <Button type="button" variant="outline" size="sm" className="shrink-0" onClick={onShow} data-testid="time-off-show">
          <CalendarSearch /> {t("calendar.timeOff.showInCalendar")}
        </Button>
      )}
    </div>
  );
}
