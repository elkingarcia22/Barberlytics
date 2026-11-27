import type * as React from "react";

/**
 * La cabecera de las tablas de Seguimiento en una sola línea: las pestañas «Por hacer» · «Resultados» y, a su
 * lado, el resumen de lo que se ve. Si no cabe (celular), el resumen baja debajo de las pestañas.
 */
export function ViewLead({ tabs, summary }: { tabs: React.ReactNode; summary: string }) {
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1">
      {tabs}
      <p className="min-w-0 text-sm text-text-secondary" data-testid="follow-up-view-summary">
        {summary}
      </p>
    </div>
  );
}
