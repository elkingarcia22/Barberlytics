# FilterTiles (beta)

Las fichas que reparten una lista y la filtran de un toque: por categoría, por estado o por rol, cada una con cuántos hay.

Familia: Bloques · Doc: `/docs#/components/filter-tiles` · Fuente: `src/components/blocks/FilterTiles.tsx`

```ts
import { FilterTiles } from "@/components/blocks"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `title` | `string` |  | Por qué se reparte la lista: «Categorías», «Estado». |
| `label` | `string` |  | Qué hace el grupo, para el lector de pantalla: «Filtrar el catálogo por categoría». |
| `hint` | `string` |  | Qué se está viendo con la ficha elegida, en una línea junto al título. |
| `actions` | `ReactNode` |  | A la derecha del título: un botón que vale para lo filtrado, como «Descargar». |
| `items` | `FilterTile[]` |  | En orden: `{ value, label, count?, icon? }`. La primera es la que quita el filtro. Vacía mientras carga, si aún no se saben. |
| `value` | `string` |  | La ficha elegida. Siempre hay una. |
| `onChange` | `(value: string) => void` |  | Al tocar otra. Guarda el filtro en la URL. |
| `loading` | `boolean` | `false` | Los nombres que ya se saben, con el recuento en silueta. Sin nombres, seis siluetas. |
| `className` | `string` |  | Clases de la sección, como `mb-section`. |
| `testId` | `string` |  | Identificador para pruebas (`data-testid`). El del contexto es el mismo con `-hint`. |

## Cuándo usarlo

- Una lista se reparte en pocos grupos y cuántos hay en cada uno ya dice algo.
- Es el primer filtro que todos usan.

Es otra pieza si:

- Varios filtros a la vez → `filter-panel`
- Dos o tres opciones cortas, sin recuento → `segmented-control`
- Cambiar de pantalla, no de filas → `module-shell`
- Elegir una opción en un formulario → `option-tile`

Trampas:

- No filtra: dice qué se tocó. Las filas las filtra quien lo usa.
- Los recuentos son del total, no de lo ya filtrado: si cambian al tocar, nadie sabe cuántos hay.

## Guías

- Sí: Deja siempre la ficha que enseña todo, y de primera.
- Sí: Esconde los grupos vacíos, salvo el que está elegido.
- No: No pases de ocho: con más, es un selector en la cabecera de la tabla.

Relacionados: option-tile, data-list-block, filter-panel, segmented-control

## Ejemplos

### Encima de su lista

Toca una categoría: la lista y la línea de contexto cambian con ella.

```tsx
const [categoria, setCategoria] = useUrlState("categoria", "todas");

<FilterTiles
  title="Categorías"
  label="Filtrar el catálogo por categoría"
  hint={descripcionDe(categoria)}
  items={fichas}
  value={categoria}
  onChange={setCategoria}
/>
<DataListBlock rows={deLaCategoria} … />
```

### Con los nombres ya sabidos

Los estados no vienen del servidor: se leen mientras llegan los recuentos.

```tsx
<FilterTiles
  loading
  title="Estado"
  label="Filtrar las cuentas por estado"
  items={[{ value: "todas", label: "Todas" }, { value: "pagada", label: "Pagada" }, { value: "pendiente", label: "Por cobrar" }]}
  value="todas"
  onChange={setEstado}
/>
```
