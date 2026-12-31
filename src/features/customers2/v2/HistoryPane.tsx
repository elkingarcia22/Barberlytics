import type * as React from "react";
import { InfoCard } from "@/components/layout";

/**
 * El marco de cada parte del historial de la ficha (citas, barberos, servicios, productos): una tarjeta propia, o
 * `bare` —sin tarjeta, solo su línea de contexto— cuando va como sub-pestaña dentro de «Su historial».
 */
export function HistoryPane({ bare = false, title, description, actions, children }: { bare?: boolean; title: string; description?: string; actions?: React.ReactNode; children: React.ReactNode }) {
  if (!bare) {
    return (
      <InfoCard title={title} description={description} actions={actions}>
        {children}
      </InfoCard>
    );
  }
  return (
    <div className="flex flex-col gap-4">
      {(description || actions) && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          {description && <p className="min-w-0 text-sm text-text-secondary lg:flex-1 lg:basis-48 lg:line-clamp-1">{description}</p>}
          {actions}
        </div>
      )}
      {children}
    </div>
  );
}
