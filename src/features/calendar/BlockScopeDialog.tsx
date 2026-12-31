import { CalendarDays } from "@/icons/glyphs/CalendarDays";
import { CalendarRange } from "@/icons/glyphs/CalendarRange";
import { useAppT } from "@/app/i18n";
import { ModalShell } from "@/components/overlays";
import { ActionTile } from "@/components/utility";
import { IconTile } from "@/components/utility/IconTile";
import type { BlockScope } from "./types";

/**
 * Un bloqueo que se repite: antes de cambiarlo o quitarlo, a qué días va.
 * Elegir ya decide, así que no hay una segunda confirmación; cerrar lo deja
 * como estaba.
 */

export interface BlockScopeDialogProps {
  /** Qué se va a hacer; `null`, cerrado. */
  intent: "edit" | "move" | "remove" | null;
  /** «Almuerzo» y el día que se tocó, ya escritos. */
  name: string;
  day: string;
  pending?: boolean;
  onOpenChange: (open: boolean) => void;
  onPick: (scope: BlockScope) => void;
}

export function BlockScopeDialog({ intent, name, day, pending = false, onOpenChange, onPick }: BlockScopeDialogProps) {
  const t = useAppT();
  const tone = intent === "remove" ? "negative" : "primary";
  return (
    <ModalShell open={intent !== null} onOpenChange={onOpenChange} size="sm" title={t(intent === "remove" ? "calendar.blockScope.removeTitle" : "calendar.blockScope.title", { name })} description={t("calendar.blockScope.hint")}>
      <div className="flex flex-col gap-2" data-testid="block-scope">
        <ActionTile
          leading={<IconTile size="md" shape="circle" tone={tone} icon={<CalendarDays />} />}
          title={t("calendar.blockScope.one")}
          description={t("calendar.blockScope.oneHint", { day })}
          disabled={pending}
          onClick={() => onPick("one")}
          data-testid="block-scope-one"
        />
        <ActionTile
          leading={<IconTile size="md" shape="circle" tone={tone} icon={<CalendarRange />} />}
          title={t("calendar.blockScope.following")}
          description={t("calendar.blockScope.followingHint", { day })}
          disabled={pending}
          onClick={() => onPick("following")}
          data-testid="block-scope-following"
        />
      </div>
    </ModalShell>
  );
}
