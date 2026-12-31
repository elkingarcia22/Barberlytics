import * as React from "react";
import { format } from "date-fns";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { calendarLocale } from "@/components/date/calendarLocale";
import { TimeSlotPicker, formatClock } from "@/components/scheduling";
import { Button } from "@/components/ui/button";
import { appointmentStart, durationLabel, servicesMinutes, servicesPrice, toLocalIso, type ModelContext } from "../calendarModel";
import { PickerField } from "@/components/blocks";
import { PersonAvatar, ProductThumb } from "../calendarShared";
import { barberOptions, serviceOptions } from "../pickerOptions";
import type { Appointment, AppointmentPatch } from "../types";
import { BarberRequestField } from "./BarberRequest";
import { InlineList, PanelField } from "./bookingStyle";
import { useFreeSlots } from "./useFreeSlots";
import type { AppointmentModel } from "./useAppointmentModel";

/**
 * La cita como en «Arma tu cita» de la reserva en línea: servicios, barbero y
 * día y hora, cada uno un campo con foto que abre su lista en su sitio. Se
 * cambia mientras no ha ingresado; después, para el barbero de comisión, el
 * barbero y la hora quedan con candado (dueño, administrador, recepción y
 * renta la siguen cambiando) y los servicios se pueden sumar hasta cobrar, que es cuando se pide «y de paso la barba». Al final, el
 * comentario y la foto del corte para el barbero, también como tarjeta.
 */

type Field = "services" | "barber" | "when" | "request";

export interface AppointmentFieldsProps {
  model: AppointmentModel;
  ctx: ModelContext;
  onPatch: (appointment: Appointment, patch: AppointmentPatch) => void;
}

export function AppointmentFields({ model, ctx, onPatch }: AppointmentFieldsProps) {
  const t = useAppT();
  const { locale } = useLocale();
  const [open, setOpen] = React.useState<Field | null>(null);
  const { appointment, barber } = model;
  const start = appointmentStart(appointment);
  // El barbero y la hora se cambian mientras no ha llegado; después, solo el barbero de comisión los ve con candado.
  const notStarted = model.canEdit && (appointment.status === "scheduled" || (model.unpaid && !(ctx.access?.locksAfterCheckIn ?? false)));
  const toggle = (field: Field) => setOpen((current) => (current === field ? null : field));
  const openOf = (field: Field) => (next: boolean) => setOpen(next ? field : null);
  const close = () => setOpen(null);
  const day = format(start, "EEE d 'de' MMM", { locale: calendarLocale(locale) });
  const lockedHint = t(model.canEdit ? "calendar.panel.fields.locked" : "calendar.panel.fields.readOnly");

  return (
    <div className="flex flex-col gap-2">
      <ServicesField model={model} ctx={ctx} onPatch={onPatch} open={open === "services"} onOpenChange={openOf("services")} />
      {/* Los productos de la cita (los que se pidieron al reservar en línea o se sumaron en caja), uno por tarjeta. */}
      {appointment.products.map((line) => {
        const product = ctx.catalog.products.find((entry) => entry.id === line.productId);
        if (!product) return null;
        return (
          <PanelField
            key={line.productId}
            eyebrow={t("calendar.panel.fields.product")}
            value={product.name}
            detail={`× ${line.qty} · ${ctx.formatMoney(product.price * line.qty)}`}
            leading={<ProductThumb product={product} size="md" tone="neutral" />}
            testId="panel-field-product"
          />
        );
      })}
      <PickerField
        field={{
          eyebrow: t("calendar.panel.fields.barber"),
          value: barber?.name ?? "—",
          detail: model.requested?.id === barber?.id ? t("calendar.panel.fields.requested") : t("calendar.panel.fields.assigned"),
          leading: <PersonAvatar name={barber?.name ?? ""} avatarUrl={barber?.avatarUrl} />,
          round: true,
          locked: !notStarted,
          lockedHint,
          testId: "panel-field-barber",
        }}
        open={open === "barber"}
        onOpenChange={openOf("barber")}
        list={{
          title: t("calendar.panel.fields.barberTitle"),
          description: t("calendar.panel.fields.barberHint"),
          options: barberOptions(ctx.catalog.barbers),
          value: appointment.barberId,
          onPick: (barberId) => {
            if (barberId !== appointment.barberId) onPatch(appointment, { barberId });
            close();
          },
        }}
      />
      <PickerField
        field={{
          eyebrow: t("calendar.panel.fields.when"),
          value: `${day.charAt(0).toUpperCase()}${day.slice(1)} · ${formatClock(start, ctx.intl)}`,
          detail: durationLabel(appointment.durationMin),
          icon: "calendar",
          locked: !notStarted,
          lockedHint,
          testId: "panel-field-when",
        }}
        open={open === "when"}
        onOpenChange={openOf("when")}
      >
        <WhenList model={model} ctx={ctx} onPatch={onPatch} onClose={close} />
      </PickerField>
      <BarberRequestField model={model} onPatch={onPatch} open={open === "request"} onToggle={() => toggle("request")} />
    </div>
  );
}

/** Los servicios se marcan en borrador y se aplican juntos; cerrar la lista sin «Aplicar» los deja como estaban. */
function ServicesField({ model, ctx, onPatch, open, onOpenChange }: AppointmentFieldsProps & { open: boolean; onOpenChange: (open: boolean) => void }) {
  const t = useAppT();
  const { appointment, services } = model;
  const [draft, setDraft] = React.useState<readonly string[] | null>(null);
  const picked = draft ?? appointment.serviceIds;
  const chosen = ctx.catalog.services.filter((service) => picked.includes(service.id));
  const change = (next: boolean) => {
    setDraft(null);
    onOpenChange(next);
  };
  const field = {
    eyebrow: t("calendar.panel.fields.services"),
    value: services.map((service) => service.name).join(" + ") || "—",
    detail: `${durationLabel(appointment.durationMin)} · ${ctx.formatMoney(servicesPrice(services))}`,
    imageUrl: services[0]?.imageUrl,
    icon: "scissors" as const,
    testId: "panel-field-services",
  };
  // Cobrada o cerrada, se lee.
  if (!model.unpaid || !model.canEdit) return <PanelField {...field} />;
  return (
    <PickerField
      field={field}
      open={open}
      onOpenChange={change}
      list={{
        multiple: true,
        title: t("calendar.panel.fields.servicesTitle"),
        description: t("calendar.panel.fields.servicesHint"),
        options: serviceOptions(ctx.catalog.services, (service) => ctx.formatMoney(service.price)),
        value: picked,
        onPick: (id) => setDraft(picked.includes(id) ? picked.filter((item) => item !== id) : [...picked, id]),
        summary: chosen.length > 0 ? { label: t("calendar.panel.fields.servicesCount", { count: chosen.length, minutes: servicesMinutes(chosen) }), value: ctx.formatMoney(servicesPrice(chosen)) } : undefined,
        done: {
          label: t("calendar.panel.fields.apply"),
          onClick: () => {
            onPatch(appointment, { serviceIds: [...picked], durationMin: servicesMinutes(chosen) });
            change(false);
          },
          disabled: chosen.length === 0,
          testId: "panel-services-apply",
        },
      }}
    />
  );
}

function WhenList({ model, ctx, onPatch, onClose }: { model: AppointmentModel; ctx: ModelContext; onPatch: AppointmentFieldsProps["onPatch"]; onClose: () => void }) {
  const t = useAppT();
  const { locale } = useLocale();
  const now = ctx.now ?? new Date();
  const start = appointmentStart(model.appointment);
  const [value, setValue] = React.useState<Date | null>(null);
  // La duración la ponen los servicios: aquí solo se mueve la cita a otro día u hora.
  const slots = useFreeSlots({ branchId: model.appointment.branchId, barber: model.barber, durationMin: model.appointment.durationMin, initialDay: start, now, excludeId: model.appointment.id });
  const label = value ? `${format(value, "EEE d 'de' MMM", { locale: calendarLocale(locale) })} · ${formatClock(value, ctx.intl)}` : "";
  const apply = () => {
    if (!value) return;
    onPatch(model.appointment, { start: toLocalIso(value) });
    onClose();
  };
  const buttonLabel = value ? t("calendar.panel.fields.moveTo", { when: label }) : t("calendar.panel.fields.pickTime");
  return (
    <InlineList
      title={t("calendar.panel.fields.whenTitle")}
      description={t("calendar.panel.fields.whenHint", { name: model.barber?.name.split(" ")[0] ?? "" })}
      onClose={onClose}
      footer={
        <Button className="flex-1" onClick={apply} disabled={!value} data-testid="panel-when-apply">
          {buttonLabel}
        </Button>
      }
    >
      <TimeSlotPicker value={value} onChange={setValue} startDate={now} day={slots.day} onDayChange={slots.setDay} isDayDisabled={slots.isDayDisabled} isSlotDisabled={slots.isSlotDisabled} hideUnavailable loading={slots.loading} slotMinutes={15} />
    </InlineList>
  );
}
