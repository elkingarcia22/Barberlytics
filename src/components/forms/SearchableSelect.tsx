import * as React from "react"
import { useT } from "@/i18n";
import { Check } from "@/icons/glyphs/Check";
import { Plus } from "@/icons/glyphs/Plus";
import { ChevronsUpDown } from "@/icons/glyphs/ChevronsUpDown";
import { cn } from "@/lib/utils"
import { matchesSearchText } from "@/lib/search/personSearch"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

export type SearchableSelectOption = {
  value: string
  label: string
  description?: string
  /** Avatar o miniatura a la izquierda (también en el botón, con la opción elegida). */
  leading?: React.ReactNode
  /** Más texto por el que se encuentra la opción sin mostrarlo (el correo o el celular de una persona). */
  keywords?: string
  disabled?: boolean
}

export type SearchableSelectProps = {
  options: SearchableSelectOption[]
  value?: string
  onValueChange?: (value: string) => void
  placeholder?: string
  searchPlaceholder?: string
  emptyMessage?: string
  disabled?: boolean
  /** Abre la lista al aparecer (cuando se pide sumar algo y lo siguiente es elegirlo). */
  defaultOpen?: boolean
  /** Avisa al abrirse y al cerrarse (también al elegir). */
  onOpenChange?: (open: boolean) => void
  /**
   * Deja crear lo que no está: al escribir algo nuevo aparece «Crear «texto»».
   * Recibe el texto y devuelve el valor que queda elegido (o `null` si no se
   * puede). Quien lo usa suma ese valor a `options`.
   */
  onCreate?: (text: string) => string | null
  /** El texto de la fila para crear. Por defecto «Crear «texto»». */
  createLabel?: (text: string) => string
  className?: string
  /** Para enlazarlo con su `<label htmlFor>`. */
  id?: string
  /** El nombre del campo cuando no hay etiqueta visible; sin él ni `id`, el `placeholder`. */
  "aria-label"?: string
}

export function SearchableSelect({
  options,
  value,
  onValueChange,
  placeholder: placeholderProp,
  searchPlaceholder: searchPlaceholderProp,
  emptyMessage: emptyMessageProp,
  disabled = false,
  defaultOpen = false,
  onOpenChange,
  onCreate,
  createLabel,
  className,
  id,
  "aria-label": ariaLabel,
}: SearchableSelectProps) {
  const t = useT();
  const placeholder = placeholderProp ?? t("forms.selectOption");
  const searchPlaceholder = searchPlaceholderProp ?? t("common.searchPlaceholder");
  const emptyMessage = emptyMessageProp ?? t("forms.noResults");
  const [open, setOpenState] = React.useState(defaultOpen)
  const [search, setSearch] = React.useState("")
  const setOpen = (next: boolean) => {
    setOpenState(next)
    if (!next) setSearch("")
    onOpenChange?.(next)
  }
  const selected = value ? options.find((option) => option.value === value) : undefined
  const typed = search.trim()
  const canCreate = !!onCreate && typed.length > 0 && !options.some((option) => option.label.toLocaleLowerCase() === typed.toLocaleLowerCase())
  const handleCreate = () => {
    const created = onCreate?.(typed)
    if (created) onValueChange?.(created)
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          id={id}
          aria-label={ariaLabel ?? (id ? undefined : placeholder)}
          aria-expanded={open}
          disabled={disabled}
          className={cn(
            "h-10 w-full justify-between font-normal rounded-md border-input bg-surface dark:bg-muted px-4 py-2 text-sm text-foreground ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary disabled:cursor-not-allowed disabled:opacity-50 transition",
            !value && "text-muted-foreground",
            className
          )}
        >
          <span className="flex min-w-0 items-center gap-2">
            {selected?.leading}
            <span className="truncate">{selected ? selected.label : placeholder}</span>
          </span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-max min-w-[var(--radix-popover-trigger-width)] max-w-[min(24rem,var(--radix-popover-content-available-width))] p-0 rounded-xl border shadow-drawer">
        {/* La regla de todos los buscadores: todas las palabras, sin tildes, y un celular escrito como sea. */}
        <Command filter={(_value, search, keywords) => (matchesSearchText((keywords ?? []).join(" "), search) ? 1 : 0)}>
          <CommandInput placeholder={searchPlaceholder} value={search} onValueChange={setSearch} />
          <CommandList className="max-h-[300px] overflow-y-auto">
            {!canCreate && <CommandEmpty>{emptyMessage}</CommandEmpty>}
            <CommandGroup>
              {options.map((option) => (
                <CommandItem
                  key={option.value}
                  value={option.value}
                  keywords={[option.label, option.description ?? "", option.keywords ?? ""]}
                  disabled={option.disabled}
                  onSelect={() => {
                    onValueChange?.(option.value)
                    setOpen(false)
                  }}
                  className="flex items-center gap-2.5"
                >
                  {option.leading}
                  <div className="flex min-w-0 flex-1 flex-col items-start">
                    <div className="flex items-center w-full">
                      <span className="flex-1 text-sm">{option.label}</span>
                      {value === option.value && (
                        <Check className={cn("ml-2 h-4 w-4")} />
                      )}
                    </div>
                    {option.description && (
                      <span className="text-caption text-muted-foreground leading-tight mt-0.5 lg:line-clamp-1">
                        {option.description}
                      </span>
                    )}
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
            {/* Va después de las que coinciden: con Enter se elige la que ya existe antes que crear otra. */}
            {canCreate && (
              <CommandGroup forceMount>
                <CommandItem forceMount value={`__create__${typed}`} onSelect={handleCreate} className="flex items-center gap-2.5" data-testid="searchable-select-create">
                  <Plus className="size-4 shrink-0 text-primary" />
                  <span className="min-w-0 flex-1 truncate text-sm font-semibold">{createLabel ? createLabel(typed) : t("forms.createOption", { text: typed })}</span>
                </CommandItem>
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
