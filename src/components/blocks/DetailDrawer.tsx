import * as React from "react"
import { ArrowRight } from "@/icons/glyphs/ArrowRight"
import { EllipsisVertical } from "@/icons/glyphs/EllipsisVertical"
import { EmptyState } from "@/components/feedback/EmptyState"
import { ThemaTabs } from "@/components/navigation/ThemaTabs"
import { DrawerShell } from "@/components/overlays/DrawerShell"
import { PanelCard, PanelCardHead, PanelSubpage, type PanelCardTone } from "@/components/panel"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

export interface DetailTab {
  id: string
  label: string
  /** Cuántas filas trae; una pestaña en cero no sale. */
  count: number
  showCount?: boolean
  body: React.ReactNode
}

export interface DetailTabsProps {
  tabs: readonly DetailTab[]
  tab: string | null
  onTab: (tab: string) => void
  /** Lo que se dice cuando ninguna pestaña trae nada. */
  empty?: string
}

/** Cada lista del detalle en su pestaña, con cuántas trae, en vez de una debajo de otra. Con una sola no hay pestañas. */
export function DetailTabs({ tabs, tab, onTab, empty }: DetailTabsProps) {
  const shown = tabs.filter((item) => item.count > 0)
  const current = shown.find((item) => item.id === tab) ?? shown[0]
  if (!current) return empty ? <EmptyState variant="inline" title={empty} /> : null
  return (
    <div className="flex flex-col gap-stack">
      <ThemaTabs
        className="mb-0"
        scrollable
        hideEmpty
        activeTabId={current.id}
        onTabChange={onTab}
        tabs={shown.map((item) => ({ id: item.id, label: item.label, count: item.showCount === false ? undefined : item.count }))}
      />
      <div key={current.id} data-testid={`detail-tab-${current.id}`}>
        {current.body}
      </div>
    </div>
  )
}

export interface DetailStat {
  label: string
  value: React.ReactNode
  hint?: string
  /** Lo que está mal y hay que atender, en rojo. */
  tone?: "negative"
}

export interface DetailHeroProps {
  /** Qué es la cifra: «Se están alejando». */
  eyebrow: string
  /** La cifra, en grande: la misma que se tocó. */
  value: React.ReactNode
  lead?: React.ReactNode
  /** Hacia dónde va, a la derecha. */
  trend?: React.ReactNode
  /** Dos a cuatro cifras que la explican. */
  stats?: readonly DetailStat[]
  tone?: PanelCardTone
  /** Debajo de las cifras: una barra de reparto. */
  children?: React.ReactNode
}

const STAT_COLUMNS: Readonly<Record<number, string>> = { 1: "grid-cols-1", 2: "grid-cols-2", 3: "grid-cols-3" }

/** La cabeza del detalle: la cifra que se tocó, hacia dónde va y lo que la explica. */
export function DetailHero({ eyebrow, value, lead, trend, stats = [], tone, children }: DetailHeroProps) {
  return (
    <PanelCard tone={tone} testId="detail-hero">
      <PanelCardHead eyebrow={eyebrow} title={value} lead={lead} aside={trend} />
      {stats.length > 0 && (
        <dl className={cn("grid gap-x-4 gap-y-3", STAT_COLUMNS[stats.length] ?? "grid-cols-2 sm:grid-cols-4")}>
          {stats.map((stat) => (
            <div key={stat.label} className="flex min-w-0 flex-col">
              <dt className="truncate text-xs text-text-muted">{stat.label}</dt>
              <dd className={cn("text-sm font-semibold tabular-nums", stat.tone === "negative" ? "text-status-negative" : "text-text-primary")}>{stat.value}</dd>
              {stat.hint && <dd className="text-xs text-text-muted">{stat.hint}</dd>}
            </div>
          ))}
        </dl>
      )}
      {children}
    </PanelCard>
  )
}

export interface DetailDestination {
  /** A dónde lleva: «Ver en Seguimiento». */
  label: string
  onSelect: () => void
  /** El icono en el menú «⋮»; el botón principal siempre lleva la flecha. */
  icon?: React.ReactNode
  testId?: string
}

export interface DetailSubpage {
  title: string
  onBack: () => void
  aside?: React.ReactNode
  content: React.ReactNode
}

export interface DetailDrawerProps {
  open: boolean
  onClose: () => void
  title?: string
  /** De dónde sale: el periodo, la sede, la campaña. */
  description?: string
  leading?: React.ReactNode
  hero?: DetailHeroProps
  tabs?: readonly DetailTab[]
  /** La pestaña abierta. Sin esto la guarda el cajón. */
  tab?: string | null
  onTabChange?: (tab: string) => void
  empty?: string
  /** El único botón del pie: la pantalla donde vive lo que se está viendo. */
  destination?: DetailDestination
  /** Otros sitios donde vive lo mismo: van en el menú «⋮», nunca como otro botón. */
  moreDestinations?: readonly DetailDestination[]
  /** El nombre accesible del menú «⋮». */
  moreLabel?: string
  /**
   * El pie de un caso que se resuelve aquí mismo (atender una queja): su siguiente paso. Sustituye a
   * `destination` y sí sale dentro de una subpágina.
   */
  actions?: React.ReactNode
  /** Lo que se abrió desde una fila. Ocupa el mismo cajón y vuelve al detalle. */
  subpage?: DetailSubpage | null
  loading?: boolean
  /** Contenido propio debajo de la cabeza, cuando no son listas. */
  children?: React.ReactNode
  testId?: string
}

/**
 * DETAIL DRAWER
 *
 * Del dato al detalle: tocar una cifra o una gráfica abre este cajón con lo que hay detrás. Arriba la
 * misma cifra y lo que la explica; después las personas o los casos, en pestañas con su conteo; al pie,
 * un solo botón a la pantalla donde eso se trabaja. Lo que se abre desde una fila es una página del
 * mismo cajón, nunca otro encima.
 */
export function DetailDrawer({ open, onClose, title, description, leading, hero, tabs, tab, onTabChange, empty, destination, moreDestinations = [], moreLabel = "Más acciones", actions, subpage, loading, children, testId }: DetailDrawerProps) {
  const [ownTab, setOwnTab] = React.useState<string | null>(null)
  return (
    <DrawerShell
      open={open}
      onOpenChange={(next) => !next && onClose()}
      title={title}
      description={description}
      leading={leading}
      loading={loading}
      size="lg"
      actions={
        actions ? (
          actions
        ) : destination && !subpage ? (
          <>
            {moreDestinations.length > 0 && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon" aria-label={moreLabel} data-testid="detail-more">
                    <EllipsisVertical />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {moreDestinations.map((item) => (
                    <DropdownMenuItem key={item.label} onSelect={item.onSelect} data-testid={item.testId}>
                      {item.icon} {item.label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
            <Button variant="outline" onClick={destination.onSelect} data-testid={destination.testId}>
              {destination.label} <ArrowRight />
            </Button>
          </>
        ) : undefined
      }
    >
      {subpage ? (
        <PanelSubpage key={subpage.title} title={subpage.title} onBack={subpage.onBack} aside={subpage.aside}>
          {subpage.content}
        </PanelSubpage>
      ) : (
        <div className="flex flex-col gap-stack" data-testid={testId}>
          {hero && <DetailHero {...hero} />}
          {children}
          {tabs && (
            <DetailTabs
              tabs={tabs}
              tab={tab === undefined ? ownTab : tab}
              onTab={(next) => {
                setOwnTab(next)
                onTabChange?.(next)
              }}
              empty={empty}
            />
          )}
        </div>
      )}
    </DrawerShell>
  )
}
