import { useNavigate } from "react-router";
import { useAppT } from "@/app/i18n";
import { ShellMenuRow } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { useAccess } from "@/features/access";
import { useActiveBranchId } from "@/features/branches";
import { ThemaIcon } from "@/icons";
import { setOnboardingHidden, useOnboarding, useOnboardingHidden } from "./onboarding";

/** Lo que falta, solo si la lista se ocultó y la persona es quien la completa. */
function useHiddenOnboarding() {
  const access = useAccess();
  const navigate = useNavigate();
  const branchId = useActiveBranchId();
  const enabled = useOnboardingHidden() && !access.previewing && (access.role === "owner" || access.role === "admin");
  const { data } = useOnboarding(branchId, enabled);
  if (!enabled || !data || data.done === data.total) return null;
  const show = () => {
    setOnboardingHidden(false);
    navigate("/metricas");
  };
  return { done: data.done, total: data.total, show };
}

/** El cohete de la cabecera: devuelve los primeros pasos que se ocultaron con algo pendiente. */
export function OnboardingButton() {
  const t = useAppT();
  const pending = useHiddenOnboarding();
  if (!pending) return null;
  const label = `${t("onboarding.show")}: ${t("onboarding.showHint", { done: pending.done, total: pending.total })}`;
  return (
    <Button type="button" variant="ghost" size="icon-sm" onClick={pending.show} aria-label={label} title={label} data-testid="onboarding-show">
      <ThemaIcon name="rocket" size="sm" />
    </Button>
  );
}

/** Lo mismo en pantalla chica, como fila del menú. */
export function OnboardingRow() {
  const t = useAppT();
  const pending = useHiddenOnboarding();
  if (!pending) return null;
  return <ShellMenuRow icon={<ThemaIcon name="rocket" />} label={t("onboarding.show")} description={t("onboarding.showHint", { done: pending.done, total: pending.total })} onSelect={pending.show} />;
}
