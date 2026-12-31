import * as React from "react";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { PanelFooter } from "@/components/overlays";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { BlockReasonField } from "@/features/customers/BlockReasonField";
import { toastError } from "@/lib/query";
import { useRestrictClient } from "../queries";
import type { AppointmentModel } from "./useAppointmentModel";

/** Bloquear al cliente desde su cita, como una página del panel: qué cambia, el motivo y un solo botón. */
export function BlockClientPage({ model, onDone }: { model: AppointmentModel; onDone: () => void }) {
  const t = useAppT();
  const restrict = useRestrictClient();
  const [reason, setReason] = React.useState("");
  const { known } = model;
  if (!known) return null;
  const save = () =>
    restrict.mutate(
      { clientId: known.id, patch: { blocked: true, reason: reason.trim() } },
      {
        onSuccess: () => {
          toast.success(t("customers.block.done"), { description: known.name });
          onDone();
        },
        onError: toastError,
      }
    );
  return (
    <div className="flex flex-col gap-5" data-testid="panel-block">
      <Text size="sm" tone="secondary">
        {t("customers.block.hint")}
      </Text>
      <BlockReasonField value={reason} onChange={setReason} />
      <PanelFooter>
        <Button variant="destructive" size="lg" className="w-full" disabled={!reason.trim() || restrict.isPending} onClick={save} data-testid="panel-block-save">
          {t("customers.action.block")}
        </Button>
      </PanelFooter>
    </div>
  );
}
