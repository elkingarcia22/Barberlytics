import * as React from "react"
import { Bell } from "@/icons/glyphs/Bell";
import { Search } from "@/icons/glyphs/Search";
import { useT } from "@/i18n"
import { cn } from "@/lib/utils"
import { Breadcrumbs } from "@/components/navigation"

interface HeaderProps extends React.HTMLAttributes<HTMLElement> {
  title: string
  description?: string
  breadcrumbs?: string[]
}

const Header = React.forwardRef<HTMLElement, HeaderProps>(
  ({ className, title, description, breadcrumbs = [], ...props }, ref) => {
    const t = useT()
    return (
      <header
        ref={ref}
        className={cn(
          "flex min-h-20 w-full shrink-0 items-center justify-between gap-4 border-b border-border/60 bg-surface px-page py-3 lg:px-8",
          className
        )}
        {...props}
      >
        <div className="flex min-w-0 flex-col">
          {/* Breadcrumb Area */}
          {breadcrumbs.length > 0 && (
            <Breadcrumbs items={breadcrumbs} className="mb-1" />
          )}
          
          {/* Title Area */}
          <div className="flex flex-col">
            <h1 className="text-2xl font-extrabold text-foreground leading-tight tracking-tight">
              {title}
            </h1>
            {description && (
              <p className="text-xs text-text-muted lg:line-clamp-1">
                {description}
              </p>
            )}
          </div>
        </div>

        {/* Right Actions Slot Mockup */}
        <div className="flex shrink-0 items-center gap-4">
          {/* En el teléfono la búsqueda no cabe junto al título: vive en la lupa de la cabecera de la app. */}
          <div className="group relative max-lg:hidden">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted transition-colors group-focus-within:text-primary" />
            <div className="h-10 w-64 rounded-xl border border-input bg-surface-muted pl-10 pr-4 text-sm text-text-muted flex items-center transition focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/30">
              {t("shell.searchBar")}
            </div>
          </div>
          <button type="button" aria-label={t("shell.notifications")} className="relative h-10 w-10 pointer-coarse:size-11 flex items-center justify-center rounded-lg hover:bg-surface-muted transition duration-moderate">
            <Bell size={20} className="text-text-secondary" />
            <span className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-status-negative border-2 border-card" />
          </button>
        </div>
      </header>
    )
  }
)
Header.displayName = "Header"

export { Header }
