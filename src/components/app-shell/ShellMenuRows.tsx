import * as React from "react";
import { ChevronRight } from "@/icons/glyphs/ChevronRight";
import { HelpCircle } from "@/icons/glyphs/HelpCircle";
import { SheetActionGroup, SheetActionRow } from "@/components/action-rail";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useT } from "@/i18n";
import { ThemaIcon } from "@/icons";
import { ProcessList } from "./ProcessCenter";
import { processState, useShellProcesses } from "./processStore";
import { useShellConfig } from "./shellConfig";

/** Cierra el menú en pantalla chica antes de hacer lo de la fila. */
const CloseMenuContext = React.createContext<() => void>(() => undefined);

export interface ShellMenuRowProps {
  icon: React.ReactNode;
  label: string;
  description?: string;
  /** Cómo está ahora: «3 sin leer», «1 en curso». */
  value?: string;
  /** Abre algo encima en vez de hacerlo ya. */
  opens?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
}

const ROW = "flex min-h-11 w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm font-medium text-text-muted transition-colors hover:bg-background hover:text-text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 [&>svg:first-child]:size-4 [&>svg:first-child]:shrink-0";

/** Una fila propia de la app en el pie del menú (fichar, comentarios): al tocarla, el menú se cierra y lo hace. */
export function ShellMenuRow({ icon, label, description, value, opens = false, disabled, onSelect }: ShellMenuRowProps) {
  const close = React.useContext(CloseMenuContext);
  const run = () => {
    if (opens) return onSelect?.();
    close();
    // El menú suelta el foco al cerrarse; lo que se abra lo toma después.
    window.setTimeout(() => onSelect?.(), 0);
  };
  return (
    <button type="button" disabled={disabled} onClick={run} className={ROW}>
      {icon}
      <span className="min-w-0 flex-1">
        <span className="block leading-snug">{label}</span>
        {description && <span className="block text-caption font-normal leading-snug text-text-muted">{description}</span>}
      </span>
      {value && <span className="shrink-0 text-caption text-text-muted">{value}</span>}
      {opens && <ChevronRight className="size-3.5 shrink-0 text-text-muted" strokeWidth={2.5} />}
    </button>
  );
}

/**
 * SHELL MENU ROWS
 *
 * Lo que en ancho va suelto en la cabecera y en pantalla chica no cabe: la ayuda, los
 * procesos y lo propio de la app (fichar, comentarios). Va en el pie del menú, encima de «Enviar comentarios», que cierra. Procesos y ayuda se abren en una hoja.
 */
export function ShellMenuRows({ onCloseMenu = () => undefined }: { onCloseMenu?: () => void }) {
  const t = useT();
  const { chrome, menuRows, helpActions, onOpenHelp, onOpenProcessHistory } = useShellConfig();
  const [sheet, setSheet] = React.useState<"processes" | "help" | null>(null);
  // La hoja sale con lo que tenía: sin esto se vacía mientras se cierra.
  const [shown, setShown] = React.useState<"processes" | "help">("processes");
  const running = useShellProcesses().filter((process) => processState(process) === "running").length;
  const open = (next: "processes" | "help") => {
    setShown(next);
    setSheet(next);
  };
  const done = () => {
    setSheet(null);
    onCloseMenu();
  };

  return (
    <CloseMenuContext.Provider value={onCloseMenu}>
      {chrome.help && <ShellMenuRow icon={<HelpCircle />} label={t("shell.help")} opens={Boolean(helpActions?.length)} onSelect={helpActions?.length ? () => open("help") : onOpenHelp} />}
      {chrome.processes && (
        <ShellMenuRow icon={<ThemaIcon name="queue" />} label={t("shell.processes")} value={running > 0 ? t("shell.processes.running", { count: running }) : undefined} opens onSelect={() => open("processes")} />
      )}
      {menuRows}
      <Sheet open={sheet !== null} onOpenChange={(next) => !next && setSheet(null)}>
        <SheetContent side="bottom" className="max-h-[85dvh] gap-0">
          <SheetHeader className="pr-14">
            <SheetTitle>{t(shown === "help" ? "shell.help" : "shell.processes")}</SheetTitle>
            <SheetDescription className="sr-only">{t("shell.menu")}</SheetDescription>
          </SheetHeader>
          <div className="min-h-0 overflow-y-auto px-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
            {shown === "help" ? (
              <SheetActionGroup>
                {(helpActions ?? []).map(({ id, icon: Icon, label, description, onSelect }) => (
                  <SheetActionRow
                    key={id}
                    icon={<Icon />}
                    label={label}
                    description={description}
                    onSelect={() => {
                      done();
                      window.setTimeout(() => onSelect(), 0);
                    }}
                  />
                ))}
              </SheetActionGroup>
            ) : (
              <div className="overflow-hidden rounded-2xl border border-border/60">
                <ProcessList onOpenHistory={onOpenProcessHistory} onDone={done} />
              </div>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </CloseMenuContext.Provider>
  );
}
