# CheckboxCardGroup

La grilla de tarjetas para selección múltiple: cada una alterna su presencia en un arreglo y muestra un checkbox cuadrado en la esquina. Úsala para activar módulos, permisos o funcionalidades cuando cada opción merece una descripción.

Familia: Selección · Doc: `/docs#/components/checkbox-card-group` · Fuente: `src/components/selection/CheckboxCardGroup.tsx`

```ts
import { CheckboxCardGroup } from "@/components/selection"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `options` | `SelectionOption[]` |  | value, label, description, eyebrow, badge, icon y disabled por opción. |
| `value` | `string[]` | `[]` | Valores marcados (controlado). |
| `onChange` | `(value: string[]) => void` |  | Recibe el arreglo resultante tras alternar una tarjeta. |
| `columns` | `1 \| 2 \| 3 \| 4` | `2` | Columnas en desktop. |
| `disabled` | `boolean` | `false` | Deshabilita todo el grupo. |
| `label` | `string` |  | Etiqueta del Field envolvente. |
| `description` | `string` |  | Ayuda bajo la grilla. |
| `error` | `string` |  | Mensaje de error del Field. |
| `className` | `string` |  | Clases para el contenedor. |

## Cuándo usarlo

- Se eligen varias entre 2 y 8 opciones que merecen una descripción: módulos, permisos.

Es otra pieza si:

- Solo se puede elegir una → `radio-card-group`
- Las opciones son solo nombres, o son muchas → `multi-select`
- Es una lista corta sin descripción → `checkbox`

## Guías

- Sí: Úsalo para 2 a 8 opciones con descripción.
- Sí: Valida mínimos y máximos en la pantalla que lo usa y comunícalos con `error`.
- No: No superes cuatro columnas: las tarjetas pierden legibilidad.

Relacionados: card-selection, radio-card-group, selectable-card, checkbox, multi-select

## Ejemplos

### Controlado

onChange recibe el arreglo completo ya actualizado.

```tsx
const [value, setValue] = React.useState<string[]>(["reports", "reminders"]);

<CheckboxCardGroup
  label="Módulos activos"
  description="Puedes activar varios."
  options={[
    { value: "reports", label: "Reportes", description: "Ventas y ocupación por barbero.", icon: FileBarChart },
    { value: "reminders", label: "Recordatorios", description: "Un mensaje antes de cada cita.", icon: Bell, badge: "Incluido" },
    { value: "loyalty", label: "Fidelización", description: "Premia a quien vuelve.", icon: Gift },
    { value: "billing", label: "Facturación electrónica", description: "Actívala primero en Configuración.", icon: ShieldCheck, disabled: true },
  ]}
  value={value}
  onChange={setValue}
/>
```

### Con mínimo requerido

Desmarca todas para ver el error del Field.

```tsx
<CheckboxCardGroup
  label="Elige al menos un módulo"
  columns={3}
  options={modules}
  value={value}
  onChange={setValue}
  error={value.length === 0 ? "Elige al menos uno." : undefined}
/>
```

### Con un máximo

Al llegar al tope se apagan las que faltan, pero las marcadas se pueden quitar.

```tsx
const isFull = value.length >= 2;

<CheckboxCardGroup
  columns={3}
  label="Elige hasta dos"
  description={`${value.length} de 2`}
  options={modules.map((option) => ({ ...option, disabled: isFull && !value.includes(option.value) }))}
  value={value}
  onChange={setValue}
/>
```
