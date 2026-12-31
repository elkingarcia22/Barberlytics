import * as React from "react"
import { EmptyState } from "@/components/feedback/EmptyState"
import { InlineList, PanelField, type PanelFieldProps } from "@/components/panel"
import { SearchField } from "@/components/search/SearchField"
import { SelectableRow } from "@/components/selection/SelectableRow"
import { Text } from "@/components/typography"
import { Button } from "@/components/ui/button"
import { matchesSearchText } from "@/lib/search/personSearch"

export interface PickerOption {
  id: string
  label: string
  /** Lo que ayuda a decidir: duración y precio, nivel, celular. */
  detail?: string
  /** Su foto, avatar o icono. */
  leading?: React.ReactNode
  disabled?: boolean
}

export interface PickerSearch {
  placeholder: string
  /** Lo que se dice cuando nada coincide. */
  empty: (query: string) => string
  /** Cómo se busca. Sin esto, por nombre y detalle, sin tildes. Sirve también para ordenar y limitar. */
  filter?: (query: string) => readonly PickerOption[]
  testId?: string
}

interface PickerListBase {
  title: string
  description?: string
  /** Lo que hay que saber antes de elegir. Se ve siempre, también dentro de un campo. */
  note?: string
  onClose: () => void
  options: readonly PickerOption[]
  /** Con más de unas ocho opciones. El foco cae en él al abrir. */
  search?: PickerSearch
  /** En el pie, lo que va sumando lo elegido: cuántos y cuánto. */
  summary?: { label: string; value?: string }
  /** El botón del pie que confirma varias. */
  done?: { label: string; onClick: () => void; disabled?: boolean; testId?: string }
  /** Algo propio en el pie, como «Crear cliente». Como función recibe lo que se está buscando. */
  footer?: React.ReactNode | ((query: string) => React.ReactNode)
}

export type PickerListProps = PickerListBase &
  (
    | { multiple?: false; /** La elegida. */ value: string | null; onPick: (id: string) => void }
    | { multiple: true; /** Las elegidas. */ value: readonly string[]; /** Marca o desmarca una. */ onPick: (id: string) => void }
  )

/** La lista abierta: buscador si hace falta, las opciones con su foto y el pie con lo que suma. Se usa sola cuando el campo es otro. */
export function PickerList(props: PickerListProps) {
  const { title, description, note, onClose, options, search, summary, done, footer, onPick } = props
  const [query, setQuery] = React.useState("")
  const trimmed = query.trim()
  const shown = !search ? options : search.filter ? search.filter(trimmed) : trimmed ? options.filter((option) => matchesSearchText(`${option.label} ${option.detail ?? ""}`, trimmed)) : options
  const checked = (id: string) => (props.multiple ? props.value.includes(id) : props.value === id)
  const role = props.multiple ? "checkbox" : "radio"
  return (
    <InlineList
      title={title}
      description={description}
      note={note}
      onClose={onClose}
      footer={
        summary || done || footer ? (
          <>
            {summary && (
              <span className="flex min-w-0 flex-1 flex-col">
                <Text size="ui" tone="muted">
                  {summary.label}
                </Text>
                {summary.value && (
                  <Text weight="semibold" tabular>
                    {summary.value}
                  </Text>
                )}
              </span>
            )}
            {typeof footer === "function" ? footer(trimmed) : footer}
            {done && (
              <Button type="button" className="ml-auto" onClick={done.onClick} disabled={done.disabled} data-testid={done.testId}>
                {done.label}
              </Button>
            )}
          </>
        ) : undefined
      }
    >
      <div className="flex flex-col gap-3">
        {search && <SearchField value={query} onChange={setQuery} placeholder={search.placeholder} autoFocus data-testid={search.testId} />}
        {shown.length === 0 && search ? (
          <EmptyState variant="inline" title={search.empty(trimmed)} />
        ) : (
          <div className="flex flex-col gap-1" role={props.multiple ? "group" : "radiogroup"} aria-label={title}>
            {shown.map((option) => (
              <SelectableRow key={option.id} role={role} checked={checked(option.id)} label={option.label} leading={option.leading} disabled={option.disabled} onClick={() => onPick(option.id)}>
                <span className="flex flex-col">
                  <Text as="span" weight="medium">
                    {option.label}
                  </Text>
                  {option.detail && (
                    <Text as="span" size="ui" tone="muted" tabular>
                      {option.detail}
                    </Text>
                  )}
                </span>
              </SelectableRow>
            ))}
          </div>
        )}
      </div>
    </InlineList>
  )
}

export interface PickerFieldProps {
  /** El campo cerrado: su nombre, lo elegido y un detalle. Acepta todo lo de `PanelField`. */
  field: Omit<PanelFieldProps, "open" | "onOpen" | "children">
  /** Si la lista está abierta. Con varios campos, quien los monta deja abierto uno solo. */
  open: boolean
  onOpenChange: (open: boolean) => void
  /** La lista que se abre en la tarjeta. Con `children`, no hace falta. */
  list?: DistributiveOmit<PickerListProps, "onClose">
  /** Lo que se abre no es una lista de opciones: un calendario, unas notas. */
  children?: React.ReactNode
}

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never

/**
 * PICKER FIELD
 *
 * Elegir dentro de un panel sin abrir otra ventana: un campo con foto que dice qué hay elegido y, al
 * tocarlo, abre su lista en la misma tarjeta. Una o varias, con buscador, con lo que va sumando. Con una sola
 * opción posible (`locked`) no abre y dice por qué.
 */
export function PickerField({ field, open, onOpenChange, list, children }: PickerFieldProps) {
  const close = () => onOpenChange(false)
  const shown = open && !field.locked
  return (
    <PanelField {...field} open={shown} onOpen={field.locked ? undefined : () => onOpenChange(!open)}>
      {shown && (children ?? (list && <PickerList {...(list as PickerListProps)} onClose={close} />))}
    </PanelField>
  )
}
