import * as React from "react";
import { Bell } from "@/icons/glyphs/Bell";
import { ChevronLeft } from "@/icons/glyphs/ChevronLeft";
import { HelpCircle } from "@/icons/glyphs/HelpCircle";
import { LogOut } from "@/icons/glyphs/LogOut";
import { Search } from "@/icons/glyphs/Search";
import { SheetActionGroup, SheetActionRow, type SheetActionRowProps } from "@/components/action-rail";
import { openGlobalSearch } from "@/components/search";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useT } from "@/i18n";
import { ThemaIcon } from "@/icons";
import { UserAvatar } from "./AccountMenu";
import { CompanyMark } from "./CompanyMenu";
import { NotificationList, useUnreadNotifications } from "./NotificationList";
import { ProcessList } from "./ProcessCenter";
import { processState, useShellProcesses } from "./processStore";
import { useShellConfig } from "./shellConfig";
import { companyMeta } from "./workspaceUsage";

type AccountPage = "home" | "company" | "role" | "notifications" | "processes" | "help";

const AccountSheetContext = React.createContext<() => void>(() => undefined);

/** Una fila propia de la app en la hoja de la cuenta (fichar, comentarios): al tocarla, la hoja se cierra y lo hace. */
export function AccountSheetRow({ onSelect, ...row }: SheetActionRowProps) {
  const close = React.useContext(AccountSheetContext);
  return (
    <SheetActionRow
      {...row}
      onSelect={() => {
        close();
        // La hoja suelta el foco al cerrarse; lo que se abra lo toma después.
        window.setTimeout(() => onSelect?.(), 0);
      }}
    />
  );
}

/**
 * ACCOUNT SHEET
 *
 * El avatar de la cabecera en pantalla chica y la hoja que abre: quién eres, en qué sucursal estás, tus avisos y todo
 * lo del marco que en ancho va suelto en la cabecera (buscar, comentarios, procesos, ayuda). Es una sola hoja con
 * páginas: el segundo paso reemplaza al primero y trae «Atrás».
 */
export function AccountSheet() {
  const t = useT();
  const [open, setOpen] = React.useState(false);
  const [page, setPage] = React.useState<AccountPage>("home");
  const { user, chrome, companies, activeCompanyId, onSelectCompany, workspaceLabels, roles, activeRoleId, onSelectRole, search, helpActions, onOpenHelp, onOpenProcessHistory, accountRows, onLogout } = useShellConfig();
  const unread = useUnreadNotifications();
  const running = useShellProcesses().filter((process) => processState(process) === "running").length;

  const close = React.useCallback(() => setOpen(false), []);
  const after = (run?: () => void) => () => {
    close();
    window.setTimeout(() => run?.(), 0);
  };
  const company = companies.find((item) => item.id === activeCompanyId) ?? companies[0];
  const role = roles.find((item) => item.id === activeRoleId) ?? roles[0];
  const titles: Record<AccountPage, string> = {
    home: t("shell.account"),
    company: workspaceLabels.list,
    role: t("shell.viewAs"),
    notifications: t("shell.notifications"),
    processes: t("shell.processes"),
    help: t("shell.help"),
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
          aria-label={[t("shell.account"), chrome.profile ? user.name : null, chrome.company ? company?.name : null].filter(Boolean).join(", ")}
          aria-description={unread > 0 ? t("shell.notificationsUnread", { count: unread }) : undefined}
          className="relative flex size-11 items-center justify-center rounded-full transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:bg-surface-muted"
        >
          {chrome.profile || !company ? <UserAvatar user={user} size="sm" /> : <CompanyMark company={company} size="sm" />}
          {chrome.notifications && unread > 0 && <span className="absolute right-1 top-1 size-3 rounded-full border-2 border-background bg-primary" />}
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

        <AccountSheetContext.Provider value={close}>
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
                {((chrome.company && company) || (chrome.role && roles.length > 1)) && (
                  <SheetActionGroup>
                    {chrome.company && company && (
                      <SheetActionRow
                        icon={<ThemaIcon name="building" />}
                        label={company.name}
                        description={workspaceLabels.entity}
                        opens={companies.length > 1}
                        disabled={companies.length < 2}
                        onSelect={() => setPage("company")}
                      />
                    )}
                    {chrome.role && roles.length > 1 && role && (
                      <SheetActionRow icon={<ThemaIcon name="users" />} label={role.label} description={t("shell.viewAs")} opens onSelect={() => setPage("role")} />
                    )}
                  </SheetActionGroup>
                )}
                <SheetActionGroup>
                  {chrome.notifications && (
                    <SheetActionRow icon={<Bell />} label={t("shell.notifications")} value={unread > 0 ? t("shell.notificationsNew", { count: unread }) : undefined} opens onSelect={() => setPage("notifications")} />
                  )}
                  {accountRows}
                  {chrome.search && search && <SheetActionRow icon={<Search />} label={t("shell.search")} onSelect={after(openGlobalSearch)} />}
                  {chrome.processes && (
                    <SheetActionRow icon={<ThemaIcon name="queue" />} label={t("shell.processes")} value={running > 0 ? t("shell.processes.running", { count: running }) : undefined} opens onSelect={() => setPage("processes")} />
                  )}
                  {chrome.help && (
                    <SheetActionRow icon={<HelpCircle />} label={t("shell.help")} opens={Boolean(helpActions?.length)} onSelect={helpActions?.length ? () => setPage("help") : after(onOpenHelp)} />
                  )}
                </SheetActionGroup>
                {onLogout && chrome.profile && (
                  <SheetActionGroup>
                    <SheetActionRow icon={<LogOut />} label={t("shell.logout")} tone="danger" onSelect={after(onLogout)} />
                  </SheetActionGroup>
                )}
              </>
            )}

            {page === "company" && (
              <SheetActionGroup>
                {companies.map((item) => (
                  <SheetActionRow key={item.id} label={item.name} description={companyMeta(item) || undefined} selected={item.id === company?.id} onSelect={after(() => onSelectCompany?.(item.id))} />
                ))}
              </SheetActionGroup>
            )}

            {page === "role" && (
              <SheetActionGroup>
                {roles.map((item) => {
                  const Icon = item.icon;
                  return (
                    <SheetActionRow key={item.id} icon={Icon && <Icon />} label={item.label} description={item.description} selected={item.id === role?.id} onSelect={after(item.id === role?.id ? undefined : () => onSelectRole?.(item.id))} />
                  );
                })}
              </SheetActionGroup>
            )}

            {page === "notifications" && (
              <div>
                <NotificationList open onDone={close} className="p-0" />
              </div>
            )}

            {page === "processes" && (
              <div className="overflow-hidden rounded-2xl border border-border/60">
                <ProcessList onOpenHistory={onOpenProcessHistory} onDone={close} />
              </div>
            )}

            {page === "help" && (
              <SheetActionGroup>
                {(helpActions ?? []).map((item) => {
                  const Icon = item.icon;
                  return <SheetActionRow key={item.id} icon={<Icon />} label={item.label} description={item.description} onSelect={after(item.onSelect)} />;
                })}
              </SheetActionGroup>
            )}
          </div>
        </AccountSheetContext.Provider>
      </SheetContent>
    </Sheet>
  );
}
