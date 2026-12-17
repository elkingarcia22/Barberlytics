import type * as React from "react";
import { ArrowRight } from "@/icons/glyphs/ArrowRight";
import { Plus } from "@/icons/glyphs/Plus";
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

/**
 * Una tarjeta de cifra que se abre: toda la tarjeta responde al clic (y a Enter) y abre su detalle. Un clic que nace en
 * un control de adentro (el ⓘ de la cifra) es de ese control y no abre nada.
 */
export function OpenTile({ label, onOpen, className, children, testId }: { label: string; onOpen: () => void; className?: string; children: React.ReactNode; testId?: string }) {
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={label}
      data-testid={testId}
      className={`min-w-0 cursor-pointer rounded-2xl outline-none transition-shadow duration-fast hover:ring-1 hover:ring-primary/40 focus-visible:ring-2 focus-visible:ring-ring/60 [&>*]:h-full ${className ?? ""}`}
      onClick={(event) => {
        if ((event.target as HTMLElement).closest("button,a,input")) return;
        onOpen();
      }}
      onKeyDown={(event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        onOpen();
      }}
    >
      {children}
    </div>
  );
}
