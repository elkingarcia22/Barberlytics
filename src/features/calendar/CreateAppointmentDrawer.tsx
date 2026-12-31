import * as React from "react";
import { useAppT } from "@/app/i18n";
import { AgendaWindow } from "./compact/AgendaWindow";
import { useOpenKey } from "./calendarFormat";
import type { Appointment, CalendarDay } from "./types";
import type { ModelContext } from "./calendarModel";
import type { SlotSuggestion } from "./slotSuggestions";
import type { AgendaResource } from "./resourceModel";
import { useCustomerPermissions } from "@/features/customers/customerAccess";
import { NewGuestPage } from "./createAppointment/NewGuestPage";
import { NewClientPage } from "./createAppointment/NewClientPage";
import { useCreateDraft, type CreateAppointmentDraft, type CreateAppointmentInitial, type CreatePreview } from "./createAppointment/useCreateDraft";
import { CreateCardsBody } from "./createAppointment/CreateCardsBody";

export type { CreateAppointmentDraft, CreateAppointmentInitial, CreatePreview };

/**
 * Crear cita, en el panel que empuja la agenda, con la cara de «Arma la cita»
 * (`createAppointment/CreateCardsBody`). Tocar una franja vacía lo abre con el
 * barbero y la hora puestos. El motor (`useCreateDraft`) guarda lo elegido,
 * pinta en la agenda los huecos que propone y comprueba antes de crear.
 * Aquí solo se crean citas: un bloqueo se agrega desde el menú de la columna del
 * barbero o en «Ausencias y bloqueos».
 */

export interface CreateAppointmentDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Salir sin crear. Sin esto, cierra. */
  onBack?: () => void;
  ctx: ModelContext;
  /** La sucursal: de ella salen las horas libres de otros días. */
  branchId: string;
  initial: CreateAppointmentInitial | null;
  now?: Date;
  /** El día que se ve en la agenda y sus citas: de ahí salen los huecos sugeridos. */
  viewDate?: Date;
  day?: CalendarDay;
  /** Los huecos que el panel propone ahora mismo, para pintarlos en la agenda. Vacío al cerrar. */
  onSuggestions?: (suggestions: readonly SlotSuggestion[], draft: CreateAppointmentDraft) => void;
  /** Dónde va a quedar la cita que se arma, para marcarla en la agenda e ir a ese día. */
  onPreview?: (preview: CreatePreview | null) => void;
  /** Se miró otro día en el panel: la agenda se va a ese día. */
  onShowDay?: (day: Date) => void;
  /** Si quien agenda sigue las reglas de la casa. Sin ellas puede pisar otra cita o salirse del horario. */
  enforceRules?: boolean;
  /** Los recursos especiales (sillón de lavado…): se avisa si a esa hora ya están completos. */
  resources?: readonly AgendaResource[];
  onCreated: (appointment: Appointment, options: { charge: boolean }) => void;
  /** Puede cobrar: sale «Agendar y cobrar», que al crear abre el cobro. */
  canCharge?: boolean;
  /** Puede crear clientes: sale «Crear cliente» al elegir quién viene. */
  canCreateClient?: boolean;
}

/** Cada apertura arranca del hueco que se tocó (o en blanco): el panel se remonta con una llave nueva. */
export function CreateAppointmentDrawer(props: CreateAppointmentDrawerProps) {
  return <CreateAppointmentPanel key={useOpenKey(props.open)} {...props} />;
}

function CreateAppointmentPanel(props: CreateAppointmentDrawerProps) {
  const t = useAppT();
  const { open, onOpenChange, onBack } = props;
  const draft = useCreateDraft({ ...props, onClose: () => onOpenChange(false) });
  // Crear un cliente es una página de este panel: la cita que se arma se queda como estaba.
  const [newClient, setNewClient] = React.useState<{ query: string } | null>(null);
  const perms = useCustomerPermissions();
  const [newGuest, setNewGuest] = React.useState(false);
  return (
    <AgendaWindow as="form" pageBack confirmDiscard={draft.dirty || newClient !== null || newGuest} pending={draft.pending} open={open} onOpenChange={(next) => (!next && onBack ? onBack() : onOpenChange(next))} size="lg" title={t("calendar.create.title")}>
      {newClient ? (
        <NewClientPage
          query={newClient.query}
          branchId={props.branchId}
          clients={props.ctx.catalog.clients}
          onBack={() => setNewClient(null)}
          onPick={(clientId) => {
            draft.setClientId(clientId);
            setNewClient(null);
          }}
        />
      ) : newGuest && draft.client ? (
        <NewGuestPage
          client={draft.client}
          branchId={props.branchId}
          onBack={() => setNewGuest(false)}
          onPick={(guestId) => {
            draft.setGuestId(guestId);
            setNewGuest(false);
          }}
        />
      ) : (
      <div data-testid="create-appointment" className="flex flex-col gap-4">
        <CreateCardsBody draft={draft} branchId={props.branchId} onCreateClient={props.canCreateClient ? (query) => setNewClient({ query }) : undefined} onCreateGuest={perms.canCreateGuests ? () => setNewGuest(true) : undefined} canCharge={props.canCharge} />
      </div>
      )}
    </AgendaWindow>
  );
}
