import * as React from "react";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { describeError, isApiError } from "@/lib/api";
import { FormDrawer } from "@/components/blocks";
import { ConfirmDialog } from "@/components/overlays";
import type { FieldErrors } from "@/features/settings/SettingsFormParts";
import { BranchForm } from "@/features/settings/sections/BranchForm";
import { EMPTY_BRANCH, validateBranch } from "@/features/settings/sections/branchDraft";
import { useSettingsList, useSettingsListMutations, useSettingsSection } from "@/features/settings/settingsQueries";
import { branchSchema, pricingSchema, type BranchInput } from "@/features/settings/settingsTypes";

export interface AddBranchFlowProps {
  /** La sucursal en la que se está, para poder quedarse en ella. */
  currentName: string;
  onClose: () => void;
  onSwitch: (branchId: string) => void;
}

/**
 * Agregar una sucursal desde la cabecera: primero se dice que nace vacía, luego sus datos básicos (las fotos y lo
 * legal se completan en Configuración) y al final se elige si trabajar en ella o quedarse donde se estaba.
 */
export function AddBranchFlow({ currentName, onClose, onSwitch }: AddBranchFlowProps) {
  const t = useAppT();
  const list = useSettingsList("branches", branchSchema);
  const { save } = useSettingsListMutations("branches", branchSchema);
  const currency = useSettingsSection("pricing", pricingSchema).data?.currency;
  const [step, setStep] = React.useState<"intro" | "form" | "done">("intro");
  const [draft, setDraft] = React.useState<BranchInput>(EMPTY_BRANCH);
  const [errors, setErrors] = React.useState<FieldErrors>({});
  const [created, setCreated] = React.useState<{ id: string; name: string } | null>(null);

  const submit = () => {
    const found = validateBranch(draft, t);
    if (Object.values(found).some(Boolean)) {
      setErrors(found);
      return;
    }
    const before = new Set((list.data?.items ?? []).map((item) => item.id));
    save.mutate(
      { itemId: null, body: draft },
      {
        onSuccess: ({ items }) => {
          const branch = items.find((item) => !before.has(item.id));
          toast.success(t("cfg.branches.created"));
          if (!branch) {
            onClose();
            return;
          }
          setCreated({ id: branch.id, name: branch.name });
          setStep("done");
        },
        onError: (error) => {
          const fields = isApiError(error) ? error.fieldErrors : undefined;
          if (fields) setErrors(Object.fromEntries(Object.entries(fields).map(([name, messages]) => [name, messages[0]])));
          else toast.error(describeError(error).title, { description: describeError(error).description });
        },
      }
    );
  };

  return (
    <>
      <ConfirmDialog
        open={step === "intro"}
        onOpenChange={(open) => !open && step === "intro" && onClose()}
        title={t("branch.addTitle")}
        description={t("branch.addIntro")}
        confirmLabel={t("branch.addContinue")}
        onConfirm={() => {
          setDraft({ ...EMPTY_BRANCH, currency: currency ?? EMPTY_BRANCH.currency });
          setStep("form");
        }}
      />
      <FormDrawer open={step === "form"} size="lg" title={t("branch.addFormTitle")} description={t("cfg.branches.formHint")} onClose={onClose} submitLabel={t("cfg.save")} pending={save.isPending} onSubmit={submit} submitTestId="add-branch-submit">
        <BranchForm
          reduced
          draft={draft}
          errors={errors}
          set={(key, value) => {
            setDraft((current) => ({ ...current, [key]: value }));
            setErrors((current) => ({ ...current, [key]: undefined }));
          }}
          replace={(next) => setDraft(next)}
        />
      </FormDrawer>
      <ConfirmDialog
        open={step === "done" && created !== null}
        onOpenChange={(open) => !open && onClose()}
        title={t("branch.switchTitle", { name: created?.name ?? "" })}
        description={t("branch.switchHint", { current: currentName })}
        confirmLabel={t("branch.switchNow", { name: created?.name ?? "" })}
        cancelLabel={t("branch.switchStay")}
        onConfirm={() => {
          if (created) onSwitch(created.id);
          onClose();
        }}
      />
    </>
  );
}
