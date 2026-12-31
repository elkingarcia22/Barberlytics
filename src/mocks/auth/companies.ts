import { db } from "../db";
import type { MockTeamRole } from "../db";

export interface MockAccountCompany {
  id: string;
  name: string;
  logo: string | null;
  roles: readonly MockTeamRole[];
  status: "active" | "expired" | "none";
}

const OWN_COMPANY_ID = "cmp_demo";

/** Quien trabaja en más de una barbería. La segunda tiene el plan vencido, para ver ese caso. */
const OTHER_COMPANIES: Readonly<Record<string, readonly MockAccountCompany[]>> = {
  acc_manager: [{ id: "cmp_norte", name: "Barbería del Norte", logo: null, roles: ["admin"], status: "expired" }],
};

export function companiesOf(accountId: string, role: MockTeamRole): readonly MockAccountCompany[] {
  const others = OTHER_COMPANIES[accountId] ?? [];
  if (others.length === 0) return [];
  const { name } = db.settings.sections.company as { name?: string };
  return [{ id: OWN_COMPANY_ID, name: db.branding.name ?? name ?? "Barberlytics", logo: db.branding.logo, roles: [role], status: "active" }, ...others];
}

/** La empresa a la que entró, si no es la de la demo: su plan manda sobre el de esta. */
export function chosenCompany(accountId: string, role: MockTeamRole): MockAccountCompany | null {
  const chosen = db.accounts.byId[accountId]?.companyId;
  return companiesOf(accountId, role).find((item) => item.id === chosen) ?? null;
}
