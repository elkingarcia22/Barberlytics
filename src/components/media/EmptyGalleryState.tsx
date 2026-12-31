import { useT } from '@/i18n'
import { cn } from '@/lib/utils'
import { EmptyState } from '@/components/feedback/EmptyState'
import type { EmptyGalleryStateProps } from './mediaTypes'

/**
 * EmptyGalleryState - Specialized empty state for media collections.
 */
export function EmptyGalleryState({
  title: titleProp,
  description: descriptionProp,
  action,
  className,
}: EmptyGalleryStateProps) {
  const t = useT()
  const title = titleProp ?? t("media.empty")
  const description = descriptionProp ?? t("media.emptyHint")
  return (
    <EmptyState 
      icon="image"
      title={title}
      description={description}
      action={action}
      className={cn("bg-muted/30 border-dashed border-2 min-h-[300px]", className)}
    />
  )
}
