import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useAppT } from "@/app/i18n";
import { Spinner } from "@/components/feedback";
import { PanelFooter } from "@/components/overlays";
import { Button } from "@/components/ui/button";
import { CUSTOMER_FORM_ID, CustomerFormBody } from "@/features/customers/CustomerFormDrawer";
import { PanelSubpage } from "../compact/AgendaWindow";
import { calendarKeys } from "../queries";
import type { Client } from "../types";

export interface NewClientPageProps {
  /** Lo que se estaba buscando: llega puesto en el celular, el correo o el nombre. */
  query: string;
  branchId: string;
  clients: readonly Client[];
  onBack: () => void;
  /** Creado (o ya existía con ese celular): queda elegido. */
  onPick: (clientId: string) => void;
}

/** Crear un cliente sin salir de la cita o de la venta: una página del panel que, al guardar, vuelve con él elegido. */
export function NewClientPage({ query, branchId, clients, onBack, onPick }: NewClientPageProps) {
  const t = useAppT();
  const queryClient = useQueryClient();
  const [pending, setPending] = React.useState(false);
  return (
    <PanelSubpage title={t("customers.form.createTitle")} onBack={onBack}>
      <CustomerFormBody
        customer={null}
        search={query}
        branchId={branchId}
        onSubmittingChange={setPending}
        onCreated={async (created) => {
          // La cita lo lee del catálogo de la agenda: primero llega ahí.
          await queryClient.refetchQueries({ queryKey: calendarKeys.catalog(branchId) });
          onPick(created.id);
        }}
        // A un bloqueado no se le agenda: de él solo se abre la ficha.
        onUseDuplicate={(id) => (clients.some((client) => client.id === id && !client.blocked) ? () => onPick(id) : undefined)}
      />
      <PanelFooter>
        <Button type="submit" form={CUSTOMER_FORM_ID} size="lg" className="w-full" disabled={pending} data-testid="new-client-save">
          {pending && <Spinner />}
          {t("customers.form.create")}
        </Button>
      </PanelFooter>
    </PanelSubpage>
  );
}
