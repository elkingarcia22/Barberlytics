import * as React from "react";
import { useAppT } from "@/app/i18n";
import { Grain, Halo } from "@/components/atmosphere";
import { BarberlyticsLogo } from "@/components/ui/BarberlyticsLogo";
import { LanguageSelector } from "@/i18n";
import { ThemeModeToggle } from "@/themes";
import { cn } from "@/lib/utils";

export interface PlanFrameProps {
  /** Una compra se lee en una columna angosta; los planes, en una ancha. */
  narrow?: boolean;
  children: React.ReactNode;
}

/** El marco de las páginas del plan que se abren sin entrar: la marca de Barberlytics, el idioma y el modo. */
export function PlanFrame({ narrow = false, children }: PlanFrameProps) {
  const t = useAppT();
  return (
    <div className="relative isolate flex min-h-dvh flex-col overflow-clip bg-background">
      <div aria-hidden className="absolute inset-0 -z-10">
        <Halo x="50%" y="8%" size="60rem 30rem" strength={0.16} />
        <Grain />
      </div>
      <header className="flex items-center justify-between gap-3 px-6 py-4 sm:px-10">
        <BarberlyticsLogo height={32} className="text-text-primary" />
        <div className="flex items-center gap-1.5" role="group" aria-label={t("auth.themeTools")}>
          <LanguageSelector compact />
          <ThemeModeToggle />
        </div>
      </header>
      <main className="flex flex-1 justify-center px-4 pb-16 pt-4 sm:px-10">
        <div className={cn("w-full", narrow ? "max-w-md" : "max-w-normal")}>{children}</div>
      </main>
    </div>
  );
}
