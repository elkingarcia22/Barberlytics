import * as React from "react";
import { cn } from "@/lib/utils";
import { buildThemeTokens, type ResolvedMode, type ThemePreset } from "@/themes";

/**
 * Un recuadro pintado con los tokens de un tema y un modo concretos: el logo y el favicon se ven
 * ahí como se verían en la app con ese tema, sin cambiar el de la página.
 */
export function BrandModePanel({
  preset,
  mode,
  children,
  className,
  label = true,
}: {
  preset: ThemePreset;
  mode: ResolvedMode;
  children: React.ReactNode;
  className?: string;
  label?: boolean;
}) {
  const tokens = React.useMemo(() => buildThemeTokens(preset, mode), [preset, mode]);
  return (
    <div
      className={cn("docs-preview relative flex min-h-36 items-center justify-center rounded-2xl border p-6", className)}
      style={{ ...(tokens as unknown as React.CSSProperties), background: "var(--color-bg-app)", color: "var(--color-text-primary)", borderColor: "var(--color-border)" }}
    >
      {label && (
        <span className="absolute left-3 top-2.5 text-[10px] font-semibold uppercase tracking-[0.12em]" style={{ color: "var(--color-text-muted)" }}>
          {mode === "light" ? "Claro" : "Oscuro"}
        </span>
      )}
      {children}
    </div>
  );
}
