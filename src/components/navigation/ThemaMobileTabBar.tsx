import * as React from "react";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n";
import { ThemaIcon } from "@/icons";
import type { NavigationComponentProps, NavigationItem } from "./navigationTypes";

export const ThemaMobileTabBar: React.FC<NavigationComponentProps<NavigationItem>> = ({
  items,
  activeItemId,
  onItemSelect,
  className,
}) => {
  // Limited to max 5 items as per best practices
  const visibleItems = items.slice(0, 5);
  const t = useT();

  return (
    <nav
      className={cn(
        "flex items-center justify-around w-full h-[calc(4rem+env(safe-area-inset-bottom))] bg-surface border-t border-border px-2 pb-[env(safe-area-inset-bottom)]",
        className
      )}
      data-slot="mobile-tab-bar"
      aria-label={t("shell.mobileNav")}
      /* El activo se marca con color de icono y etiqueta, no con un relleno:
         cada botón ocupa todo el alto de la barra. Ver themes/premium.css. */
      data-nav-plain
    >
      {visibleItems.map((item) => {
        const isActive = activeItemId === item.id;
        const isDisabled = item.disabled;

        return (
          <button
            key={item.id}
            type="button"
            disabled={isDisabled}
            onClick={() => !isDisabled && onItemSelect?.(item.id)}
            className={cn(
              "relative flex flex-col items-center justify-center flex-1 h-full gap-1 transition duration-moderate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg",
              isActive ? "text-primary" : "text-text-muted hover:text-text-primary",
              isDisabled && "opacity-40 cursor-not-allowed"
            )}
            aria-label={item.badge && !item.badge.dot && item.badge.count ? `${item.label}, ${item.badge.count}` : item.label}
            aria-current={isActive ? "page" : undefined}
          >
            <div className="relative">
              {item.icon && (
                <ThemaIcon
                  name={item.icon}
                  size="md"
                  tone={isActive ? "primary" : "default"}
                  className={cn(isActive ? "opacity-100" : "opacity-60")}
                />
              )}
              {item.badge && (
                <span aria-hidden className={cn(
                  "absolute -top-1 -right-1 flex items-center justify-center min-w-[14px] h-[14px] px-1 text-micro font-bold rounded-full bg-destructive text-text-inverse border-2 border-surface",
                  item.badge.dot && "w-2 h-2 p-0 -top-0.5 -right-0.5"
                )}>
                  {!item.badge.dot && item.badge.count}
                </span>
              )}
            </div>
            <span className="text-caption font-medium leading-none">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
