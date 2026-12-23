import { FileText } from "@/icons/glyphs/FileText";
import { FileImage } from "@/icons/glyphs/FileImage";
import { FileArchive } from "@/icons/glyphs/FileArchive";
import { FileAudio } from "@/icons/glyphs/FileAudio";
import { FileVideo } from "@/icons/glyphs/FileVideo";
import { FileSpreadsheet } from "@/icons/glyphs/FileSpreadsheet";
import { FileIcon } from "@/icons/glyphs/FileIcon";
import { X } from "@/icons/glyphs/X";
import { AlertCircle } from "@/icons/glyphs/AlertCircle";
import { FileName } from './FileName'
import { cn } from '@/lib/utils'
import { useT } from '@/i18n'
import type { UploadFileItem } from './uploadTypes'
import { formatFileSize, getFileKind, getFileExtension } from './uploadUtils'

export type FilePreviewVariant = 'card' | 'row' | 'compact'

export interface FilePreviewProps {
  /** File object or item metadata */
  file: File | UploadFileItem
  /** Visual variant */
  variant?: FilePreviewVariant
  /** Whether the file can be removed */
  removable?: boolean
  /** Callback when remove button is clicked */
  onRemove?: () => void
  /** Whether the preview is disabled */
  disabled?: boolean
  /** Error message to show */
  error?: string
  /** Additional CSS classes */
  className?: string
}

const KIND_ICONS = {
  image: FileImage,
  pdf: FileText,
  spreadsheet: FileSpreadsheet,
  document: FileText,
  archive: FileArchive,
  audio: FileAudio,
  video: FileVideo,
  other: FileIcon,
}

/**
 * FilePreview - Thema component for visualizing file metadata.
 * Supports different layouts (card, row, compact).
 */
export function FilePreview({
  file,
  variant = 'card',
  removable = false,
  onRemove,
  disabled = false,
  error,
  className,
}: FilePreviewProps) {
  const t = useT()
  const name = file.name
  const size = file.size
  const kind = getFileKind(file)
  // La extensión y no la familia («spreadsheet»), que es un nombre interno y en inglés.
  const type = getFileExtension(name).toUpperCase()
  const Icon = KIND_ICONS[kind] || FileIcon

  const hasError = !!error

  if (variant === 'compact') {
    return (
      <div className={cn(
        'flex items-center gap-2 px-3 py-1.5 rounded-full border bg-secondary/30 border-border/60 text-xs font-medium max-w-fit',
        hasError && 'border-destructive/50 bg-destructive/5',
        disabled && 'opacity-50',
        className
      )}>
        <Icon className={cn('h-3.5 w-3.5 shrink-0', hasError ? 'text-destructive' : 'text-muted-foreground')} />
        <FileName name={name} className="max-w-[140px]" />
        {removable && !disabled && (
          <button
            type="button"
            onClick={onRemove}
            className="tap-target hover:text-destructive transition-colors ml-1 p-0.5"
            aria-label={t('upload.removeNamed', { name })}
          >
            <X className="h-3 w-3" />
          </button>
        )}
      </div>
    )
  }

  if (variant === 'row') {
    return (
      <div className={cn(
        'flex items-center gap-3 p-3 rounded-lg border bg-surface border-border/60 transition-colors',
        hasError && 'border-destructive/50 bg-destructive/5',
        disabled && 'opacity-50',
        className
      )}>
        <div className={cn(
          'p-2 rounded-md bg-background border border-border/60',
          hasError && 'text-destructive'
        )}>
          <Icon className="h-5 w-5" />
        </div>
        
        <div className="flex-1 min-w-0 flex flex-col">
          <FileName name={name} className="text-sm font-medium" />
          <span className="text-[10px] text-muted-foreground  tracking-tight">
            {formatFileSize(size)}{type && ` · ${type}`}
          </span>
          {hasError && (
            <span className="text-[10px] text-destructive font-medium mt-0.5 flex items-center gap-1">
              <AlertCircle className="h-2.5 w-2.5" />
              {error}
            </span>
          )}
        </div>

        {removable && !disabled && (
          <button
            type="button"
            onClick={onRemove}
            className="tap-target p-1.5 hover:bg-muted rounded-full transition-colors text-muted-foreground hover:text-destructive"
            aria-label={t('upload.removeNamed', { name })}
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    )
  }

  // Default: Card variant
  return (
    <div className={cn(
      'flex flex-col p-4 rounded-xl border bg-surface border-border/60 shadow-card transition-all',
      hasError && 'border-destructive/50 ring-1 ring-destructive/20',
      !disabled && !hasError && 'hover:border-primary/30',
      disabled && 'opacity-50 grayscale-[0.5]',
      className
    )}>
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className={cn(
          'p-3 rounded-xl bg-muted/40 border border-border/60',
          hasError ? 'text-destructive bg-destructive/10' : 'text-primary'
        )}>
          <Icon className="h-6 w-6" />
        </div>
        {removable && !disabled && (
          <button
            type="button"
            onClick={onRemove}
            className="tap-target p-1.5 hover:bg-muted rounded-full transition-colors text-muted-foreground hover:text-destructive"
            aria-label={t('upload.removeNamed', { name })}
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="flex flex-col min-w-0">
        <FileName name={name} className="text-sm font-bold" />
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-[10px] font-semibold text-muted-foreground  ">
            {formatFileSize(size)}
          </span>
          {type && (
            <span className="text-[10px] font-bold text-primary/70  px-1.5 py-0.5 rounded-md bg-primary/5 border border-primary/10">
              {type}
            </span>
          )}
        </div>
        
        {hasError && (
          <div className="mt-3 flex items-start gap-2 p-2 rounded-lg bg-destructive/10 border border-destructive/20">
            <AlertCircle className="h-3 w-3 text-destructive shrink-0 mt-0.5" />
            <span className="text-[10px] text-destructive font-medium leading-tight">
              {error}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
