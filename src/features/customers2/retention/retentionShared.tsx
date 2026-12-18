import * as React from "react";
import { SectionHeader } from "@/components/utility";

/** Un bloque de la pantalla como los de la ficha: un título liviano, una línea que dice qué responde y sus piezas debajo. */
export function RetentionSection({ title, description, children, testId }: { title: string; description?: string; children: React.ReactNode; testId?: string }) {
  return (
    <section className="flex flex-col gap-stack" aria-label={title} data-testid={testId}>
      <SectionHeader title={title} description={description} className="border-0 pb-0" />
      {children}
    </section>
  );
}

