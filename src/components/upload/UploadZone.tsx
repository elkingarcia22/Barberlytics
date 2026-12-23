import * as React from 'react'
import { UploadCloud } from "@/icons/glyphs/UploadCloud";
import { X } from "@/icons/glyphs/X";
import { FileText } from "@/icons/glyphs/FileText";
import { AlertCircle } from "@/icons/glyphs/AlertCircle";
import { FileName } from './FileName'
import { cn } from '@/lib/utils'
import { useT } from '@/i18n'
import { useCompactViewport } from '@/lib/viewport/compact'
import { validateFiles } from './uploadUtils'

export interface UploadZoneProps {
  /** Selected files */
  value?: File[]
  /** Callback when selection changes */
  onChange?: (files: File[]) => void
  /** Accepted file types */
  accept?: string
  /** Whether multiple selection is allowed */
  multiple?: boolean
  /** Maximum number of files */
  maxFiles?: number
  /** Maximum file size in MB */
  maxSizeMB?: number
  /** Whether the component is disabled */
  disabled?: boolean
  /** Label above the zone */
  label?: string
  /** Helper description text */
  description?: string
  /** Error message */
  error?: string
  /** Text shown in idle state, donde se puede arrastrar. En pantalla chica no se ve: ahí manda `tapText`. */
  idleText?: string
  /** Lo que dice en pantalla chica, donde no se arrastra: «Toca para elegir la factura». Sin él, el texto de fábrica. */
  tapText?: string
  /** Text shown in active drag state */
  activeText?: string
  /** Additional CSS classes */
  className?: string
  /** Whether to use AI styling */
  isAI?: boolean
  /**
   * Comprobación extra, sincrónica, después de que pasa la validación de
   * tipo y tamaño. Devuelve un mensaje para rechazar la selección y mostrarlo
   * en línea en vez de agregar los archivos; null para aceptarla.
   */
  validate?: (files: File[]) => string | null | undefined
}

/**
 * UploadZone - Thema component for drag & drop file selection.
 * Desktop-first, B2B enterprise style using native Drag/Drop API.
 */
export function UploadZone({
  value = [],
  onChange,
  accept,
  multiple = false,
  maxFiles,
  maxSizeMB,
  disabled = false,
  label,
  description,
  error,
  idleText,
  tapText,
  activeText,
  className,
  isAI,
  validate,
}: UploadZoneProps) {
  const t = useT()
  // Con pantalla chica no se arrastra: se toca. El texto dice lo que de verdad se puede hacer.
  const compact = useCompactViewport()
  const [isDragActive, setIsDragActive] = React.useState(false)
  const [localError, setLocalError] = React.useState<string | null>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (disabled) return

    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true)
    } else if (e.type === 'dragleave') {
      setIsDragActive(false)
    }
  }

  const processFiles = (selectedFiles: File[]) => {
    if (selectedFiles.length === 0) return

    const validation = validateFiles(selectedFiles, {
      accept,
      multiple,
      maxFiles,
      maxSizeMB
    }, multiple ? value.length : 0)

    if (!validation.isValid) {
      setLocalError(validation.error || t('upload.invalid'))
      return
    }

    const extraError = validate?.(selectedFiles)
    if (extraError) {
      setLocalError(extraError)
      return
    }

    setLocalError(null)
    const newFiles = multiple ? [...value, ...selectedFiles] : selectedFiles
    onChange?.(newFiles)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragActive(false)
    if (disabled) return

    const droppedFiles = Array.from(e.dataTransfer.files)
    processFiles(droppedFiles)
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || [])
    processFiles(selectedFiles)
    if (inputRef.current) inputRef.current.value = ''
  }

  const removeFile = (index: number) => {
    const newFiles = value.filter((_, i) => i !== index)
    onChange?.(newFiles)
  }

  const displayError = error || localError
  const hasError = !!displayError

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      {label && (
        <label className={cn('text-sm font-medium text-foreground', disabled && 'opacity-50')}>
          {label}
        </label>
      )}

      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => !disabled && inputRef.current?.click()}
        // La zona también se abre con teclado: es un botón para quien no arrastra.
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled || undefined}
        aria-label={label ? undefined : t(compact ? 'upload.dropOrTap' : 'upload.dropzone')}
        onKeyDown={(event) => {
          if (disabled || (event.key !== 'Enter' && event.key !== ' ')) return
          event.preventDefault()
          inputRef.current?.click()
        }}
        className={cn(
          'relative flex flex-col items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 min-h-[160px] p-6 border-2 border-dashed rounded-xl transition-all cursor-pointer',
          // Same hover wash as the mode cards. No `magic-card-lift`: the
          // zone already scales on drag, and stacking a rise on top of
          // that reads as a jitter.
          !disabled && 'magic-card-sweep',
          !disabled && isAI && 'magic-card-sweep-ai',
          !isAI
            ? 'bg-surface border-border hover:border-primary/40'
            : 'bg-transparent border-border hover:border-ai-gradient-start/40',
          'overflow-hidden border',
isDragActive && !isAI ? 'bg-primary/5 border-primary scale-[1.01] shadow-card' : '',
          isDragActive && isAI ? 'bg-surface border-ai-gradient border-transparent scale-[1.01] shadow-card' : '',
          hasError && 'bg-destructive/5 border-destructive/50 hover:border-destructive',
          disabled && 'opacity-50 cursor-not-allowed grayscale-[0.5] hover:border-border hover:bg-muted/30'
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          onChange={handleChange}
          className="hidden"
          aria-hidden="true"
        />

  
        <div className="relative z-[1] flex flex-col items-center text-center gap-3">
          <div className={cn(
            'p-3 rounded-full bg-background shadow-card border border-border/60',
            isDragActive && 'text-primary',
            hasError && 'text-destructive'
          )}>
            {hasError ? <AlertCircle className="h-6 w-6" /> : <UploadCloud className="h-6 w-6" />}
          </div>
          
          <div className="space-y-1">
            <p className="text-sm font-semibold">
              {isDragActive
                ? (activeText ?? t('upload.dropActive'))
                : (compact ? (tapText ?? t('upload.dropOrTap')) : (idleText ?? t('upload.dropzone')))}
            </p>
            {description && !displayError && (
              <p className="text-xs text-muted-foreground">{description}</p>
            )}
            {displayError && (
              <p className="text-xs text-destructive font-medium">{displayError}</p>
            )}
          </div>
        </div>
      </div>

      {/* Simple list of selected files */}
      {value.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-2">
          {value.map((file, index) => (
            <div 
              key={`${file.name}-${index}`}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary/30 border border-border/60 text-xs font-medium max-w-[240px]"
            >
              <FileText className="h-3 w-3 shrink-0 text-muted-foreground" />
              <FileName name={file.name} />
              {!disabled && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    removeFile(index)
                  }}
                  aria-label={t('upload.removeNamed', { name: file.name })}
                  className="tap-target hover:text-destructive transition-colors ml-1 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
