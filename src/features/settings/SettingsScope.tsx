import * as React from "react";
import { toast } from "sonner";
import type { ZodType } from "zod";
import { useAppT } from "@/app/i18n";
import { describeError } from "@/lib/api";
import { Field } from "@/components/forms";
import { ConfirmDialog } from "@/components/overlays";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useBranches } from "@/features/branches";
import { useResetSettingsSection, useSectionBranches } from "./settingsQueries";
import type { SettingsSectionId } from "./settingsTypes";

/** Radix no admite un valor vacío en un select. */
const BUSINESS = "business";

export interface SettingsScopeProps<T> {
  section: SettingsSectionId;
  schema: ZodType<T>;
  branchId: string | null;
  onChange: (branchId: string | null) => void;
  /** Hay cambios sin guardar: primero se guardan o se descartan. */
  disabled: boolean;
  /** La sucursal volvió a lo del negocio. */
  onReset: (general: T) => void;
}

/**
 * A quién le aplica el ajuste: a todo el negocio o a una sucursal. Una sin ajustes propios usa los del negocio, y al
 * guardar aquí se queda con los suyos; con «Usar lo del negocio» los suelta.
 */
export function SettingsScope<T>({ section, schema, branchId, onChange, disabled, onReset }: SettingsScopeProps<T>) {
  const t = useAppT();
  const branches = useBranches();
  const own = useSectionBranches(section, branches.length > 1).data?.branchIds ?? [];
  const reset = useResetSettingsSection(section, schema);
  const [confirming, setConfirming] = React.useState(false);
  if (branches.length < 2) return null;
  const name = branches.find((branch) => branch.id === branchId)?.name ?? "";
  const hasOwn = branchId !== null && own.includes(branchId);

  return (
    <div className="flex flex-col gap-2" data-testid="settings-scope">
      <Field label={t("cfg.scope.label")} className="sm:max-w-xs">
        <Select value={branchId ?? BUSINESS} onValueChange={(value) => onChange(value === BUSINESS ? null : value)} disabled={disabled}>
          <SelectTrigger data-testid="settings-scope-select">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={BUSINESS}>{t("cfg.scope.all")}</SelectItem>
            {branches.map((branch) => (
              <SelectItem key={branch.id} value={branch.id}>
                {own.includes(branch.id) ? t("cfg.scope.own", { name: branch.name }) : branch.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      {branchId !== null && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <Text variant="muted">{t(hasOwn ? "cfg.scope.hasOwn" : "cfg.scope.inherits", { name })}</Text>
          {hasOwn && (
            <Button type="button" variant="outline" size="sm" onClick={() => setConfirming(true)} disabled={disabled} data-testid="settings-scope-reset">
              {t("cfg.scope.reset")}
            </Button>
          )}
        </div>
      )}
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        variant="warning"
        title={t("cfg.scope.resetTitle")}
        description={t("cfg.scope.resetHint", { name })}
        confirmLabel={t("cfg.scope.reset")}
        loading={reset.isPending}
        onConfirm={() => {
          if (branchId === null) return;
          reset.mutate(branchId, {
            onSuccess: (general) => {
              onReset(general);
              toast.success(t("cfg.scope.resetDone"), { description: name });
            },
            onError: (error) => toast.error(describeError(error).title, { description: describeError(error).description }),
            onSettled: () => setConfirming(false),
          });
        }}
      />
    </div>
  );
}
