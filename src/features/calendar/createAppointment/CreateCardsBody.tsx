import * as React from "react";
import { useAppT } from "@/app/i18n";
import { PickerField, TaskCard } from "@/components/blocks";
import { Button } from "@/components/ui/button";
import { ThemaIcon } from "@/icons";
import { durationLabel } from "../calendarModel";
import { ClientAvatar, PersonAvatar } from "../calendarShared";
import { barberOptions, serviceOptions } from "../pickerOptions";
import { CLIENT_TYPE_KEYS, REPEAT_KEYS } from "../types";
import { InlineList, PanelQuestion } from "../appointmentPanel/bookingStyle";
import { useWhenLabel } from "./createModel";
import { ClientPicker } from "./ClientPicker";
import { ExtrasCard } from "./createSummary";
import { SeriesPreview } from "./SeriesPreview";
import { useCreateClosing } from "./useCreateClosing";
import { SuggestedSlots, TimeChooser, TimeProblems } from "./createTime";
import { barberPrice } from "./barberPrice";
import { GroupPeople } from "./GroupPeople";
import { GuestField } from "../GuestField";
import type { CreateDraft } from "./useCreateDraft";
import type { CreateBodyProps } from "./createBody";

/**
 * «Crear cita» como «Arma la cita» (la que eligió el usuario el 2026-10-19 entre
 * cinco propuestas): la cara del panel de una cita (Tarjeta + Arma la cita). Una tarjeta teñida con la cita que se va formando arriba —día,
 * hora y con quién— y debajo las mismas preguntas del panel, «¿Quién viene?» y
 * «¿Qué se va a hacer?», cada una un campo con foto que abre su lista en su
 * sitio. Al elegir, se abre solo el siguiente campo que falta; al final, un
 * solo botón que dice lo que va a pasar.
 */

type Field = "client" | "guest" | "services" | "barber" | "start" | "extras";

const NEXT: Record<CreateDraft["missing"][number], Field> = { client: "client", services: "services", barber: "barber", start: "start", repeatUntil: "extras" };

export function CreateCardsBody({ draft, branchId, onCreateClient, onCreateGuest, canCharge }: CreateBodyProps) {
  const t = useAppT();
  const when = useWhenLabel();
  // Arranca abierto lo primero que falta: tocar un hueco deja barbero y hora, y lo que sigue es el cliente.
  const [open, setOpen] = React.useState<Field | null>(draft.missing[0] ? NEXT[draft.missing[0]] : null);
  const fieldOf = (field: Field) => ({ open: open === field, onOpenChange: (next: boolean) => setOpen(next ? field : null) });
  // Elegido algo, se abre lo siguiente que falta (sin contar lo que se acaba de elegir).
  const advance = (done: CreateDraft["missing"][number]) => {
    const next = draft.missing.find((item) => item !== done);
    setOpen(next ? NEXT[next] : null);
  };
  const { client, barber, services } = draft;
  const { catalog, formatMoney } = draft.ctx;
  const usualId = client?.preferredBarberId;
  const closing = useCreateClosing(draft, canCharge);
  const firstName = barber?.name.split(" ")[0] ?? "";
  const extras = [draft.walkIn && t("calendar.create.walkInSwitch"), draft.repeat !== "none" && t(REPEAT_KEYS[draft.repeat]), draft.notes.trim() && t("calendar.createV.withNote")].filter(Boolean).join(" · ");

  return (
    <TaskCard
      testId="create-cards"
      head={{
        eyebrow: t("calendar.createV.newAppointment"),
        title: draft.start ? when(draft.start, draft.now, draft.ctx.intl) : t("calendar.createV.noTimeYet"),
        lead: draft.start && barber ? t("calendar.createV.withBarber", { name: barber.name, duration: durationLabel(draft.durationMin) }) : t("calendar.createV.cardsLead"),
      }}
      {...closing}
    >
      <GroupPeople
        draft={draft}
        onEdit={(index) => {
          const [first] = draft.editOther(index);
          setOpen(first ? NEXT[first] : null);
        }}
      />

      <PanelQuestion
        title={t("calendar.panel.cards.who")}
        aside={
          draft.others.length > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                draft.removeCurrent();
                setOpen(null);
              }}
              data-testid="create-remove-person"
            >
              {t("calendar.createV.group.remove")}
            </Button>
          )
        }
      >
        <PickerField
          field={{
            eyebrow: t("calendar.panel.fields.client"),
            value: client?.name ?? "",
            placeholder: t("calendar.create.pickClient"),
            detail: client ? `${t(CLIENT_TYPE_KEYS[client.type])} · ${client.phone}` : undefined,
            leading: client ? <ClientAvatar client={client} /> : undefined,
            icon: "users",
            round: true,
            testId: "create-field-client",
          }}
          {...fieldOf("client")}
        >
          <ClientPicker
            clients={draft.ctx.catalog.clients}
            selectedId={draft.clientId}
            onPick={(clientId) => {
              draft.setClientId(clientId);
              advance("client");
            }}
            onClose={() => setOpen(null)}
            onCreateClient={onCreateClient}
          />
        </PickerField>
        {/* Solo si tiene invitados o se le pueden agregar; quien viene de paso no tiene. */}
        {client?.guests && (client.guests.length > 0 || onCreateGuest) && <GuestField client={client} guestId={draft.guestId} onPick={draft.setGuestId} onAdd={onCreateGuest} {...fieldOf("guest")} />}
      </PanelQuestion>

      <PanelQuestion title={t("calendar.panel.cards.what")}>
        <div className="flex flex-col gap-2">
          <PickerField
            field={{
              eyebrow: t("calendar.panel.fields.services"),
              value: services.map((service) => service.name).join(" + "),
              placeholder: t("calendar.create.pickService"),
              detail: services.length > 0 ? `${durationLabel(draft.durationMin)} · ${formatMoney(draft.price)}` : undefined,
              imageUrl: services[0]?.imageUrl,
              icon: "scissors",
              testId: "create-field-services",
            }}
            {...fieldOf("services")}
            list={{
              multiple: true,
              title: t("calendar.panel.fields.servicesTitle"),
              description: t("calendar.panel.fields.servicesHint"),
              options: serviceOptions(catalog.services, (service) => formatMoney(barberPrice(barber, [service]))),
              value: draft.serviceIds,
              onPick: draft.toggleService,
              done: { label: t("calendar.createV.done"), onClick: () => advance("services"), disabled: services.length === 0, testId: "create-services-done" },
            }}
          />
          <PickerField
            field={{
              eyebrow: t("calendar.panel.fields.barber"),
              value: barber?.name ?? "",
              placeholder: t("calendar.create.pickBarber"),
              detail: barber ? (barber.id === usualId ? t("calendar.createV.usualBarber") : (barber.level ?? undefined)) : undefined,
              leading: barber ? <PersonAvatar name={barber.name} avatarUrl={barber.avatarUrl} /> : undefined,
              icon: "users",
              round: true,
              locked: Boolean(draft.fixedBarberId),
              lockedHint: t("calendar.createV.ownColumn"),
              testId: "create-appointment-barber",
            }}
            {...fieldOf("barber")}
            list={{
              title: t("calendar.panel.fields.barberTitle"),
              description: t("calendar.createV.barberHint"),
              options: barberOptions(
                [...catalog.barbers].sort((a, b) => Number(b.id === usualId) - Number(a.id === usualId)),
                (item) => [item.id === usualId ? t("calendar.createV.usualBarber") : item.level, services.length > 0 ? formatMoney(barberPrice(item, services)) : null].filter(Boolean).join(" · ")
              ),
              value: draft.barberId,
              onPick: (id) => {
                // Si no hace alguno de los servicios, se vuelve a ellos.
                if (draft.setBarberId(id)) setOpen("services");
                else advance("barber");
              },
            }}
          />
          <PickerField
            field={{
              eyebrow: t("calendar.panel.fields.when"),
              value: draft.start ? when(draft.start, draft.now, draft.ctx.intl) : "",
              placeholder: t("calendar.createV.pickTime"),
              detail: draft.start ? durationLabel(draft.durationMin) : undefined,
              icon: "calendar",
              testId: "create-field-when",
            }}
            {...fieldOf("start")}
          >
            <InlineList title={t("calendar.panel.fields.whenTitle")} description={firstName ? t("calendar.panel.fields.whenHint", { name: firstName }) : undefined} onClose={() => setOpen(null)}>
              <div className="flex flex-col gap-4">
                <SuggestedSlots draft={draft} />
                <TimeChooser
                  draft={draft}
                  branchId={branchId}
                  anyBarber={!draft.barberId && !draft.fixedBarberId}
                  bare
                  onPick={(time) => {
                    draft.place(draft.barberId && time.barberIds.includes(draft.barberId) ? draft.barberId : time.barberIds[0], time.start);
                    advance("start");
                  }}
                />
              </div>
            </InlineList>
          </PickerField>
          {open !== "start" && <TimeProblems draft={draft} />}
        </div>
      </PanelQuestion>

      <PanelQuestion title={t("calendar.createV.forBarber")}>
        <PickerField field={{ eyebrow: t("calendar.create.more"), value: extras, placeholder: t("calendar.createV.extrasPlaceholder"), icon: "edit", testId: "create-field-extras" }} {...fieldOf("extras")}>
          <InlineList title={t("calendar.create.more")} description={t("calendar.create.moreHint")} onClose={() => setOpen(null)}>
            <ExtrasCard draft={draft} className="border-0 px-1" />
          </InlineList>
        </PickerField>
        <SeriesPreview draft={draft} />
      </PanelQuestion>

      {/* Con esta persona completa, se puede sumar otra: se guardan juntas. */}
      {draft.missing.length === 0 && !draft.series?.noHours && (
        <Button type="button" variant="ghost" onClick={() => setOpen(draft.addPerson() ? "client" : "start")} disabled={draft.pending} data-testid="create-add-person">
          <ThemaIcon name="userAdd" />
          {t("calendar.createV.group.add")}
        </Button>
      )}
    </TaskCard>
  );
}
