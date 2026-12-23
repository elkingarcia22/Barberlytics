# RadioCardGroup

Las mismas tarjetas de CardSelection, pero montadas sobre Radix RadioGroup: navegación con flechas, roving tabindex y un input oculto con name para formularios nativos. Es la opción a elegir cuando el grupo vive dentro de un form o necesita accesibilidad de radio real.

Familia: Selección · Doc: `/docs#/components/radio-card-group` · Fuente: `src/components/selection/RadioCardGroup.tsx`

```ts
import { RadioCardGroup } from "@/components/selection"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `options` | `SelectionOption[]` |  | value, label, description, eyebrow, badge, icon y disabled por opción. |
| `value` | `string` |  | Valor elegido (controlado). |
| `onChange` | `(value: string) => void` |  | Recibe el nuevo valor desde Radix. |
| `name` | `string` |  | Nombre del input oculto para envíos nativos de formulario. |
| `columns` | `1 \| 2 \| 3 \| 4` | `2` | Columnas en desktop. |
| `disabled` | `boolean` | `false` | Deshabilita todo el grupo. |
| `label` | `string` |  | Etiqueta del Field envolvente. |
| `description` | `string` |  | Ayuda bajo la grilla. |
| `error` | `string` |  | Mensaje de error del Field. |
| `className` | `string` |  | Clases para el contenedor. |

## Cuándo usarlo

- Se elige una opción con descripción dentro de un formulario.
- Hace falta recorrerlas con las flechas del teclado o enviar el valor con `name`.

Es otra pieza si:

- Se pueden elegir varias → `checkbox-card-group`
- El nombre de la opción basta → `radio-group`
- Hay más de 6 opciones → `option-tile`

## Guías

- Sí: Prefiérelo sobre CardSelection dentro de formularios o cuando importa la navegación con teclado.
- Sí: Pasa `name` si el formulario se envía de forma nativa.
- No: No dejes el grupo sin valor inicial si hay una opción por defecto razonable.

Relacionados: card-selection, radio-group, checkbox-card-group, field

## Ejemplos

### Navegación con teclado

Enfoca una tarjeta y usa las flechas: Radix mueve la selección y salta las deshabilitadas.

```tsx
const [value, setValue] = React.useState<string>("sms");

<RadioCardGroup
  name="channel"
  label="Canal de recordatorios"
  options={[
    { value: "sms", label: "SMS", description: "Llega aunque no tenga internet.", icon: MessageSquare },
    { value: "email", label: "Correo", description: "Con el recibo y cómo llegar.", icon: Mail },
    { value: "push", label: "Aviso en la app", description: "Solo si la tiene instalada.", icon: Zap, badge: "Nuevo" },
    { value: "whatsapp", label: "WhatsApp", description: "Todavía no está disponible.", icon: MessageCircle, disabled: true },
  ]}
  value={value}
  onChange={setValue}
/>
```

### Dentro de un formulario

Envía sin elegir para ver el error del Field.

```tsx
<form onSubmit={handleSubmit}>
  <RadioCardGroup
    name="channel"
    columns={3}
    label="Canal"
    options={channels}
    value={value}
    onChange={setValue}
    error={submitted && !value ? "Elige un canal." : undefined}
  />
  <Button type="submit" size="sm">Guardar preferencia</Button>
</form>
```

### Una columna, dentro de un cajón

`columns={1}` cuando el sitio es angosto o la explicación pide una línea entera. `eyebrow` recomienda una sin marcarla.

```tsx
<RadioCardGroup
  columns={1}
  label="Cómo se le paga"
  options={[
    { value: "commission", label: "Comisión", description: "Un porcentaje de cada servicio cobrado.", eyebrow: "Lo más usado" },
    { value: "rent", label: "Renta", description: "El barbero paga un valor fijo por la silla." },
    { value: "salary", label: "Salario", description: "Un valor fijo por semana, cobre lo que cobre." },
  ]}
  value={value}
  onChange={setValue}
/>
```
