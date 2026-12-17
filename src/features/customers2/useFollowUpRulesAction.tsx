import { useSearchParams } from "react-router";
import { Settings2 } from "@/icons/glyphs/Settings2";
import { useAppT } from "@/app/i18n";
import type { RailActionSpec } from "@/components/action-rail";
import { useAccess } from "@/features/access";

/** `?reglas=1`: el cajón de las reglas abierto. Así se abre igual desde la barra, la cabecera o un enlace. */
export const RULES_PARAM = "reglas";

export function useRulesParam() {
  const [params, setParams] = useSearchParams();
  const open = params.get(RULES_PARAM) === "1";
  const setOpen = (next: boolean) =>
    setParams(
      (current) => {
        const copy = new URLSearchParams(current);
        if (next) copy.set(RULES_PARAM, "1");
        else copy.delete(RULES_PARAM);
        return copy;
      },
      { replace: true }
    );
  return [open, setOpen] as const;
}

/**
 * «Reglas del seguimiento» como una acción más de la pantalla: va a la barra flotante o a la cabecera según dónde
 * elija la persona sus acciones, igual que crear o importar. Solo para el dueño y el administrador; `null` para el resto.
 */
export function useFollowUpRulesAction(): RailActionSpec | null {
  const t = useAppT();
  const { role } = useAccess();
  const [, setOpen] = useRulesParam();
  if (role !== "owner" && role !== "admin") return null;
  return { id: "follow-up-rules", label: t("book.fu.rules.title"), icon: <Settings2 className="size-5" strokeWidth={2} />, scope: ["screen"], onSelect: () => setOpen(true) };
}
