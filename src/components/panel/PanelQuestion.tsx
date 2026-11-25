import * as React from "react";
import { Text } from "@/components/typography";
import { cn } from "@/lib/utils";

/** Una pregunta con lo suyo debajo, con el mismo título para todas («¿Qué se va a hacer?»). */
export function PanelQuestion({ title, aside, children, className }: { title: string; aside?: React.ReactNode; children: React.ReactNode; className?: string }) {
  const id = React.useId();
  return (
    <section aria-labelledby={id} className={cn("flex min-w-0 flex-col gap-2", className)}>
      <div className="flex min-h-8 items-center justify-between gap-3">
        <Text id={id} size="sm" weight="medium" truncate>
          {title}
        </Text>
        {aside}
      </div>
      {children}
    </section>
  );
}

