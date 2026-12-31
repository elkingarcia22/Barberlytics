# PanelField (beta)

El campo del panel: se lee como un select con foto, con el nombre del campo, lo elegido y un detalle. Al tocarlo, la misma tarjeta se abre con su lista (InlineList). Es la pieza de «Crear cita», del panel de la cita y de la ficha del cliente. Un dato que se puede cambiar se ve así en todo el producto.

Familia: Selección · Doc: `/docs#/components/panel-field` · Fuente: `src/components/panel/PanelField.tsx`

```ts
import { PanelField, InlineList } from "@/components/panel"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `eyebrow` | `string` |  | El nombre del campo, encima de lo elegido. |
| `value` | `string` |  | Lo elegido; vacío muestra `placeholder`. |
| `placeholder` | `string` |  | Lo que se lee sin nada elegido. |
| `detail` | `string` |  | Una línea más, pequeña. |
| `imageUrl / icon / leading` | `string / IconName / ReactNode` |  | La foto, el icono de reserva o lo que vaya a la izquierda. |
| `round` | `boolean` | `false` | Foto redonda: es una persona. |
| `open / onOpen` | `boolean / () => void` |  | Si su lista está abierta y cómo abrirla. Sin `onOpen` es solo lectura. |
| `locked / lockedHint` | `boolean / string` |  | Ya no se puede cambiar: candado y su porqué. |
| `action` | `ReactNode` |  | Una acción a la derecha cuando el campo no se abre (sin `onOpen`): lo que se hace con ese dato —«Ver historial», «Agregar»—. El campo sigue leyéndose como dato, no como botón. |
| `children` | `ReactNode` |  | Lo que se abre, dentro de la misma tarjeta: su InlineList. Solo se pinta con `open`. |
| `testId` | `string` |  | Identificador para pruebas (`data-testid`) del campo. |

## Cuándo usarlo

- Un dato del panel que se puede cambiar: cliente, barbero, servicio, hora.

Es otra pieza si:

- Es un campo de un formulario con etiqueta encima → `single-select`
- Es una fila de configuración → `settings`

## Guías

- Sí: Pon la lista como `children`: la tarjeta crece y no hace falta otra cabecera.
- Sí: Pon la acción que confirma en el pie de la lista, con el verbo y lo elegido.
- No: No lo uses para datos que no se pueden cambiar ni abrir: ahí va un texto o un InfoRow.

Relacionados: inline-list, panel-question, panel-card, selectable-row

## Ejemplos

### Lista con su acción al pie

Lo que se elige en la lista se confirma con el botón del pie, que dice qué va a pasar («Agendar mié 1:00 p. m.»).

```tsx
<InlineList title="Para agendarlo" onClose={close} footer={<Button className="flex-1">Agendar {picked}</Button>}>
  <SelectableRow role="radio" … />
</InlineList>
```
