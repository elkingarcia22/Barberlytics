import * as React from "react";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { ThemaTabs } from "@/components/navigation";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAccess } from "@/features/access";
import { PermissionsForm } from "@/features/team/forms/PermissionsForm";
import { permissionsOfRole, useRolePermissions, useSaveRolePermissions } from "@/features/team/rolePermissions";
import { managesRole } from "@/features/team/teamAccess";
import { TEAM_ROLE_KEYS, teamRoleSchema, type Permissions, type TeamRole } from "@/features/team/types";
import { Check } from "@/icons/glyphs/Check";
import { Info } from "@/icons/glyphs/Info";
import { QueryBoundary, toastError } from "@/lib/query";
import { useCompactViewport } from "@/lib/viewport";
import { SettingsCard, SettingsDocumentSkeleton } from "../SettingsFormParts";

/**
 * Permisos por rol: con qué nace cada persona, una pestaña por rol. El dueño cambia los de todos menos los suyos
 * (puede todo); el administrador, los de quienes gestiona. Guardar cambia a la gente de ese rol, salvo a quien tenga
 * los suyos en su ficha (Equipo › Permisos).
 */
export function RolePermissionsSettings() {
  const t = useAppT();
  const compact = useCompactViewport();
  const access = useAccess();
  const query = useRolePermissions();
  const [role, setRole] = React.useState<TeamRole>("barbero-comision");
  const canEdit = role !== "owner" && access.can("permissions", "edit") && managesRole(access, role);

  return (
    <SettingsCard title={t("settings.permissions")} description={t("cfg.permissions.hint")}>
      {compact ? (
        <Select value={role} onValueChange={(id) => setRole(id as TeamRole)}>
          <SelectTrigger aria-label={t("settings.permissions")} data-testid="permissions-role">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {teamRoleSchema.options.map((option) => (
              <SelectItem key={option} value={option}>
                {t(TEAM_ROLE_KEYS[option])}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : (
        <ThemaTabs className="mb-0" fitContent tabs={teamRoleSchema.options.map((option) => ({ id: option, label: t(TEAM_ROLE_KEYS[option]) }))} activeTabId={role} onTabChange={(id) => setRole(id as TeamRole)} />
      )}
      <QueryBoundary query={query} loading={<SettingsDocumentSkeleton />}>
        {(data) => {
          const saved = permissionsOfRole(data, role);
          if (canEdit) return <RoleEditor key={role} role={role} saved={saved} />;
          return (
            <>
              <Alert>
                <Info />
                <AlertDescription>{t(role === "owner" ? "cfg.permissions.ownerAll" : "cfg.permissions.readOnly")}</AlertDescription>
              </Alert>
              <PermissionsForm role={role} value={saved} />
            </>
          );
        }}
      </QueryBoundary>
    </SettingsCard>
  );
}

function RoleEditor({ role, saved }: { role: TeamRole; saved: Permissions }) {
  const t = useAppT();
  const save = useSaveRolePermissions(role);
  const [draft, setDraft] = React.useState(saved);
  const isDirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const submit = () => save.mutate(draft, { onSuccess: (data) => { setDraft(permissionsOfRole(data, role)); toast.success(t("cfg.permissions.saved")); }, onError: (error) => toastError(error) });
  return (
    <>
      <PermissionsForm role={role} value={draft} onChange={setDraft} />
      {isDirty && (
        <div className="sticky bottom-4 z-sticky flex justify-end gap-2 rounded-xl border border-border bg-surface/95 p-3 shadow-card backdrop-blur max-lg:[&>button]:h-11 max-lg:[&>button]:flex-1">
          <Button type="button" variant="outline" onClick={() => setDraft(saved)} disabled={save.isPending}>
            {t("cfg.discard")}
          </Button>
          <Button type="button" onClick={submit} disabled={save.isPending} data-testid="permissions-save">
            <Check /> {t("cfg.save")}
          </Button>
        </div>
      )}
    </>
  );
}
