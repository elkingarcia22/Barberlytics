# InfoCard (beta)

Un bloque de datos con su título: las secciones de una ficha y, en su versión con acento, las tarjetas de un tablero que no son una sola gráfica. Trae la misma caja para mientras carga y la cifra pequeña de dentro.

Familia: Layout y shell · Doc: `/docs#/components/info-card` · Fuente: `src/components/layout/InfoCard.tsx`

```ts
import { InfoCard, InfoCardSkeleton, Stat } from "@/components/layout"
```

## Props

### `InfoCard`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `title` | `string` |  | Qué hay en la tarjeta. |
| `description` | `string` |  | Una línea apagada bajo el título. |
| `actions` | `React.ReactNode` |  | A la derecha del título. |
| `accent` | `boolean` | `false` | El título pequeño con la barra de acento de MetricCard, para las tarjetas de un tablero. |
| `testId` | `string` |  | `data-testid` de la tarjeta. |

### `InfoCardSkeleton`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `title, rows, children` | `string · number · ReactNode` |  | El título si se sabe, cuántas filas esperar o una silueta propia. |

### `Stat`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `label, children` | `string · ReactNode` |  | Una cifra pequeña con su nombre. |
| `icon, hint, tone` | `ReactNode · string · "positive" \| "warning" \| "negative"` |  | Un icono antes del nombre, con qué se compara y el color cuando la cifra es una noticia. |

## Cuándo usarlo

- Una sección de una ficha o de un tablero que junta varios datos bajo un título.

Es otra pieza si:

- Es una sola cifra → `metric-card`
- Es una gráfica → `chart-card`
- Está dentro de un cajón → `panel-box`

Trampas:

- `InfoCardSkeleton` no tiene `accent`: en un tablero, dibuja la espera dentro de la misma InfoCard.

## Guías

- Sí: Usa `accent` cuando la tarjeta comparte pantalla con MetricCard y gráficas.
- Sí: Pon el esqueleto con el mismo título que la tarjeta.
- No: No metas una InfoCard dentro de otra: el borde lo pone la pieza pequeña.
- No: No la uses en un cajón: ahí están PanelCard e InlineList.

Relacionados: panel-card, metric-card, skeleton

## Ejemplos

### Con una acción

La acción va a la derecha del título: un botón, una insignia.

```tsx
<InfoCard title="Su ritmo" actions={<Button size="sm" variant="outline">Ver detalle</Button>}>…</InfoCard>
```

### En un tablero

El título pequeño con la barra de acento, para leerse junto a las cifras y las gráficas.

```tsx
<InfoCard accent title="Su ritmo" description="Los últimos doce meses">…</InfoCard>
```

### Mientras carga

Si el título ya se sabe se pinta de verdad: solo espera el contenido y nada salta al llegar.

```tsx
<InfoCardSkeleton title="Su ritmo" rows={2} />
```
