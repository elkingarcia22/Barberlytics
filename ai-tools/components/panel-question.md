# PanelQuestion (beta)

Una pregunta con lo suyo debajo, con el mismo título para todas («¿Quién viene?», «¿Qué se va a hacer?»). Es el título de sección de los paneles, con un hueco a la derecha para una acción discreta.

Familia: Layout y shell · Doc: `/docs#/components/panel-question` · Fuente: `src/components/panel/PanelQuestion.tsx`

```ts
import { PanelQuestion } from "@/components/panel"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `title` | `string` |  | La pregunta o el nombre de la sección. |
| `aside` | `ReactNode` |  | Una acción o dato a la derecha del título. |
| `className` | `string` |  | Para el layout de afuera. |

## Cuándo usarlo

- Un panel hace una pregunta y debajo va la forma de contestarla.

Es otra pieza si:

- Es un solo dato dentro de la tarjeta → `panel-field`
- Es una sección de un formulario largo → `form-section`

## Guías

- Sí: Escribe el título como pregunta cuando lo de abajo se elige.
- No: No le pongas tarjeta: la tarjeta es de los campos.

Relacionados: panel-card, panel-field

## Ejemplos

### Con una acción al lado

```tsx
<PanelQuestion title="¿Con quién se corta?" aside={<Button variant="link">Ver todos</Button>}>…</PanelQuestion>
```
