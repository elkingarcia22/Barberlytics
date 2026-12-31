/**
 * Shared surface for the shell's floating menus — company, notifications and
 * avatar. Popover's base hairline ring is swapped for the same border plus
 * elevation the shell's own panels use, so a menu reads as a sheet lifted off
 * the layout instead of a tinted overlay that melts into the surface behind
 * it. `shadow-drawer` is the configured utility — `shadow-[var(--shadow-drawer)]`
 * gets read as a shadow *colour* by Tailwind and silently renders nothing.
 */
export const SHELL_MENU_PANEL =
  "rounded-2xl border border-border/60 p-2 shadow-drawer ring-0";

/** Un botón de icono de la cabecera en pantalla chica: se ve de 36 y se toca de 44. */
export const COMPACT_ICON_BUTTON =
  "tap-target relative flex size-9 shrink-0 items-center justify-center rounded-full text-text-primary transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:bg-surface-muted";
