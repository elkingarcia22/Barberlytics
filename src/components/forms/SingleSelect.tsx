import * as React from "react"
import { useT } from "@/i18n";
import { Check } from "@/icons/glyphs/Check";
import { ChevronsUpDown } from "@/icons/glyphs/ChevronsUpDown";
import { cn } from "@/lib/utils"
import { matchesSearchText } from "@/lib/search/personSearch"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

export type SingleSelectOption = {
  value: string
  label: string
  description?: string
  disabled?: boolean
  /** Un dato corto al lado del nombre, como cuántos hay con ese valor. */
  meta?: React.ReactNode
}

export type SingleSelectProps = {
  options: SingleSelectOption[]
  value?: string
  onValueChange?: (value: string) => void
  placeholder?: string
  searchPlaceholder?: string
  emptyMessage?: string
  disabled?: boolean
  className?: string
  /** Lo pone `Field` para enlazar su etiqueta; va al botón que abre la lista. */
  id?: string
  "aria-describedby"?: string
  /** Sin `Field` que lo nombre (suelto en una barra de filtros): qué se elige. */
  "aria-label"?: string
  "data-testid"?: string
}

export function SingleSelect({
  options,
  value,
  onValueChange,
  placeholder: placeholderProp,
  searchPlaceholder: searchPlaceholderProp,
  emptyMessage: emptyMessageProp,
  disabled = false,
  className,
  id,
  "aria-describedby": describedBy,
  "aria-label": ariaLabel,
  "data-testid": testId,
}: SingleSelectProps) {
  const t = useT();
  const placeholder = placeholderProp ?? t("forms.select");
  const searchPlaceholder = searchPlaceholderProp ?? t("common.searchPlaceholder");
  const emptyMessage = emptyMessageProp ?? t("forms.noResults");
  const [open, setOpen] = React.useState(false)
  const [search, setSearch] = React.useState("")

  const selectedOption = options.find((opt) => opt.value === value)

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) setSearch("")
      }}
    >
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          id={id}
          aria-describedby={describedBy}
          aria-label={ariaLabel ?? (id ? undefined : placeholder)}
          data-testid={testId}
          aria-expanded={open}
          disabled={disabled}
          className={cn(
            "flex h-auto min-h-10 w-full items-center justify-between rounded-md border border-border/70 bg-muted px-5 text-sm text-foreground font-medium transition hover:bg-muted/60 focus:ring-2 focus:ring-primary/20",
            className
          )}
        >
          <span className={cn("truncate", !selectedOption && "text-muted-foreground")}>
            {selectedOption ? selectedOption.label : placeholder}
            {selectedOption?.meta !== undefined && <span className="ml-1.5 font-normal tabular-nums text-muted-foreground">{selectedOption.meta}</span>}
          </span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-40 text-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-max min-w-[var(--radix-popover-trigger-width)] max-w-[min(24rem,var(--radix-popover-content-available-width))] p-0 rounded-2xl border border-border/60 shadow-drawer bg-surface mt-1 overflow-hidden">
        {/* La misma lista que MultiSelect: buscador que filtra, filas compactas y el hueco de la marca siempre reservado. */}
        <Command className="bg-transparent" shouldFilter={false}>
          <div className="px-2 py-2 border-b border-border/60">
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label={searchPlaceholder}
              placeholder={searchPlaceholder}
              className="h-9 rounded-lg bg-surface-muted px-3 text-sm border-0 focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <CommandList className="max-h-[280px] overflow-y-auto px-2 py-2">
            <CommandEmpty className="py-6 text-center text-xs text-muted-foreground">{emptyMessage}</CommandEmpty>
            <CommandGroup>
              {options.filter((option) => matchesSearchText(`${option.label} ${option.description ?? ""}`, search)).map((option) => (
                <CommandItem
                  key={option.value}
                  value={option.value}
                  disabled={option.disabled}
                  onSelect={() => {
                    onValueChange?.(option.value)
                    setOpen(false)
                    setSearch("")
                  }}
                  className="flex items-center gap-3 px-3 py-2 rounded-xl cursor-pointer [&>svg:last-child]:hidden data-[selected=true]:bg-primary/10 data-[selected=true]:text-primary transition mb-0.5 hover:bg-surface-subtle"
                >
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-ui font-bold tracking-tight leading-tight">{option.label}</span>
                    {option.description && <span className="text-caption text-muted-foreground leading-tight font-medium lg:line-clamp-1">{option.description}</span>}
                  </span>
                  {option.meta !== undefined && <span className="text-xs tabular-nums text-muted-foreground">{option.meta}</span>}
                  <span className={cn("flex size-5 shrink-0 items-center justify-center rounded-full", value === option.value && "bg-primary/10")}>
                    {value === option.value && <Check className="h-3 w-3 text-primary" />}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
