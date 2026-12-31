# PanelSubpage (beta)

Una página dentro del panel: entra desde el lado, con «Volver» y su título. Para formularios cortos sin salir de lo que se está viendo (reagendar, enviar un recibo).

Familia: Layout y shell · Doc: `/docs#/components/panel-subpage` · Fuente: `src/components/panel/PanelSubpage.tsx`

```ts
import { PanelSubpage } from "@/components/panel"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `title` | `string` |  | El título de la página. |
| `onBack` | `() => void` |  | «Volver»; recibe el foco al entrar. |
| `aside` | `ReactNode` |  | Una acción a la derecha del título. |

## Cuándo usarlo

- Un formulario corto se abre dentro del panel, sin perder lo que se estaba viendo.

Es otra pieza si:

- Es una tarea aparte con su propio panel → `drawer-shell`
- Es un sí o no → `confirm-dialog`

## Guías

- Sí: Un solo botón principal en la página.
- No: No anides subpáginas más de un nivel.

Relacionados: nav-row, panel-card

## Ejemplos

### Desde una NavRow

```tsx
<PanelSubpage title="Enviar recibo" onBack={back}>…</PanelSubpage>
```
