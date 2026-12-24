# CardSelection

Una grilla de tarjetas donde solo una puede estar elegida, con icono, eyebrow, badge y descripción por opción. Úsala cuando la decisión merece contexto visual, como elegir un formato, un plan o una plantilla.

Familia: Selección · Doc: `/docs#/components/card-selection` · Fuente: `src/components/selection/CardSelection.tsx`

```ts
import { CardSelection } from "@/components/selection"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `options` | `SelectionOption[]` |  | value, label, description, eyebrow, badge, icon y disabled por opción. |
| `value` | `string` |  | Valor elegido (controlado). |
| `onChange` | `(value: string) => void` |  | Se llama al pulsar una tarjeta. |
| `columns` | `1 \| 2 \| 3 \| 4` | `3` | Columnas en desktop; en móvil siempre es una. |
| `disabled` | `boolean` | `false` | Deshabilita todas las tarjetas. |
| `label` | `string` |  | Etiqueta del Field envolvente. |
| `description` | `string` |  | Ayuda bajo la grilla. |
| `error` | `string` |  | Mensaje de error del Field. |
| `className` | `string` |  | Clases para el contenedor. |

## Cuándo usarlo

- Se elige una entre 2 y 6 opciones y cada una necesita contexto: un plan, un formato, una plantilla.
- Comparar las opciones lado a lado ayuda a decidir.

Es otra pieza si:

- El nombre de la opción basta → `radio-group`
- Va dentro de un formulario o se recorre con flechas → `radio-card-group`
- Se pueden elegir varias → `checkbox-card-group`
- Hay más de 6 opciones o poco ancho → `option-tile`

Trampas:

- Se anuncia como opción única, pero las flechas no cambian de tarjeta: se recorre con Tab. Con flechas, RadioCardGroup.

## Guías

- Sí: Úsala para 2 a 6 opciones con descripción; más de eso, pasa a OptionTile.
- Sí: Da a cada opción un icono o un eyebrow para que se distingan de un vistazo.
- Sí: Reserva el badge para una sola tarjeta (Recomendado, Popular).
- No: No mezcles tarjetas con y sin descripción en la misma grilla.

Relacionados: radio-card-group, selectable-card, option-tile, radio-group, checkbox-card-group

## Ejemplos

### Con iconos y etiqueta

Cada opción es un botón con role=radio; el check aparece en la esquina de la elegida.

```tsx
const [value, setValue] = React.useState<string>();

<CardSelection
  label="Por dónde avisar"
  description="Podrás cambiarlo después."
  options={[
    { value: "sms", label: "SMS", description: "Llega aunque no tenga internet.", icon: MessageSquare },
    { value: "email", label: "Correo", description: "Con el recibo y cómo llegar.", icon: Mail, badge: "Popular" },
    { value: "push", label: "Aviso en la app", description: "Solo si la tiene instalada.", icon: Bell },
  ]}
  value={value}
  onChange={setValue}
/>
```

### Eyebrow, badge, error y opción deshabilitada

El error viene del Field interno y desaparece al elegir.

```tsx
<CardSelection
  label="Cómo se cobra la reserva"
  columns={3}
  error={value ? undefined : "Elige cómo se cobra para continuar."}
  options={[
    { value: "arrive", eyebrow: "Lo de siempre", label: "Al llegar", description: "El cliente paga en la sucursal." },
    { value: "deposit", eyebrow: "Contra inasistencias", label: "Anticipo", description: "Un 30 % al reservar.", badge: "Recomendado", icon: Sparkles },
    { value: "online", eyebrow: "Pago completo", label: "Todo en línea", description: "Conecta primero la pasarela.", disabled: true },
  ]}
  value={value}
  onChange={setValue}
/>
```

### Una columna

En una columna las tarjetas se apilan; útil en drawers estrechos.

```tsx
<CardSelection columns={1} options={payments.slice(0, 2)} value="arrive" />
```
