import type * as React from "react";
import { useAppT } from "@/app/i18n";
import { PickerList } from "@/components/blocks";
import { useClientOption } from "../pickerOptions";
import type { Client } from "../types";
import { matchClients } from "./createModel";

/**
 * Elegir el cliente en su sitio, como en «Crear cita»: buscar por nombre, celular o correo y tocarlo;
 * sin buscar salen los de más visitas. La venta sin cita lo usa con «Cliente de paso» arriba.
 */
export interface ClientPickerProps {
  clients: readonly Client[];
  selectedId: string;
  onPick: (clientId: string) => void;
  onClose: () => void;
  /** Una opción fija antes de la lista (el cliente de paso, en la venta sin cita). */
  pinned?: Client;
  /** El pie de la lista (p. ej. «Crear cliente»). */
  footer?: React.ReactNode;
}

export function ClientPicker({ clients, selectedId, onPick, onClose, pinned, footer }: ClientPickerProps) {
  const t = useAppT();
  const optionOf = useClientOption();
  const find = (query: string) => [...(pinned && !query ? [pinned] : []), ...matchClients(clients, query)].map(optionOf);
  return (
    <PickerList
      title={t("calendar.create.pickClient")}
      description={t("calendar.createV.frequentHint")}
      onClose={onClose}
      options={[]}
      value={selectedId}
      onPick={onPick}
      search={{ placeholder: t("calendar.panel.client.searchPlaceholder"), empty: (query) => t("calendar.panel.client.noMatch", { query }), filter: find, testId: "create-client-search" }}
      footer={footer}
    />
  );
}
