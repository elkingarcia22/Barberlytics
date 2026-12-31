import { useAppT } from "@/app/i18n";
import { PickerList } from "@/components/blocks";
import { Button } from "@/components/ui/button";
import { ThemaIcon } from "@/icons";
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
  /** Crear a quien no aparece, con lo que se estaba buscando. */
  onCreateClient?: (query: string) => void;
}

export function ClientPicker({ clients, selectedId, onPick, onClose, pinned, onCreateClient }: ClientPickerProps) {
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
      footer={
        onCreateClient &&
        ((query) => (
          <Button variant="outline" className="flex-1" onClick={() => onCreateClient(query)} data-testid="client-picker-create">
            <ThemaIcon name="userAdd" />
            {t("calendar.create.createClient")}
          </Button>
        ))
      }
    />
  );
}
