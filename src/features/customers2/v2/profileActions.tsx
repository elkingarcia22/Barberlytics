import type * as React from "react";
import { ArrowRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProfileActionsContext, type ProfileActions } from "./profileActionsModel";

export function ProfileActionsProvider({ value, children }: { value: ProfileActions; children: React.ReactNode }) {
  return <ProfileActionsContext.Provider value={value}>{children}</ProfileActionsContext.Provider>;
}

/**
 * El botón pequeño de un dato: «Ver historial», «Agregar», «Anotar fórmula». Si lleva a otra parte, flecha; si crea
 * algo, más. Sin `onClick` no se pinta (no hay permiso).
 */
export function FieldAction({ label, onClick, kind = "go", testId }: { label: string; onClick?: () => void; kind?: "go" | "add"; testId?: string }) {
  if (!onClick) return null;
  return (
    <Button
      size="xs"
      variant="ghost"
      className="shrink-0"
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
      data-testid={testId}
    >
      {kind === "add" ? <Plus /> : null}
      {label}
      {kind === "go" ? <ArrowRight /> : null}
    </Button>
  );
}

/** El texto de un vacío con su acción al lado: «Nadie ha reportado nada. [Reportar actitud]». */
export function EmptyLine({ text, action }: { text: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-border px-3 py-2.5">
      <p className="text-sm text-text-muted">{text}</p>
      {action}
    </div>
  );
}
