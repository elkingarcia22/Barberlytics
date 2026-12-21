# SearchField (beta)

El buscador de un trozo de pantalla: la lista de un cajón, los servicios de una ficha, el cliente al crear una cita. Lleva lupa a la izquierda, lo escrito y, cuando hay algo, el botón que lo borra. Escape también lo borra antes de cerrar lo que lo contiene.

Familia: Navegación · Doc: `/docs#/components/search-field` · Fuente: `src/components/search/SearchField.tsx`

```ts
import { SearchField } from "@/components/search"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `value` | `string` |  | Lo escrito. Controlado. |
| `onChange` | `(value: string) => void` |  | Recibe el texto, no el evento. Al borrar recibe `""`. |
| `placeholder` | `string` |  | Qué se busca. También es el nombre accesible si no se pasa `aria-label`. |
| `size` | `"sm" \| "md"` | `"md"` | `sm` (32 px) en cajones, cabeceras de tabla y listas dentro de una tarjeta; `md` (40 px) junto a otros campos. |
| `clearLabel` | `string` | `"Borrar búsqueda"` | El nombre del botón que borra. |
| `onClear` | `() => void` |  | En un buscador que se despliega (el de la agenda): el botón está siempre y cierra en vez de solo borrar. Ponle `clearLabel="Cerrar"`. |
| `...props` | `React.InputHTMLAttributes<HTMLInputElement>` |  | Atributos del campo (`autoFocus`, `data-testid`…). Acepta `ref`. |

## Cuándo usarlo

- Se filtra una lista que ya se ve: los servicios de una ficha, los clientes de un cajón.

Es otra pieza si:

- Se busca en todo el producto → `global-search`
- La lista usa el bloque, que trae el suyo → `data-list-block`
- Se elige un valor → `searchable-select`

Trampas:

- Con `onClear` la cruz sale siempre, aunque no haya nada escrito, y borrar queda por tu cuenta.
- Escape borra primero: hace falta otro para cerrar el cajón que lo contiene.

## Guías

- Sí: Úsalo para filtrar una lista que ya se ve; los resultados cambian mientras se escribe.
- Sí: Di en el placeholder qué se busca: «Buscar servicio», no «Buscar…».
- No: No armes un buscador con `Input` y una lupa con `absolute`: es este.

Relacionados: global-search, input, data-list-block

## Ejemplos

### En un cajón

`size="sm"` (32 px), la altura de las cabeceras de tabla y de lo que va dentro de un cajón.

```tsx
<SearchField size="sm" value={query} onChange={setQuery} placeholder="Buscar servicio" />
```
