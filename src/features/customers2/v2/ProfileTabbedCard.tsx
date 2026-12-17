import * as React from "react";
import { ThemaTabs } from "@/components/navigation";
import { Text } from "@/components/typography";
import { InfoCard } from "@/features/team/teamShared";
import { SECTION_JUMP_EVENT } from "./profileActionsModel";

export interface ProfileCardTab {
  id: string;
  label: string;
  /** Cuántos hay dentro, como en las pestañas de Visitas; el 0 no se muestra. */
  badge?: number;
  /** El ancla de la ficha que lleva a esta pestaña (`PROFILE_SECTIONS`): saltar a ella la abre. */
  section?: string;
  content: React.ReactNode;
}

/**
 * Varias tarjetas de la ficha que miran lo mismo, juntas en una con una pestaña cada una: apiladas ocupaban media
 * pantalla. Cada pestaña conserva su ancla: un enlace del Resumen o de Métricas que salta a ella la abre.
 */
export function ProfileTabbedCard({ title, tabs, testId }: { title: string; tabs: readonly ProfileCardTab[]; testId?: string }) {
  const [active, setActive] = React.useState(tabs[0]?.id ?? "");
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const onJump = (event: Event) => {
      const section = (event as CustomEvent<string>).detail;
      const tab = tabs.find((item) => item.section === section);
      if (tab) setActive(tab.id);
    };
    node.addEventListener(SECTION_JUMP_EVENT, onJump);
    return () => node.removeEventListener(SECTION_JUMP_EVENT, onJump);
  }, [tabs]);
  const current = tabs.find((item) => item.id === active) ?? tabs[0];
  return (
    <div ref={ref} className="relative min-w-0" data-testid={testId} data-tab={current?.id}>
      {/* Las anclas de cada pestaña, arriba de la tarjeta: saltar a una baja hasta aquí y abre la suya. */}
      {tabs.map((tab) => tab.section && <span key={tab.id} id={tab.section} aria-hidden className="absolute top-0 block scroll-mt-24" />)}
      <InfoCard title={title}>
        {/* En pantallas angostas la tira se desliza de lado en vez de cortarse. */}
        <div className="-mx-1 mb-5 overflow-x-auto px-1 pb-1">
          <ThemaTabs className="mb-0 w-max min-w-full" fitContent tabs={tabs.map(({ id, label, badge }) => ({ id, label, badge }))} activeTabId={current?.id ?? ""} onTabChange={setActive} />
        </div>
        {current?.content}
      </InfoCard>
    </div>
  );
}

/**
 * El marco de un bloque que puede ir solo (su tarjeta) o dentro de una pestaña de `ProfileTabbedCard` (`embedded`):
 * ahí el título ya lo dice la pestaña, y quedan su explicación y sus acciones encima del contenido.
 */
export function ProfileBlockFrame({ embedded, title, description, actions, children }: { embedded: boolean; title: string; description: string; actions?: React.ReactNode; children: React.ReactNode }) {
  if (!embedded) {
    return (
      <InfoCard title={title} description={description} actions={actions}>
        {children}
      </InfoCard>
    );
  }
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Text size="sm" tone="muted">
          {description}
        </Text>
        {actions}
      </div>
      {children}
    </div>
  );
}
