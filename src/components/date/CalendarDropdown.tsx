import * as React from "react"
import type { DropdownProps } from "react-day-picker"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useLocale } from "@/i18n"

/** Los meses son doce como mucho; una lista más larga es la de los años. */
const MONTHS = 12

/** El mes o el año en la cabecera del calendario: el Select de Vaho y no la lista del navegador. */
export function CalendarDropdown({ options = [], value, onChange, disabled }: DropdownProps) {
  const { t } = useLocale()
  const isYear = options.length > MONTHS || options.some((option) => option.value > MONTHS)
  return (
    <Select
      value={String(value)}
      disabled={disabled}
      // react-day-picker solo lee `target.value`, como en un <select>.
      onValueChange={(next) => onChange?.({ target: { value: next } } as React.ChangeEvent<HTMLSelectElement>)}
    >
      <SelectTrigger size="sm" aria-label={t(isYear ? "date.year" : "date.month")} className="h-8 w-auto gap-1 border-transparent bg-transparent px-2 font-semibold hover:bg-muted/60 dark:bg-transparent">
        <SelectValue />
      </SelectTrigger>
      <SelectContent position="popper" className="max-h-64">
        {options.map((option) => (
          <SelectItem key={option.value} value={String(option.value)} disabled={option.disabled}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
