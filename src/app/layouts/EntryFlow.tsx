import * as React from "react";
import { useNavigate } from "react-router";
import { useAppT } from "@/app/i18n";
import { ModalShell } from "@/components/overlays";
import { SelectableRow } from "@/components/selection";
import { Text } from "@/components/typography";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useAccess } from "@/features/access";
import { useAuth } from "@/features/auth";
import { authApi } from "@/features/auth/api";
import { clearEntry, readEntry } from "@/features/auth/entry";
import { ActiveBranchContext, useBranches } from "@/features/branches";
import { usePlanState } from "@/features/plans/plansApi";
import { setOnboardingHidden } from "@/features/onboarding/onboarding";
import { useSettingsList } from "@/features/settings/settingsQueries";
import { branchSchema } from "@/features/settings/settingsTypes";

const CustomerImportDrawer = React.lazy(() => import("@/features/customers/CustomerImportDrawer").then((module) => ({ default: module.CustomerImportDrawer })));

type Step = "branch" | "welcome" | "offer" | "import";

/**
 * Lo que se pregunta al entrar, de a una cosa: a quien trabaja en varias sucursales, en cuál está hoy; a una cuenta
 * nueva, qué quedó listo y por dónde seguir; a quien trae su clientela, si la sube ya. Al recargar no vuelve a salir.
 */
export function EntryFlow() {
  const access = useAccess();
  const { user } = useAuth();
  const [mark] = React.useState(readEntry);
  const plan = usePlanState();
  const branches = useBranches();
  const picksBranch = !access.previewing && !access.role.startsWith("barbero") && branches.length > 1;
  const offers = Boolean(user?.offersClientImport);
  const [step, setStep] = React.useState<Step | null>(() => (mark?.kind === "signup" ? "welcome" : mark ? (picksBranch ? "branch" : offers ? "offer" : null) : null));

  // Atendido (o sin nada que preguntar), no vuelve al recargar.
  React.useEffect(() => {
    if (step === null) clearEntry();
  }, [step]);

  const isBlocked = plan.data?.status === "expired" || plan.data?.status === "unpaid";
  if (!step || !plan.data || isBlocked) return null;
  return <EntryStep step={step} company={mark?.company ?? ""} summary={mark?.summary} onStep={setStep} offers={offers} />;
}

interface EntryStepProps {
  step: Step;
  company: string;
  summary?: string;
  offers: boolean;
  onStep: (step: Step | null) => void;
}

function EntryStep({ step, company, summary, offers, onStep }: EntryStepProps) {
  const t = useAppT();
  const navigate = useNavigate();
  const { refresh } = useAuth();
  const active = React.useContext(ActiveBranchContext);
  const branches = useBranches();
  const photos = useSettingsList("branches", branchSchema).data?.items;
  const finish = () => onStep(null);

  const closeOffer = () => {
    finish();
    // Si no se guarda, se vuelve a ofrecer la próxima vez: no hace falta molestar con un error.
    void authApi.closeImportOffer().then(refresh, () => undefined);
  };

  if (step === "import")
    return (
      <React.Suspense fallback={null}>
        <CustomerImportDrawer open onOpenChange={(open) => !open && finish()} branchId={active?.branchId ?? branches[0]?.id ?? ""} />
      </React.Suspense>
    );

  if (step === "branch")
    return (
      <ModalShell open onOpenChange={(open) => !open && onStep(offers ? "offer" : null)} title={t("entry.branch.title")} description={t("entry.branch.hint")}>
        <div role="radiogroup" aria-label={t("entry.branch.title")} className="space-y-1" data-testid="entry-branches">
          {branches.map((branch) => {
            const photo = photos?.find((item) => item.id === branch.id)?.photos[0];
            return (
              <SelectableRow
                key={branch.id}
                role="radio"
                size="lg"
                checked={!active?.isAll && branch.id === active?.branchId}
                label={[branch.name, branch.meta].filter(Boolean).join(", ")}
                onClick={() => {
                  active?.choose(branch.id);
                  onStep(offers ? "offer" : null);
                }}
                leading={
                  <Avatar className="size-11 rounded-lg after:rounded-lg">
                    {photo && <AvatarImage src={photo} alt="" className="object-cover" />}
                    <AvatarFallback className="rounded-lg">{branch.initial}</AvatarFallback>
                  </Avatar>
                }
              >
                <Text as="span" weight="semibold">
                  {branch.name}
                </Text>
                {branch.meta && (
                  <Text as="span" variant="muted" className="truncate">
                    {branch.meta}
                  </Text>
                )}
              </SelectableRow>
            );
          })}
        </div>
      </ModalShell>
    );

  if (step === "welcome")
    return (
      <ModalShell
        open
        onOpenChange={(open) => !open && finish()}
        title={t("entry.welcome.title", { company })}
        description={summary}
        actions={
          <>
            <Button type="button" variant="outline" onClick={() => onStep("import")} data-testid="entry-import">
              {t("entry.welcome.import")}
            </Button>
            <Button
              type="button"
              onClick={() => {
                setOnboardingHidden(false);
                finish();
                navigate("/metricas");
              }}
              data-testid="entry-start"
            >
              {t("entry.welcome.start")}
            </Button>
          </>
        }
      >
        <Text tone="secondary">{t("entry.welcome.next")}</Text>
      </ModalShell>
    );

  return (
    <ModalShell
      open
      onOpenChange={(open) => !open && finish()}
      title={t("entry.import.title")}
      actions={
        <>
          <Button type="button" variant="ghost" onClick={closeOffer} data-testid="entry-offer-never">
            {t("entry.import.never")}
          </Button>
          <Button type="button" variant="outline" onClick={finish}>
            {t("entry.import.later")}
          </Button>
          <Button type="button" onClick={() => onStep("import")} data-testid="entry-import">
            {t("entry.welcome.import")}
          </Button>
        </>
      }
    >
      <Text tone="secondary">{t("entry.import.hint")}</Text>
    </ModalShell>
  );
}
