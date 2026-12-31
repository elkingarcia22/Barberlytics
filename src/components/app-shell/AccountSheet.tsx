import * as React from "react";
import { ChevronDown } from "@/icons/glyphs/ChevronDown";
import { ChevronLeft } from "@/icons/glyphs/ChevronLeft";
import { LogOut } from "@/icons/glyphs/LogOut";
import { SheetActionGroup, SheetActionRow } from "@/components/action-rail";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useT } from "@/i18n";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import { UserAvatar } from "./AccountMenu";
import { CompanyMark } from "./CompanyMenu";
import { useShellConfig } from "./shellConfig";
import { companyMeta } from "./workspaceUsage";

type AccountPage = "home" | "company" | "role";

/** La sucursal y el rol activos. */
function useShellContext() {
  const { chrome, companies, activeCompanyId, roles, activeRoleId } = useShellConfig();
  const company = chrome.company ? (companies.find((item) => item.id === activeCompanyId) ?? companies[0]) : undefined;
  const role = chrome.role ? (roles.find((item) => item.id === activeRoleId) ?? roles[0]) : undefined;
  return { company, role };
}

/**
 * ACCOUNT SHEET
 *
 * El chip de la cabecera en pantalla chica, el mismo que en ancho (`AccountMenu`): la cara y, al lado, en qué sucursal
 * estás y con qué rol, que deciden lo que se ve en toda la pantalla. Abre una hoja para cambiarlos, cada uno en su fila y con su lista, y para salir. Los
 * avisos y la búsqueda van a su lado; el resto de la cabecera, en el pie del menú (`ShellMenuRows`). Es una sola hoja
 * con páginas: el segundo paso reemplaza al primero y trae «Atrás».
 */
export function AccountSheet() {
  const t = useT();
  const [open, setOpen] = React.useState(false);
  const [page, setPage] = React.useState<AccountPage>("home");
  const { user, chrome, companies, onSelectCompany, workspaceLabels, roles, onSelectRole, onLogout } = useShellConfig();

  const close = React.useCallback(() => setOpen(false), []);
  const after = (run?: () => void) => () => {
    close();
    window.setTimeout(() => run?.(), 0);
  };
  const { company, role } = useShellContext();
  const titles: Record<AccountPage, string> = {
    home: t("shell.account"),
    company: workspaceLabels.list,
    role: t("shell.viewAs"),
  };

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) setPage("home");
      }}
    >
      <SheetTrigger asChild>
        <button
          type="button"
          data-testid="shell-avatar"
          aria-label={[
            [t("shell.account"), chrome.profile ? user.name : null].filter(Boolean).join(", "),
            company && `${workspaceLabels.entity}: ${company.name}`,
            role && `${t("shell.role")}: ${role.label}`,
          ]
            .filter(Boolean)
            .join(". ")}
          className={cn(
            "relative flex h-11 min-w-0 items-center gap-2 rounded-full text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            company || role ? "border border-border/70 bg-surface py-1 pl-1 pr-2 hover:bg-surface-muted active:bg-surface-muted" : "w-11 justify-center hover:bg-surface-muted active:bg-surface-muted"
          )}
        >
          <span className="flex shrink-0">
            {chrome.profile || !company ? <UserAvatar user={user} size="sm" /> : <CompanyMark company={company} size="sm" />}
          </span>
          {(company || role) && (
            <>
              <span className="flex min-w-0 flex-col items-start gap-0.5">
                {company && <span className="max-w-full truncate text-label font-semibold leading-tight text-text-primary">{company.name}</span>}
                {role && (
                  <span className="inline-flex h-4 max-w-full items-center rounded-full bg-primary/10 px-1.5 text-micro font-bold leading-none text-primary">
                    <span className="truncate">{role.label}</span>
                  </span>
                )}
              </span>
              {/* Con la lupa y la campana al lado, o en un teléfono angosto, ese ancho es para leer la sucursal y el rol. */}
              <ChevronDown className="size-3.5 shrink-0 text-text-muted max-[350px]:hidden group-has-[[data-testid=screen-menu]]/compact-header:hidden" strokeWidth={2.5} />
            </>
          )}
        </button>
      </SheetTrigger>
      <SheetContent side="bottom" className="max-h-[85dvh] gap-0">
        <SheetHeader className="flex-row items-center gap-1 pr-14">
          {page !== "home" && (
            <Button variant="ghost" size="icon" className="-ml-2 size-11 shrink-0" aria-label={t("common.back")} onClick={() => setPage("home")}>
              <ChevronLeft />
            </Button>
          )}
          <SheetTitle>{titles[page]}</SheetTitle>
          <SheetDescription className="sr-only">{t("shell.account.hint")}</SheetDescription>
        </SheetHeader>

          <div className="flex min-h-0 flex-col gap-4 overflow-y-auto px-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
            {page === "home" && (
              <>
                {chrome.profile && (
                  <div className="flex items-center gap-3 px-4">
                    <UserAvatar user={user} size="md" />
                    <div className="min-w-0">
                      <p className="text-base font-semibold leading-snug text-text-primary">{user.name}</p>
                      <p className="break-all text-sm leading-snug text-text-secondary">{user.email}</p>
                    </div>
                  </div>
                )}
                {company && (
                  <SheetActionGroup>
                    <SheetActionRow icon={<ThemaIcon name="building" />} label={company.name} description={workspaceLabels.entity} opens={companies.length > 1} disabled={companies.length <= 1} onSelect={() => setPage("company")} />
                  </SheetActionGroup>
                )}
                {role && (
                  <SheetActionGroup>
                    <SheetActionRow icon={<ThemaIcon name="users" />} label={role.label} description={t("shell.role")} opens={roles.length > 1} disabled={roles.length <= 1} onSelect={() => setPage("role")} />
                  </SheetActionGroup>
                )}
                {onLogout && chrome.profile && (
                  <SheetActionGroup>
                    <SheetActionRow icon={<LogOut />} label={t("shell.logout")} tone="danger" onSelect={after(onLogout)} />
                  </SheetActionGroup>
                )}
              </>
            )}

            {page === "company" && company && (
              <SheetActionGroup>
                {companies.map((item) => (
                  <SheetActionRow key={item.id} label={item.name} description={companyMeta(item) || undefined} selected={item.id === company.id} onSelect={after(item.id === company.id ? undefined : () => onSelectCompany?.(item.id))} />
                ))}
              </SheetActionGroup>
            )}

            {page === "role" && role && (
              <SheetActionGroup>
                {roles.map((item) => {
                  const Icon = item.icon;
                  return (
                    <SheetActionRow key={item.id} icon={Icon && <Icon />} label={item.label} description={item.description} selected={item.id === role.id} onSelect={after(item.id === role.id ? undefined : () => onSelectRole?.(item.id))} />
                  );
                })}
              </SheetActionGroup>
            )}
          </div>
      </SheetContent>
    </Sheet>
  );
}
