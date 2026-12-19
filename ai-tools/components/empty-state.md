# EmptyState

La tarjeta punteada que ocupa el lugar de una lista vacía: una ilustración Glass, un título, una explicación breve y, si aplica, la acción que la llena. Reutiliza `Card` con borde discontinuo y fondo sutil.

Familia: Feedback · Doc: `/docs#/components/empty-state` · Fuente: `src/components/feedback/EmptyState.tsx`

```ts
import { EmptyState } from "@/components/feedback/EmptyState"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `variant` | `"default" \| "filtered" \| "inline"` | `"default"` | `default`: la pantalla o la sección entera está vacía (tarjeta e ilustración). `filtered`: nada pasa los filtros o la búsqueda; sin tarjeta. `inline`: un hueco dentro de una tarjeta, una línea con la acción al lado. |
| `title` | `string` |  | El titular del estado vacío. |
| `description` | `string` |  | Explicación breve de por qué está vacío o qué hacer. |
| `icon` | `IconName` |  | Concepto del registro de iconos (`file`, `search`, `calendar`…); se pinta como ilustración Glass sobre el título y se omite si no se pasa. |
| `iconTone` | `"brand" \| "violet" \| "blue" \| "green" \| "orange" \| "rose" \| "amber" \| "teal"` | `"brand"` | Tono del cristal. Por defecto `brand`, que sigue al tema. |
| `action` | `React.ReactNode` |  | Botón o grupo de botones bajo la descripción. |
| `className` | `string` |  | Clases extra sobre la `Card` (p. ej. para quitar el marco). |
| `...props` | `React.HTMLAttributes<HTMLDivElement>` |  | Cualquier atributo nativo del contenedor. |

## Cuándo usarlo

- Una lista o una sección no tiene nada que mostrar.

Es otra pieza si:

- Falló la carga → `alert`
- Todavía está cargando → `skeleton`

Trampas:

- Una tabla filtrada sin resultados no es una lista vacía: usa `variant="filtered"`.

## Guías

- Sí: Di qué está vacío y qué lo llenaría, en una o dos frases.
- Sí: Ofrece la acción que resuelve el vacío cuando el usuario puede hacerla desde aquí.
- Sí: Quita el marco con `className` si el contenedor ya dibuja uno.
- No: No metas más de dos acciones; el estado vacío no es un menú.

Relacionados: empty-state-action-button, table-shell, card, button

## Ejemplos

### Nada pasa los filtros

`variant="filtered"`: hay datos pero ninguno pasa los filtros. Sin tarjeta ni ilustración (la tabla ya está) y la acción es quitar los filtros.

```tsx
<EmptyState
  variant="filtered"
  title="Nadie cumple estos filtros."
  action={<Button size="sm" variant="outline" onClick={clearFilters}>Quitar filtros</Button>}
/>
```

### Un hueco dentro de una tarjeta

`variant="inline"`: una línea punteada con la acción al lado, para la sección vacía de una ficha o un panel.

```tsx
<EmptyState variant="inline" title="Nadie ha reportado nada." action={<Button size="sm" variant="ghost">Reportar actitud</Button>} />
```

### Sin acción

Cuando no hay nada que el usuario pueda hacer aquí, basta con explicar por qué está vacío.

```tsx
<EmptyState icon="file" title="Sin evaluaciones recibidas" description="Cuando tu líder envíe la evaluación aparecerá aquí." />
```

### Resultado de búsqueda vacío

El estado vacío reemplaza la lista y ofrece deshacer el filtro que la dejó sin resultados.

```tsx
const [query, setQuery] = React.useState("marketing");
const matches = items.filter((item) => item.toLowerCase().includes(query.toLowerCase()));

{matches.length === 0 && (
  <EmptyState
    icon="search"
    title={`Sin resultados para "${query}"`}
    description="Revisa la ortografía o prueba con otro término."
    action={<Button variant="outline" size="sm" onClick={() => setQuery("")}>Limpiar búsqueda</Button>}
  />
)}
```

### Dos formas de empezar

Dos `EmptyStateActionButton` con el mismo peso: crear a mano o dejar que la IA proponga.

```tsx
<EmptyState
  icon="file"
  title="Aún no hay objetivos"
  description="Empieza con uno propio o deja que la IA proponga a partir del rol."
  action={
    <div className="flex flex-wrap justify-center gap-2">
      <EmptyStateActionButton icon={<Plus className="size-4" />}>Crear objetivo</EmptyStateActionButton>
      <EmptyStateActionButton icon={<Sparkles className="size-4" />}>Sugerir con IA</EmptyStateActionButton>
    </div>
  }
/>
```

### Compacto dentro de un panel

Con `className` se quita el marco cuando el contenedor ya lo pone (es lo que hace TableShell).

```tsx
<EmptyState icon="file" title="Sin información" description="No se encontraron registros." className="border-none bg-transparent p-6 shadow-none" />
```
