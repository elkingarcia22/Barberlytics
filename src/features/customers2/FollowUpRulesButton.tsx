import { useNavigate } from "react-router";
import { Settings2 } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { Button } from "@/components/ui/button";
import { useAccess } from "@/features/access";

/** Dónde viven las reglas del seguimiento: una pantalla propia, abierta desde cualquier lugar de Clientes. */
export const FOLLOW_UP_RULES_PATH = "/clientes/seguimiento/reglas";

/**
 * «Reglas del seguimiento», siempre a mano en Clientes (Lista, Seguimiento, Retención y la ficha): solo para el dueño y
 * el administrador, que son quienes las cambian.
 */
export function FollowUpRulesButton() {
  const t = useAppT();
  const navigate = useNavigate();
  const { role } = useAccess();
  if (role !== "owner" && role !== "admin") return null;
  return (
    <Button variant="outline" onClick={() => navigate(FOLLOW_UP_RULES_PATH)} data-testid="follow-up-rules-open">
      <Settings2 /> {t("book.fu.rules.title")}
    </Button>
  );
}
