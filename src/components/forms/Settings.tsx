import * as React from "react";
import type { GlyphIcon } from "@/icons/glyphs/glyph";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

/** `plain`: en una página o un cajón ancho, separado por una línea. `card`: en un panel angosto, filas dentro de una caja. */
export type SettingsBlockVariant = "plain" | "card";
/** `columns`: nombre a la izquierda en columna fija y control a la derecha. `inline`: en una línea. `stacked`: el control debajo. */
export type SettingsRowLayout = "columns" | "inline" | "stacked";

const SettingsLayoutContext = React.createContext<SettingsRowLayout>("columns");

export interface SettingsBlockProps {
  title: string;
  /** Una línea bajo el título: qué cambian estos ajustes. */
  hint?: string;
  /** Un botón o un interruptor a la derecha del título. */
  action?: React.ReactNode;
  /** Una nota al pie del bloque. */
  footer?: string;
  variant?: SettingsBlockVariant;
  children?: React.ReactNode;
}

/** Un bloque de ajustes: su título y sus filas. Las filas de dentro toman su distribución del bloque. */
export function SettingsBlock({ title, hint, action, footer, variant = "plain", children }: SettingsBlockProps) {
  if (variant === "card") {
    return (
      <section className="space-y-1.5" aria-label={title}>
        <div className="flex items-center justify-between gap-3 px-1">
          <h3 className="text-xs font-semibold text-text-secondary">{title}</h3>
          {action}
        </div>
        {hint && <p className="px-1 text-xs leading-snug text-text-muted lg:line-clamp-1">{hint}</p>}
        <div className="divide-y divide-border/70 overflow-hidden rounded-xl border border-border/70 bg-surface">
          <SettingsLayoutContext.Provider value="inline">{children}</SettingsLayoutContext.Provider>
        </div>
        {footer && <p className="px-1 text-xs leading-snug text-text-muted">{footer}</p>}
      </section>
    );
  }
  return (
    <div className="flex min-w-0 flex-col gap-1 border-t border-border/60 pt-5">
      <div className="flex items-start justify-between gap-4 pb-1">
        <div className="min-w-0">
          <h4 className="text-sm font-semibold text-text-primary">{title}</h4>
          {hint && <p className="text-xs text-text-muted lg:line-clamp-1">{hint}</p>}
        </div>
        {action}
      </div>
      <SettingsLayoutContext.Provider value="columns">{children}</SettingsLayoutContext.Provider>
      {footer && <p className="text-xs leading-snug text-text-muted">{footer}</p>}
    </div>
  );
}

export interface SettingsRowProps {
  label: string;
  /** Qué cambia, bajo el nombre. En `inline` no se pinta: no cabe. */
  hint?: React.ReactNode;
  icon?: GlyphIcon;
  /** El control que nombra la etiqueta; al tocarla se enfoca. */
  htmlFor?: string;
  /** Identificador del nombre, para un `aria-labelledby`. */
  labelId?: string;
  /** Por defecto, la del bloque: `columns` en `plain`, `inline` en `card`. */
  layout?: SettingsRowLayout;
  testId?: string;
  children: React.ReactNode;
}

/** Un ajuste: su nombre (y su ayuda) a un lado y el control al otro, así todos los controles arrancan en la misma vertical. */
export function SettingsRow({ label, hint, icon: Icon, htmlFor, labelId, layout, testId, children }: SettingsRowProps) {
  const inherited = React.useContext(SettingsLayoutContext);
  const mode = layout ?? inherited;

  if (mode === "columns") {
    // Al apilarse en el teléfono baja el control, menos el interruptor: ese se queda a la derecha de su nombre.
    const name = "text-sm font-medium text-text-primary";
    return (
      <div className="grid min-w-0 gap-x-8 gap-y-2 py-3 max-md:has-[>:last-child>[role=switch]]:grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] md:items-start" data-testid={testId}>
        <div className="flex min-w-0 gap-2.5 md:pt-1.5">
          {Icon && <Icon className="mt-0.5 size-4 shrink-0 text-text-muted" aria-hidden="true" />}
          <div className="min-w-0">
            {htmlFor ? (
              <label id={labelId} htmlFor={htmlFor} className={cn(name, "cursor-pointer")}>
                {label}
              </label>
            ) : (
              <p id={labelId} className={name}>
                {label}
              </p>
            )}
            {hint && <p className="text-xs text-text-muted lg:line-clamp-1">{hint}</p>}
          </div>
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    );
  }

  const head = (
    <span className="flex min-w-0 flex-1 items-center gap-2.5">
      {Icon && <Icon className="size-4 shrink-0 text-text-muted" aria-hidden="true" />}
      {htmlFor ? (
        <label id={labelId} htmlFor={htmlFor} className="min-w-0 flex-1 cursor-pointer truncate text-sm text-text-primary">
          {label}
        </label>
      ) : (
        <span id={labelId} className="min-w-0 flex-1 truncate text-sm text-text-primary">
          {label}
        </span>
      )}
    </span>
  );
  if (mode === "stacked") {
    return (
      <div className="space-y-2 px-3 py-2.5" data-testid={testId}>
        {head}
        {hint && <p className="text-xs text-text-muted lg:line-clamp-1">{hint}</p>}
        {children}
      </div>
    );
  }
  return (
    <div className="flex min-h-10 items-center gap-3 px-3 py-1.5 pointer-coarse:min-h-11" data-testid={testId}>
      {head}
      {children}
    </div>
  );
}

export interface SettingsSwitchProps extends Pick<SettingsRowProps, "label" | "hint" | "icon" | "layout"> {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  /** Identificador del interruptor. */
  testId?: string;
}

/** Un ajuste de sí o no: tocar su nombre también lo cambia. */
export function SettingsSwitch({ checked, onCheckedChange, disabled, testId, ...row }: SettingsSwitchProps) {
  const id = React.useId();
  const inherited = React.useContext(SettingsLayoutContext);
  const isColumns = (row.layout ?? inherited) === "columns";
  return (
    <SettingsRow {...row} htmlFor={id}>
      <Switch id={id} className={isColumns ? "md:mt-1" : undefined} checked={checked} onCheckedChange={onCheckedChange} disabled={disabled} data-testid={testId} />
    </SettingsRow>
  );
}
