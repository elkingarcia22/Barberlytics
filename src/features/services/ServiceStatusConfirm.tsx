import * as React from "react";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { describeError } from "@/lib/api";
import { ConfirmDialog } from "@/components/overlays";
import { useSetServicesActive } from "./queries";
import type { CatalogService } from "./types";

/** Lo que se va a encender o apagar. Se guarda al tocar la acción: cambiar la selección después no lo mueve. */
export interface ServiceStatusChange {
  services: readonly Pick<CatalogService, "id" | "name">[];
  active: boolean;
}

export interface ServiceStatusConfirmProps {
  /** `null` = cerrado. */
  change: ServiceStatusChange | null;
  branchId: string;
  onClose: () => void;
  onDone?: () => void;
}

/** Pregunta antes de activar o desactivar servicios: cambia lo que el equipo y la reserva en línea pueden agendar. */
export function ServiceStatusConfirm({ change: current, branchId, onClose, onDone }: ServiceStatusConfirmProps) {
  const t = useAppT();
  const setActive = useSetServicesActive(branchId);
  // Mientras se cierra sigue diciendo lo que preguntaba.
  const [change, setChange] = React.useState(current);
  if (current && current !== change) setChange(current);
  const count = change?.services.length ?? 0;
  const active = change?.active ?? false;
  const title = count === 1 ? t(active ? "services.confirm.activateOne" : "services.confirm.deactivateOne", { name: change?.services[0]?.name ?? "" }) : t(active ? "services.confirm.activateMany" : "services.confirm.deactivateMany", { count });

  const confirm = () => {
    if (!change) return;
    setActive.mutate(
      { serviceIds: change.services.map((service) => service.id), active },
      {
        onSuccess: () => {
          toast.success(t(active ? "services.activated" : "services.deactivated", { count }), { description: t(active ? "services.activatedHint" : "services.deactivatedHint") });
          onDone?.();
        },
        onError: (error) => toast.error(describeError(error).title, { description: describeError(error).description }),
        onSettled: onClose,
      }
    );
  };

  return (
    <ConfirmDialog
      open={current !== null}
      onOpenChange={(open) => !open && onClose()}
      title={title}
      description={t(active ? "services.confirm.activateHint" : "services.confirm.deactivateHint")}
      confirmLabel={t(active ? "services.action.activate" : "services.action.deactivate")}
      loading={setActive.isPending}
      onConfirm={confirm}
    />
  );
}
