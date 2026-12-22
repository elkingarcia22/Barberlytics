import { ActionTile } from "@/components/utility";
import { IconTile } from "@/components/utility/IconTile";
import { ThemaIcon, type IconName } from "@/icons";

/** Una fila que lleva a otra página del panel: icono, qué es, un resumen y la flecha. */
export function NavRow({ icon, leading, title, description, onClick, testId }: { icon?: IconName; leading?: React.ReactNode; title: string; description?: React.ReactNode; onClick: () => void; testId?: string }) {
  return <ActionTile layout="row" chevron leading={leading ?? <IconTile size="md" shape="circle" tone="neutral" icon={<ThemaIcon name={icon ?? "info"} />} />} title={title} description={description} onClick={onClick} data-testid={testId} />;
}


/** Un enlace discreto a otra página del panel. */
export function NavRowLink({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="tap-target inline-flex items-center gap-1 rounded-md text-sm font-medium text-text-secondary outline-none transition-colors duration-fast hover:text-text-primary focus-visible:ring-2 focus-visible:ring-ring/50">
      {label}
      <ThemaIcon name="chevronRight" size="sm" />
    </button>
  );
}
