import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useAppT } from "@/app/i18n";
import { Spinner } from "@/components/feedback";
import { PanelFooter } from "@/components/overlays";
import { Button } from "@/components/ui/button";
import { GuestFields } from "@/features/customers/GuestForm";
import { useAddGuest } from "@/features/customers/queries";
import { GUEST_NAME_MIN, type GuestInput } from "@/features/customers/types";
import { toastError } from "@/lib/query";
import { PanelSubpage } from "../compact/AgendaWindow";
import { calendarKeys } from "../queries";
import type { Client } from "../types";

export interface NewGuestPageProps {
  client: Client;
  branchId: string;
  onBack: () => void;
  /** Agregado: queda elegido para la cita. */
  onPick: (guestId: string) => void;
}

/** Agregar un invitado sin salir de la cita: una página del panel que, al guardar, vuelve con él elegido. */
export function NewGuestPage({ client, branchId, onBack, onPick }: NewGuestPageProps) {
  const t = useAppT();
  const queryClient = useQueryClient();
  const add = useAddGuest();
  const [value, setValue] = React.useState<GuestInput>({ name: "", relation: "" });
  const [pending, setPending] = React.useState(false);
  const input: GuestInput = { name: value.name.trim(), relation: value.relation.trim() };
  const ready = input.name.length >= GUEST_NAME_MIN && !pending;

  const save = async () => {
    if (!ready) return;
    setPending(true);
    try {
      const customer = await add.mutateAsync({ id: client.id, input });
      const known = new Set(client.guests?.map((guest) => guest.id));
      const created = customer.guests.find((guest) => !known.has(guest.id));
      // La cita lo lee del catálogo de la agenda: primero llega ahí.
      await queryClient.refetchQueries({ queryKey: calendarKeys.catalog(branchId) });
      if (created) onPick(created.id);
      else onBack();
    } catch (error) {
      setPending(false);
      toastError(error);
    }
  };

  return (
    <PanelSubpage title={t("customers.guests.add")} onBack={onBack}>
      {/* El panel de «Crear cita» ya es un formulario: aquí Enter guarda el invitado, no la cita. */}
      <div
        className="flex flex-col gap-5"
        onKeyDown={(event) => {
          if (event.key !== "Enter" || !(event.target instanceof HTMLInputElement)) return;
          event.preventDefault();
          void save();
        }}
      >
        <GuestFields value={value} onChange={setValue} />
      </div>
      <PanelFooter>
        <Button type="button" size="lg" className="w-full" disabled={!ready} onClick={() => void save()} data-testid="new-guest-save">
          {pending && <Spinner />}
          {t("customers.guests.save")}
        </Button>
      </PanelFooter>
    </PanelSubpage>
  );
}
