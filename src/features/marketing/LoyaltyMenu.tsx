import { CalendarHeart, Layers, Send, type LucideIcon } from "lucide-react";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { OptionTile } from "@/components/selection";
import { LOYALTY_SECTIONS, type LoyaltySection } from "./loyaltySections";

const SECTION: Readonly<Record<LoyaltySection, { label: AppMessageKey; icon: LucideIcon }>> = {
  campanas: { label: "loyalty.section.campaigns", icon: Send },
  momentos: { label: "loyalty.section.moments", icon: CalendarHeart },
  todo: { label: "loyalty.section.all", icon: Layers },
};

/** El menú de Fidelización: las mismas tarjetas en fila que el de Métricas. */
export function LoyaltyMenu({ section, onSelect }: { section: LoyaltySection; onSelect: (id: LoyaltySection) => void }) {
  const t = useAppT();
  return (
    <nav aria-label={t("nav.clients2.campaigns")} className="mb-section min-w-0" data-testid="loyalty-menu">
      <div role="radiogroup" aria-label={t("nav.clients2.campaigns")} className="-mx-1 flex gap-stack overflow-x-auto px-1 pb-1 [scrollbar-width:thin]">
        {LOYALTY_SECTIONS.map((id) => (
          <OptionTile
            key={id}
            compact
            className="min-w-40 flex-1"
            option={{ value: id, label: t(SECTION[id].label), icon: SECTION[id].icon }}
            selected={id === section}
            onSelect={() => onSelect(id)}
          />
        ))}
      </div>
    </nav>
  );
}
