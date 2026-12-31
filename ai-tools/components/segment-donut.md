# SegmentDonut (beta)

Un anillo en SVG partido en porciones, con el color que diga quien lo usa. Sigue al tema y admite `color-mix` y la escala dorada (`goldCss`), que el canvas de CompositionDonut no entiende. Es la parte visual de un reparto cuya leyenda pone la pantalla. Comparten la porción destacada (`focusId`) y el centro lleva lo que se le pase.

Familia: Gráficos · Doc: `/docs#/components/segment-donut` · Fuente: `src/components/charts/SegmentDonut.tsx`

```ts
import { SegmentDonut } from "@/components/charts"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `segments` | `{ id, value, color }[]` |  | Las porciones, en orden. Las de valor 0 no se pintan. |
| `size` | `number` | `208` | Diámetro en píxeles. |
| `thickness` | `number` | `26` | Grosor del anillo. |
| `half` | `boolean` | `false` | Medio anillo, de izquierda a derecha: para un avance (cuánto va resuelto). |
| `focusId` | `string \| null` |  | La porción destacada: se engrosa y las demás se atenúan. |
| `onFocusChange` | `(id \| null) => void` |  | Al pasar el ratón por una porción, o al salir. |
| `onSelect` | `(id) => void` |  | Al tocar una porción. |
| `children` | `ReactNode` |  | El centro del anillo. |

## Cuándo usarlo

- Se arma un reparto propio con sus colores y su leyenda.

Es otra pieza si:

- La leyenda y el total ya deben venir puestos → `composition-donut`
- Es un solo porcentaje → `progress-ring`

## Guías

- Sí: Ponle al lado una `ChartLegend` que comparta `focusId`: ahí se lee el dato.
- Sí: Usa los colores con los que el producto ya nombra cada parte (los de la ficha, la escala dorada).
- No: No lo uses solo, sin leyenda: el anillo no se lee con lector de pantalla.
- No: No pases de unas 7 porciones: para más, una tabla o BarList.

Relacionados: chart-legend, composition-donut, donut-chart, progress-ring

## Ejemplos

### Con su leyenda al lado

Pasar por una fila de la leyenda destaca su porción y el centro dice sus cifras. La leyenda son botones: es el control accesible; el anillo va `aria-hidden`.

```tsx
const [focus, setFocus] = useState<string | null>(null);

<SegmentDonut
  segments={[{ id: "ok", value: 14, color: goldCss(1) }, { id: "lost", value: 7, color: "var(--color-negative)" }]}
  focusId={focus}
  onFocusChange={setFocus}
  onSelect={(id) => abrir(id)}
>
  <span>44</span>
  <span>clientes</span>
</SegmentDonut>
```
