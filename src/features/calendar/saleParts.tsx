import type * as React from "react";
import type { LucideIcon } from "lucide-react";
import { PanelCard, PanelCardHead } from "@/components/panel";
import { IconTile } from "@/components/utility/IconTile";

/**
 * Lo que comparten las ventas del calendario (de producto y sin cita) con «Crear cita»: la tarjeta teñida del sistema
 * (`PanelCard`) con lo que se va armando arriba y el icono de cada campo, apagado mientras está vacío.
 */

/** La cabecera de la tarjeta: qué es, lo que va quedando (grande) y una línea de contexto. */
export function SaleCardHead({ eyebrow, title, lead }: { eyebrow: string; title: string; lead: string }) {
  return <PanelCardHead eyebrow={eyebrow} title={title} lead={lead} />;
}

/** La tarjeta teñida que lleva todo, como la de «Crear cita». */
export function SaleCard({ testId, children }: { testId: string; children: React.ReactNode }) {
  return <PanelCard testId={testId}>{children}</PanelCard>;
}

/** El icono de un campo sin foto: apagado mientras está vacío, de color cuando ya tiene algo. */
export function FieldIcon({ icon: Icon, filled }: { icon: LucideIcon; filled: boolean }) {
  return <IconTile size="md" shape="rounded" tone={filled ? "primary" : "neutral"} icon={<Icon />} />;
}
