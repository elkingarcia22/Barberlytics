# FilterPanel (beta)

El botón «Filtros» con su contador y el panel que abre: una lista por criterio, los interruptores de «solo estos» y «Limpiar». Es el filtro de toda lista con tres criterios o más; lo elegido se repite fuera como chips que se quitan uno a uno.

Familia: Formularios · Doc: `/docs#/components/filter-panel` · Fuente: `src/components/filters/FilterPanel.tsx`

```ts
import { FilterPanel, FilterPanelSelect, FilterPanelSwitch, AppliedFilter } from "@/components/filters"
```

## Props

### `FilterPanel`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `count` | `number` |  | Cuántos criterios hay puestos. Con 0 no sale el contador ni «Limpiar». |
| `onClear` | `() => void` |  | Quita todos los criterios. |
| `label` | `string` | `"Filtros"` | El texto del botón. |
| `clearLabel` | `string` | `"Limpiar"` | El texto del botón que los quita. |
| `align` | `"start" \| "center" \| "end"` | `"end"` | De qué lado del botón se abre. |
| `AppliedFilter` | `{ label, value, onRemove, removeLabel? }` |  | El chip de un criterio puesto. |
| `FilterPanelAction` | `Button` |  | Un botón que lleva a otro sitio (el cajón de condiciones): cierra el panel al tocarlo. |
| `ariaLabel` | `string` |  | Nombre accesible del botón cuando el texto solo no basta («Filtros de la lista»). |
| `iconOnly` | `boolean` | `false` | El botón sin su texto, que pasa al tooltip; cuántos hay puestos sale en la esquina. Para una fila sin sitio. |
| `triggerClassName` | `string` |  | Clases del botón que abre el panel. |
| `testId` | `string` |  | Prefijo de los identificadores de prueba: `{testId}-button`, `{testId}` (el panel), `-count` y `-clear`. |
| `triggerTestId / contentTestId` | `string` |  | Sustituyen el identificador del botón o del panel cuando no siguen el prefijo. |

### `FilterPanelSelect`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `onChange` | `(value: string \| null) => void` |  | Recibe `null` cuando se elige «Cualquiera». |

### `FilterPanelSwitch`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `count` | `string` |  | Cuántos quedarían al encenderlo. |

## Cuándo usarlo

- Una lista con tres criterios de filtro o más.

Es otra pieza si:

- Comparar, excluir o mezclar «y» con «o» (un segmento) → `condition-builder`
- Son uno o dos criterios: mejor a la vista → `single-select`
- Es un rango de fechas → `date-range-picker`
- Es la búsqueda → `search-field`

Trampas:

- Cerrado no dice qué está filtrado, solo cuántos: los chips de fuera los pintas tú.

## Guías

- Sí: Repite lo elegido como chips fuera del panel: cerrado también se tiene que ver qué está filtrado.
- Sí: Guarda los criterios en la URL con `useUrlState` para que la vista se pueda compartir.
- No: No metas aquí la búsqueda ni el periodo; van siempre a la vista.

Relacionados: condition-builder, filter-bar, search-field, single-select

## Ejemplos

### Panel y chips

El contador sale del mismo estado que los chips, así nunca se contradicen.

```tsx
<FilterPanel count={count} onClear={clear}>
  <FilterPanelSelect id="barber" label="Barbero" value={barber} anyLabel="Cualquiera" options={BARBERS} onChange={setBarber} />
  <FilterPanelSwitch label="Solo VIP" hint="Los que más vuelven" count="12" checked={onlyVip} onCheckedChange={setOnlyVip} />
</FilterPanel>
{barber && <AppliedFilter label="Barbero" value={nameOf(barber)} onRemove={() => setBarber(null)} />}
```
