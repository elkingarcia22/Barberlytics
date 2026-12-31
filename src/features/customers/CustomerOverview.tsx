import * as React from "react";
import { Cake } from "@/icons/glyphs/Cake";
import { CalendarClock } from "@/icons/glyphs/CalendarClock";
import { CreditCard } from "@/icons/glyphs/CreditCard";
import { Flag } from "@/icons/glyphs/Flag";
import { HeartPulse } from "@/icons/glyphs/HeartPulse";
import { Mail } from "@/icons/glyphs/Mail";
import { MapPin } from "@/icons/glyphs/MapPin";
import { Megaphone } from "@/icons/glyphs/Megaphone";
import { Pencil } from "@/icons/glyphs/Pencil";
import { Phone } from "@/icons/glyphs/Phone";
import { Plus } from "@/icons/glyphs/Plus";
import { Store } from "@/icons/glyphs/Store";
import { UserRound } from "@/icons/glyphs/UserRound";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { MetricCard, goldCss } from "@/components/charts";
import { StatusBadge } from "@/components/data-display/StatusBadge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/typography";
import { CONDUCT_REASON_KEYS, NOTE_KIND_KEYS, noteKindSchema, type NoteKind } from "@/features/calendar/types";
import { useCustomerPermissions } from "./customerAccess";
import { ClientNoteList, NoteKindChips } from "@/features/calendar/clientNotes/ClientNotes";
import { InfoRow } from "@/features/team/teamShared";
import { CustomerContactLog, CustomerWallet } from "./CustomerRelationship";
import { CustomerNextVisit } from "./CustomerNextVisit";
import { CustomerPrivacy } from "./CustomerPrivacy";
import { APPOINTMENT_STATUS_BADGE, SOURCE_KEYS, branchName, daysToBirthday, formatAgo, maskPhone } from "./customersUtils";
import { CustomerTags, LastCutCard, ReferralCard } from "./CustomerLoyalty";
import { APPOINTMENT_STATUS_KEYS, type CustomerAppointment, type CustomerDetail } from "./types";
import { InfoCard, Stat } from "@/components/layout";

const DATE_LONG: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" };
const DATE_TIME: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" };
const BIRTHDAY: Intl.DateTimeFormatOptions = { day: "numeric", month: "long" };

export interface CustomerOverviewProps {
  customer: CustomerDetail;
  formatMoney: (value: number) => string;
  onAddNote: () => void;
  /** Sin permiso de edición no llega y el botón no aparece. */
  onEdit?: () => void;
  onSeeAppointments: () => void;
  /** Abre la pestaña de cortes (fórmula y fotos). */
  onOpenCuts?: () => void;
  /** Quien gestiona clientes pone y quita etiquetas; el barbero solo las ve. */
  canTag?: boolean;
  /** Teléfono, correo, dirección y notas médicas (`client-info`·active). */
  showContact?: boolean;
  /** Valor de vida, ticket e importes: recepción no los ve. */
  showMoney?: boolean;
}

/**
 * El resumen de un cliente: lo que hay que saber antes de atenderle arriba
 * —alergias, medicamentos y la actitud que reportó el equipo—, cuánto vale y cómo se porta con sus citas, qué
 * viene ahora, sus notas y sus datos. Todo en una pantalla: el perfil ya no
 * es una pestaña aparte. Lo reservado (contacto, notas médicas, dinero) se
 * omite según el rol de quien mira.
 */
export function CustomerOverview({ customer, formatMoney, onAddNote, onEdit, onSeeAppointments, onOpenCuts, canTag = false, showContact = true, showMoney = true }: CustomerOverviewProps) {
  const t = useAppT();
  const { formatNumber, formatRelativeTime } = useLocale();
  const percent = (value: number) => `${formatNumber(value, { maximumFractionDigits: 1 })}%`;
  const medical = showContact ? customer.notes.filter((note) => note.kind !== "note") : [];
  const next = customer.appointments.find((item) => item.status === "scheduled");
  const last = customer.appointments.find((item) => item.id === customer.lastAppointmentId);
  return (
    <div className="space-y-section">
      {medical.length > 0 && (
        <Alert className="border-status-warning/30 bg-status-warning/10" data-testid="customer-medical">
          <HeartPulse className="text-status-warning" />
          <AlertTitle>{t("customers.overview.medicalTitle")}</AlertTitle>
          <AlertDescription>
            <ul className="space-y-1">
              {medical.map((note) => (
                <li key={note.id}>
                  <span className="font-medium text-text-primary">{t(NOTE_KIND_KEYS[note.kind])}:</span> {note.text}
                </li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      <CustomerConductAlert customer={customer} />

      <section aria-label={t("customers.overview.valueAria")} className={showMoney ? "grid gap-stack sm:grid-cols-2 xl:grid-cols-4" : "grid gap-stack sm:grid-cols-2"} data-testid="customer-value">
        {showMoney && (
          <>
            <MetricCard label={t("customers.overview.ltv")} value={formatMoney(customer.ltv)} caption={t("customers.overview.ltvCaption", { count: customer.stats.transactions })} hint={t("customers.overview.ltvHint")} tone="brand" icon="chart" />
            <MetricCard label={t("customers.overview.avgTicket")} value={customer.stats.avgTicket === 0 ? "—" : formatMoney(customer.stats.avgTicket)} caption={t("customers.overview.avgTicketCaption")} tone="positive" icon="file" />
          </>
        )}
        <MetricCard label={t("customers.overview.visits")} value={formatNumber(customer.visits)} caption={customer.lastVisitAt ? t("customers.overview.lastVisit", { when: formatAgo(customer.lastVisitAt, formatRelativeTime) }) : t("customers.neverVisited")} tone="brand" icon="calendar" />
        <MetricCard
          label={t("customers.overview.frequency")}
          value={customer.visitEveryDays === null ? "—" : t("customers.everyDays", { count: customer.visitEveryDays })}
          caption={customer.visitEveryDays === null ? t("customers.overview.frequencyEmpty") : t("customers.overview.frequencyCaption")}
          hint={t("customers.overview.frequencyHint")}
          tone="warning"
          icon="clock"
        />
      </section>

      <div className="grid items-start gap-stack lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="space-y-stack">
          <InfoCard title={t("customers.overview.reliability")} description={t("customers.overview.reliabilityHint")}>
            <ReliabilityBar completed={customer.stats.completedRate} cancelled={customer.stats.cancelledRate} noShow={customer.stats.noShowRate} format={percent} />
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <Stat label={t("customers.overview.rebook")}>{customer.visits < 2 ? "—" : percent(customer.stats.rebookRate)}</Stat>
              <Stat label={t("customers.overview.leadTime")}>{customer.stats.leadTimeDays === 0 ? "—" : t("customers.overview.leadTimeValue", { count: customer.stats.leadTimeDays })}</Stat>
              <Stat label={t("customers.column.barber")}>{customer.preferredBarber ?? t("customers.noPreference")}</Stat>
            </div>
          </InfoCard>

          <CustomerNotes customer={customer} onAddNote={onAddNote} showMedical={showContact} />

          <CustomerContactLog customerId={customer.id} />

          <CustomerPrivacy customer={customer} />
        </div>

        <div className="space-y-stack">
          <InfoCard
            title={next ? t("customers.overview.nextAppointment") : t("customers.overview.lastAppointment")}
            actions={
              <Button size="xs" variant="ghost" onClick={onSeeAppointments}>
                {t("customers.overview.seeAll")}
              </Button>
            }
          >
            {next || last ? <AppointmentSummary appointment={(next ?? last) as CustomerAppointment} formatMoney={showMoney ? formatMoney : null} /> : <Text variant="muted">{t("customers.overview.noAppointments")}</Text>}
          </InfoCard>

          {onOpenCuts && <LastCutCard customer={customer} onOpenCuts={onOpenCuts} />}

          <CustomerNextVisit customerId={customer.id} />

          <CustomerTags customer={customer} canEdit={canTag} />

          <ReferralCard customer={customer} formatMoney={formatMoney} showMoney={showMoney} />

          <CustomerWallet customerId={customer.id} formatMoney={formatMoney} showMoney={showMoney} showContact={showContact} />

          <CustomerContactCard customer={customer} onEdit={onEdit} showContact={showContact} />
        </div>
      </div>
    </div>
  );
}

/** La actitud que reportó el equipo (grosero, regatea…): va arriba de la ficha, antes de atenderlo. */
export function CustomerConductAlert({ customer }: { customer: CustomerDetail }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  if (customer.conduct.length === 0) return null;
  return (
      <Alert variant="destructive" data-testid="customer-conduct">
        <Flag />
        <AlertTitle>{customer.conduct.length > 1 ? t("calendar.conduct.count", { count: customer.conduct.length }) : t("calendar.conduct.tag")}</AlertTitle>
        <AlertDescription>
          <ul className="space-y-1">
            {customer.conduct.map((report) => (
              <li key={report.id}>
                <span className="font-medium">{report.reasons.map((reason) => t(CONDUCT_REASON_KEYS[reason])).join(" · ")}</span>
                {report.text && <> — {report.text}</>}
                <span className="text-text-muted"> · {t("calendar.conduct.meta", { by: report.by, date: formatDate(new Date(report.createdAt), DATE_LONG) })}</span>
              </li>
            ))}
          </ul>
        </AlertDescription>
      </Alert>
  );
}

/**
 * Los datos del cliente: contacto, sede, cumpleaños, dirección, si solo reserva en línea, cómo llegó y desde
 * cuándo es cliente. Lo de contacto se omite para quien no lo ve; sin `onEdit` no hay botón de editar.
 */
export function CustomerContactCard({ customer, onEdit, showContact = true, since }: { customer: CustomerDetail; onEdit?: () => void; showContact?: boolean; /** «Cliente desde» de otra fuente (en Clientes 2, su primera visita completada). */ since?: string | null }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const birthdayIn = daysToBirthday(customer.birthDate);
  const place = [customer.address, customer.city, customer.state, customer.country].filter(Boolean).join(", ");
  return (
    <InfoCard
      title={t("customers.overview.contact")}
      description={showContact ? undefined : t("customers.profile.contactHidden")}
      actions={
        onEdit && (
          <Button size="xs" variant="outline" onClick={onEdit} data-testid="customer-edit-contact">
            <Pencil /> {t("action.edit")}
          </Button>
        )
      }
    >
      {/* Primero lo que cambia cómo se le atiende: si el equipo reportó mala actitud (se reporta al cerrar la cita). */}
      <InfoRow icon={<Flag />} label={t("customers.overview.conduct")}>
        {customer.conduct.length === 0 ? (
          t("customers.overview.conductNone")
        ) : (
          <ul className="space-y-1" data-testid="customer-conduct">
            {customer.conduct.map((report) => (
              <li key={report.id}>
                <span className="font-medium text-status-negative">{report.reasons.map((reason) => t(CONDUCT_REASON_KEYS[reason])).join(" · ")}</span>
                {report.text && <> — {report.text}</>}
                <span className="block text-ui text-text-muted">{t("calendar.conduct.meta", { by: report.by, date: formatDate(new Date(report.createdAt), DATE_LONG) })}</span>
              </li>
            ))}
          </ul>
        )}
      </InfoRow>
      {showContact && (
        <>
          <InfoRow icon={<Phone />} label={t("customers.form.phone")}>
            <span className="tabular-nums">{maskPhone(customer.phone)}</span>
          </InfoRow>
          <InfoRow icon={<Mail />} label={t("customers.form.email")}>
            <span className="break-all">{customer.email}</span>
          </InfoRow>
        </>
      )}
      <InfoRow icon={<Store />} label={t("customers.column.branch")}>
        {branchName(customer.branchId)}
      </InfoRow>
      <InfoRow icon={<Cake />} label={t("customers.overview.birthday")}>
        {customer.birthDate === null ? t("customers.overview.notSet") : `${formatDate(new Date(`${customer.birthDate}T12:00:00`), BIRTHDAY)}${birthdayIn !== null && birthdayIn <= 30 ? ` · ${birthdayIn === 0 ? t("customers.overview.birthdayToday") : t("customers.overview.birthdayIn", { count: birthdayIn })}` : ""}`}
      </InfoRow>
      {showContact && (
        <InfoRow icon={<MapPin />} label={t("customers.form.address")}>
          {place || t("customers.overview.notSet")}
        </InfoRow>
      )}
      <InfoRow icon={<CreditCard />} label={t("customers.form.onlineOnly")}>
        {customer.onlineOnly ? t("customers.overview.onlineOnlyOn") : t("customers.overview.onlineOnlyOff")}
      </InfoRow>
      <InfoRow icon={<Megaphone />} label={t("customers.form.source")}>
        {customer.source ? t(SOURCE_KEYS[customer.source]) : t("customers.overview.notSet")}
      </InfoRow>
      <InfoRow icon={<UserRound />} label={t("customers.column.since")}>
        {formatDate(new Date(since ?? customer.createdAt), DATE_LONG)}
      </InfoRow>
    </InfoCard>
  );
}

interface ReliabilityBarProps {
  completed: number;
  cancelled: number;
  noShow: number;
  format: (value: number) => string;
}

/** De cada cien citas que reservó, cuántas cumplió, canceló o dejó plantadas. */
export function ReliabilityBar({ completed, cancelled, noShow, format }: ReliabilityBarProps) {
  const t = useAppT();
  const parts = [
    // Cumplir es el dorado de la marca; cancelar, el dorado claro (avisó; se distingue al lado del pleno); no venir es lo que está mal: rojo.
    { id: "completed", label: t("customers.overview.completed"), value: completed, color: goldCss(0) },
    { id: "cancelled", label: t("customers.overview.cancelled"), value: cancelled, color: goldCss(1) },
    { id: "noShow", label: t("customers.overview.noShow"), value: noShow, color: "var(--color-negative)" },
  ];
  const total = completed + cancelled + noShow;
  if (total === 0) return <Text variant="muted">{t("customers.overview.reliabilityEmpty")}</Text>;
  return (
    <div>
      <div className="flex h-2.5 overflow-hidden rounded-full bg-surface-subtle" role="img" aria-label={parts.map((part) => `${part.label}: ${format(part.value)}`).join(", ")}>
        {parts.map((part) => (part.value > 0 ? <span key={part.id} style={{ width: `${(part.value / total) * 100}%`, backgroundColor: part.color }} /> : null))}
      </div>
      <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
        {parts.map((part) => (
          <div key={part.id} className="flex items-center gap-inline">
            <span className="size-2 rounded-full" style={{ backgroundColor: part.color }} aria-hidden />
            <dt className="text-sm text-text-secondary">{part.label}</dt>
            <dd className="text-sm font-semibold tabular-nums text-text-primary">{format(part.value)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function AppointmentSummary({ appointment, formatMoney }: { appointment: CustomerAppointment; formatMoney: ((value: number) => string) | null }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  return (
    <div className="space-y-2">
      <div className="flex items-start justify-between gap-3">
        <Text weight="semibold">{appointment.service}</Text>
        <StatusBadge status={APPOINTMENT_STATUS_BADGE[appointment.status]} label={t(APPOINTMENT_STATUS_KEYS[appointment.status])} />
      </div>
      <p className="flex items-center gap-inline text-sm text-text-secondary">
        <CalendarClock className="size-4 shrink-0 text-text-muted" aria-hidden />
        <span className="first-letter:uppercase">{formatDate(new Date(appointment.start), DATE_TIME)}</span>
      </p>
      <Text variant="muted">
        {appointment.barber ?? t("customers.noPreference")}
        {formatMoney && appointment.total > 0 ? ` · ${formatMoney(appointment.total)}` : ""}
      </Text>
    </div>
  );
}

/**
 * Las notas del cliente; sin permiso de información, solo las generales (no alergias ni medicamentos).
 * Filtro y lista son los de la cita (`clientNotes`): cada nota se corrige o se borra desde su menú.
 */
/**
 * `onAddNote` recibe el tipo que se está mirando: «Agregar» desde Alergias abre la nota en Alergias. `healthConsent` es
 * el permiso de datos de salud: va al mirar alergias o medicamentos, que es justo lo que ese permiso deja anotar.
 */
function EmbeddedNotesFrame({ description, actions, children }: { title: string; description?: string; actions?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="min-w-0 flex-1 text-sm text-text-muted lg:line-clamp-1">{description}</p>
        {actions}
      </div>
      {children}
    </div>
  );
}

export function CustomerNotes({ customer, onAddNote, showMedical, healthConsent, embedded = false }: { customer: CustomerDetail; onAddNote: (kind?: NoteKind) => void; showMedical: boolean; healthConsent?: React.ReactNode; embedded?: boolean }) {
  const t = useAppT();
  const perms = useCustomerPermissions();
  const [kind, setKind] = React.useState<NoteKind>("note");
  const kinds: readonly NoteKind[] = showMedical ? noteKindSchema.options : ["note"];
  const visible = customer.notes.filter((note) => kinds.includes(note.kind));
  const hasKind = visible.some((note) => note.kind === kind);

  // Dentro de una pestaña de la ficha (`embedded`) el título ya lo dice la pestaña: quedan la explicación y «Agregar».
  const Frame = embedded ? EmbeddedNotesFrame : InfoCard;
  return (
    <Frame
      title={t("customers.overview.notes")}
      description={t("customers.overview.notesHint")}
      actions={
        // Si el tipo que se mira está vacío, el botón va en el vacío mismo: no dos veces en la tarjeta.
        hasKind && perms.canCreateNotes ? (
          <Button size="xs" variant="outline" onClick={() => onAddNote(kind)} data-testid="customer-add-note">
            <Plus /> {t("calendar.notes.add")}
          </Button>
        ) : undefined
      }
    >
      <div className="space-y-3">
        {kinds.length > 1 && <NoteKindChips kinds={kinds} value={kind} onChange={setKind} notes={visible} />}
        {kind !== "note" && healthConsent}
        {hasKind ? (
          <ClientNoteList clientId={customer.id} notes={visible.filter((note) => note.kind === kind)} kinds={kinds} data-testid="customer-notes" />
        ) : (
          // Vacío con su acción: anotar justo el tipo que se está mirando.
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-border px-3 py-2.5" data-testid="customer-notes-empty">
            <p className="text-sm text-text-muted">{t(perms.canSeeNotes ? "calendar.notes.empty" : "calendar.notes.noAccess")}</p>
            {perms.canCreateNotes && (
              <Button size="xs" variant="ghost" onClick={() => onAddNote(kind)} data-testid="customer-add-note">
                <Plus /> {t("calendar.notes.add")}
              </Button>
            )}
          </div>
        )}
      </div>
    </Frame>
  );
}
