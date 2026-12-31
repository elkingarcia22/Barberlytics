import type * as React from "react"
import { ChevronRight } from "@/icons/glyphs/ChevronRight"
import { RotateCcw } from "@/icons/glyphs/RotateCcw"
import { Save } from "@/icons/glyphs/Save"
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem"
import { SkeletonTabbedDrawer } from "@/components/feedback/ScreenSkeletons"
import { ThemaTabs, type TabItem } from "@/components/navigation/ThemaTabs"
import { DrawerShell, type DrawerShellProps } from "@/components/overlays/DrawerShell"
import { PanelSubpage } from "@/components/panel"
import { Text } from "@/components/typography"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { IconTile, type IconTileProps } from "@/components/utility/IconTile"
import { useT } from "@/i18n"
import { cn } from "@/lib/utils"
import { useCompactViewport } from "@/lib/viewport"

export interface SettingsDrawerLabels {
  /** «Hay cambios sin guardar» */
  dirty: string
  /** «Todo guardado» */
  clean: string
  discard: string
  save: string
}

export interface SettingsDrawerProps {
  open: boolean
  /** Cerrar olvida el borrador. */
  onClose: () => void
  title: string
  description?: string
  tabs?: readonly TabItem[]
  tab?: string
  onTabChange?: (id: string) => void
  /** Lo que se abrió desde una fila: ocupa el cajón y vuelve a la lista. El borrador sigue siendo el mismo. */
  page?: { title: string; onBack: () => void; content: React.ReactNode } | null
  /** Hay algo distinto de lo guardado. Sin cambios, los dos botones del pie están apagados. */
  dirty: boolean
  /** Lo que hay se puede guardar. */
  valid?: boolean
  pending?: boolean
  onSave: () => void
  onDiscard: () => void
  labels: SettingsDrawerLabels
  loading?: boolean
  /** Por qué no se pudo traer lo guardado. */
  error?: string
  size?: DrawerShellProps["size"]
  /** `data-testid` del cuerpo; los del pie son el mismo con `-discard` y `-save`. */
  testId?: string
  children?: React.ReactNode
}

/**
 * SETTINGS DRAWER
 *
 * Configurar sin salir de la pantalla: se edita un borrador en varias pestañas y se guarda todo junto.
 * El pie dice si hay algo sin guardar. Cada regla se abre como página del mismo cajón, nunca como otro
 * encima.
 */
export function SettingsDrawer({ open, onClose, title, description, tabs = [], tab, onTabChange, page, dirty, valid = true, pending = false, onSave, onDiscard, labels, loading = false, error, size = "3xl", testId, children }: SettingsDrawerProps) {
  const t = useT()
  const compact = useCompactViewport()
  const ready = !loading && !error
  const save = (
    <Button disabled={!dirty || !valid || pending} onClick={onSave} data-testid={testId && `${testId}-save`}>
      <Save /> {labels.save}
    </Button>
  )
  return (
    <DrawerShell
      open={open}
      onOpenChange={(next) => !next && onClose()}
      size={size}
      title={compact && page ? page.title : title}
      description={compact && page ? undefined : description}
      compactAs="full"
      compactCancelLabel={t("common.cancel")}
      compactBack={page?.onBack}
      closeDisabled={pending}
      confirmDiscard={dirty}
      actions={
        ready && compact ? (
          save
        ) : ready ? (
          <div className="flex w-full flex-wrap items-center justify-between gap-3">
            <Text as="span" size="sm" tone="muted" role="status">
              {dirty ? labels.dirty : labels.clean}
            </Text>
            <div className="flex gap-2">
              <Button variant="outline" disabled={!dirty || pending} onClick={onDiscard} data-testid={testId && `${testId}-discard`}>
                <RotateCcw /> {labels.discard}
              </Button>
              {save}
            </div>
          </div>
        ) : undefined
      }
    >
      {error ? (
        <Text size="sm" tone="negative" role="alert">
          {error}
        </Text>
      ) : loading ? (
        <SkeletonTabbedDrawer testId={testId && `${testId}-loading`} />
      ) : (
        <div className="flex min-w-0 flex-col gap-6" data-testid={testId}>
          {compact && page ? (
            page.content
          ) : page ? (
            <PanelSubpage key={page.title} title={page.title} onBack={page.onBack}>
              {page.content}
            </PanelSubpage>
          ) : (
            <>
              {tabs.length > 1 && <ThemaTabs className="mb-0 w-max max-w-full shrink-0" fitContent tabs={[...tabs]} activeTabId={tab ?? tabs[0].id} onTabChange={(id) => onTabChange?.(id)} />}
              {children}
            </>
          )}
        </div>
      )}
    </DrawerShell>
  )
}

export interface SettingsIndexItem {
  id: string
  icon: IconTileProps["icon"]
  tone?: IconTileProps["tone"]
  title: string
  /** Lo que dice hoy esa regla, en una línea: se entiende sin abrirla. */
  summary: React.ReactNode
  /** Apagada: se ve atenuada, pero se puede abrir. */
  off?: boolean
  testId?: string
}

export interface SettingsIndexProps {
  title?: string
  hint?: string
  /** A la derecha: «4 de 5 activos». */
  badge?: string
  items: readonly SettingsIndexItem[]
  onOpen: (id: string) => void
  testId?: string
}

/** La lista de reglas de una pestaña: qué es cada una, lo que dice hoy y la flecha para abrirla. */
export function SettingsIndex({ title, hint, badge, items, onOpen, testId }: SettingsIndexProps) {
  return (
    <section className="flex min-w-0 flex-col gap-2" aria-label={title} data-slot="settings-index" data-testid={testId}>
      {(title || hint || badge) && (
        <div className="flex items-center gap-2">
          <span className="flex min-w-0 flex-col">
            {title && <h3 className="truncate text-sm font-semibold text-text-primary">{title}</h3>}
            {hint && (
              <Text as="span" size="sm" tone="muted" className="lg:line-clamp-1">
                {hint}
              </Text>
            )}
          </span>
          {badge && (
            <Badge variant="secondary" className={cn("shrink-0", hint && "ml-auto")}>
              {badge}
            </Badge>
          )}
        </div>
      )}
      <ListItemGroup>
        {items.map((item) => (
          <ListItem
            key={item.id}
            // Lo apagado atenúa el icono, no el texto: el resumen es lo que dice que está apagado.
            leading={<IconTile icon={item.icon} tone={item.tone ?? "neutral"} size="sm" className={cn(item.off && "opacity-60")} />}
            title={item.title}
            description={item.summary}
            actions={<ChevronRight className="size-4 text-text-muted" aria-hidden />}
            onClick={() => onOpen(item.id)}
            data-testid={item.testId}
          />
        ))}
      </ListItemGroup>
    </section>
  )
}
