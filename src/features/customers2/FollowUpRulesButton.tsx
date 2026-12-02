import { useSearchParams } from "react-router";
import { Settings2 } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { Button } from "@/components/ui/button";
import { useAccess } from "@/features/access";
import { FollowUpRulesModal } from "./FollowUpRulesModal";

/** `?reglas=1`: el modal de las reglas abierto. Así lo abre también la acción «Reglas» de «Por hacer». */
export const RULES_PARAM = "reglas";

/**
 * «Reglas del seguimiento», siempre a mano en Clientes (Lista, Seguimiento, Retención y la ficha): el botón y su modal a
 * pantalla completa, solo para el dueño y el administrador, que son quienes las cambian. El modal vive en la URL, así
 * que se abre igual desde el botón, desde «Por hacer» o desde un enlace.
 */
export function FollowUpRulesButton() {
  const t = useAppT();
  const { role } = useAccess();
  const [params, setParams] = useSearchParams();
  if (role !== "owner" && role !== "admin") return null;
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
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)} data-testid="follow-up-rules-open">
        <Settings2 /> {t("book.fu.rules.title")}
      </Button>
      <FollowUpRulesModal open={open} onOpenChange={setOpen} />
    </>
  );
}
