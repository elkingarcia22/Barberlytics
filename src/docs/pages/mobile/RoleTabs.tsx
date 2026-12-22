import * as React from "react";
import { ThemaMobileTabBar, type NavigationItem } from "@/components/navigation";
import { SegmentedControl } from "@/components/selection";
import { buildAccess } from "@/features/access/access";
import { mobileTabsFor, moreEntriesFor } from "@/features/access/mobileTabs";
import type { TeamRole } from "@/features/team/types";
import { resolveLocalized, useLocale } from "@/i18n";
import { ThemaIcon, type IconName } from "@/icons";
import { GlowCard } from "../dos/DosBits";
import { ROLE_OPTIONS } from "./mobileData";

/** Las pestañas de cada rol, calculadas con la misma función que usan la app y la web chica. */
export function RoleTabs() {
  const { locale } = useLocale();
  const [role, setRole] = React.useState<TeamRole>("owner");
  const access = React.useMemo(() => buildAccess({ role }), [role]);
  const tabs = mobileTabsFor(access);
  const more = moreEntriesFor(access, tabs);
  const [active, setActive] = React.useState<string>(tabs[0].id);
  const items: NavigationItem[] = tabs.map((tab) => ({ id: tab.id, label: resolveLocalized(tab.label, locale), icon: tab.icon as IconName }));
  const current = items.find((item) => item.id === active) ?? items[0];
  return (
    <GlowCard className="p-6">
      <SegmentedControl
        ariaLabel="Rol"
        size="sm"
        options={[...ROLE_OPTIONS]}
        value={role}
        onChange={(value) => {
          const next = ROLE_OPTIONS.find((option) => option.value === value)?.value ?? "owner";
          setRole(next);
          setActive(mobileTabsFor(buildAccess({ role: next }))[0].id);
        }}
        className="self-start"
      />
      <div className="mx-auto mt-6 max-w-md overflow-hidden rounded-3xl border border-border/60 bg-background">
        <div className="min-h-44 p-5">
          <p className="font-heading text-2xl font-bold text-text-primary">{current.label}</p>
          {current.id === "mas" ? (
            <ul className="mt-4 grid grid-cols-2 gap-2">
              {more.map((entry) => (
                <li key={entry.href} className="flex items-center gap-2 rounded-xl border border-border/60 bg-card px-3 py-2.5 text-sm text-text-primary">
                  <ThemaIcon name={entry.icon as IconName} className="size-4 text-text-muted" />
                  {resolveLocalized(entry.label, locale)}
                </li>
              ))}
              {more.length === 0 && <li className="col-span-2 text-sm text-text-muted">Aquí van la cuenta y la ayuda: lo demás ya tiene pestaña.</li>}
            </ul>
          ) : (
            <p className="mt-1.5 text-sm text-text-secondary">{current.id === items[0].id ? "Es donde aterriza al abrir la app." : "Un toque y está aquí."}</p>
          )}
        </div>
        <ThemaMobileTabBar items={items} activeItemId={current.id} onItemSelect={setActive} />
      </div>
    </GlowCard>
  );
}
