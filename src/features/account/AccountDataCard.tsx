import { Link } from "react-router";
import { useAppT } from "@/app/i18n";
import { Button } from "@/components/ui/button";
import { describePhone } from "@/features/auth/phoneLabel";
import type { AuthUser } from "@/features/auth/types";
import { SettingsCard } from "@/features/settings/SettingsFormParts";
import { InfoRow } from "@/features/team/teamShared";
import { TEAM_ROLE_KEYS } from "@/features/team/types";

/** Los datos de quien entró, solo para leer: los cambia quien administra el equipo. */
export function AccountDataCard({ user, showPlan }: { user: AuthUser; showPlan: boolean }) {
  const t = useAppT();
  const roles = user.profiles ?? (user.teamRole ? [user.teamRole] : []);
  return (
    <SettingsCard title={t("account.data.title")} description={t("account.data.hint")}>
      <div data-testid="account-data">
        <InfoRow label={t("account.data.name")}>{user.name}</InfoRow>
        <InfoRow label={t("account.data.phone")}>{user.phone ? describePhone(user.phone) : "—"}</InfoRow>
        <InfoRow label={t("account.data.email")}>{user.email}</InfoRow>
        {roles.length > 0 && <InfoRow label={t("account.data.role")}>{roles.map((role) => t(TEAM_ROLE_KEYS[role])).join(", ")}</InfoRow>}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline" size="sm">
          <Link to="/configuracion/inicio-sesion">{t("account.data.signIn")}</Link>
        </Button>
        {showPlan && (
          <Button asChild variant="outline" size="sm">
            <Link to="/configuracion/facturacion">{t("account.data.plan")}</Link>
          </Button>
        )}
      </div>
    </SettingsCard>
  );
}
