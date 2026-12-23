import * as React from "react";

import type { CustomerDetail } from "@/features/customers/types";
import { describeError } from "@/lib/api/errors";
import { useCustomerFile } from "~/data/customers";
import { EmptyState } from "~/vaho/feedback";
import { InfoCardSkeleton } from "~/vaho/layout";
import { Button } from "~/vaho/primitives";

/** Espera los datos del cliente antes de montar una hoja que los necesita; así el formulario arranca lleno. */
export function CustomerSheetGate({ id, children }: { id: string; children: (customer: CustomerDetail) => React.ReactNode }) {
  const { data, error, refetch } = useCustomerFile(id);
  if (data) return children(data);
  if (!error) return <InfoCardSkeleton rows={4} />;
  const { title, description } = describeError(error);
  return (
    <EmptyState
      icon="warning"
      title={title}
      description={description}
      action={
        <Button variant="outline" onPress={() => void refetch()}>
          Intentar de nuevo
        </Button>
      }
    />
  );
}
