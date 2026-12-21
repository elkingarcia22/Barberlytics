# DashboardSection (beta)

Un grupo de gráficas que responden la misma pregunta. Lleva su título liviano, su control si lo tiene y la rejilla de doce columnas (DashboardGrid), que en el celular es una.

Familia: Bloques · Doc: `/docs#/components/dashboard-section` · Fuente: `src/components/blocks/DashboardSection.tsx`

```ts
import { DashboardGrid, DashboardSection } from "@/components/blocks"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `title` | `string` |  | La pregunta que responde el grupo. Es también su nombre para el lector de pantalla. |
| `description` | `string` |  | Una línea, si el título no basta. |
| `actions` | `ReactNode` |  | A la derecha del título: el filtro o el enlace que vale para todo el grupo. |
| `id` | `string` |  | Para llegar con un enlace (`#ritmo`). |
| `loading` | `boolean` | `false` | De DashboardGrid: lo de dentro son siluetas y se anuncia una sola vez. |
| `className` | `string` |  | Clases de la sección o de la rejilla. |
| `testId` | `string` |  | Identificador para pruebas (`data-testid`) de la sección o de la rejilla. |
| `children` | `ReactNode` |  | La rejilla, una tabla o una sola pieza. En la rejilla, tarjetas con `lg:col-span-*`. |

## Cuándo usarlo

- Un tablero con más de un grupo de gráficas.
- Repartir tarjetas en una pantalla de datos.

Es otra pieza si:

- Solo cifras → `metric-row`
- Un bloque de datos con su borde → `info-card`
- Una gráfica → `chart-card`
- Un título dentro de un formulario → `form-section`

Trampas:

- Las doce columnas empiezan en 1024 px. Por debajo, todo va en una.
- DashboardGrid no reparte sola: una tarjeta sin `lg:col-span-*` ocupa una columna de doce.

## Guías

- Sí: Pon primero la sección que decide algo hoy.
- Sí: Envuelve cada gráfica en `min-w-0` para que se encoja.
- No: No abras una sección para una sola gráfica que ya trae su título.

Relacionados: metric-row, chart-card, info-card, section-header

## Ejemplos

### Cifras y un grupo

El control de la sección cambia sus dos gráficas.

```tsx
<MetricRow label="Cómo va la clientela" items={cifras} />
<DashboardSection title="Qué piden" description="Los servicios y por dónde llegan" actions={<SegmentedControl … />}>
  <DashboardGrid>
    <div className="min-w-0 lg:col-span-7"><BarList … /></div>
    <div className="min-w-0 lg:col-span-5"><CompositionDonut … /></div>
  </DashboardGrid>
</DashboardSection>
```
