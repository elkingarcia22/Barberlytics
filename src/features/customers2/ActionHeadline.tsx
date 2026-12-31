import type * as React from "react";
import { Text } from "@/components/typography";
import { IconTile } from "@/components/utility/IconTile";

export type ActionTone = "positive" | "warning" | "negative" | "info" | "primary";

interface ActionHeadlineProps {
  icon: React.ReactNode;
  tone: ActionTone;
  /** Qué es: «Lo que toca ahora». */
  eyebrow: string;
  title: string;
  hint?: string;
}

/** «Lo que toca ahora»: el icono con su tono, la acción en grande y su porqué. La misma en la ficha y en Métricas. */
export function ActionHeadline({ icon, tone, eyebrow, title, hint }: ActionHeadlineProps) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <IconTile icon={icon} tone={tone} size="lg" />
      <div className="flex min-w-0 flex-col gap-0.5">
        <Text as="span" size="ui" weight="medium" tone="muted">
          {eyebrow}
        </Text>
        <span className="text-base font-semibold text-text-primary">{title}</span>
        {hint && (
          <Text as="span" size="ui" tone="secondary" className="lg:line-clamp-1">
            {hint}
          </Text>
        )}
      </div>
    </div>
  );
}
