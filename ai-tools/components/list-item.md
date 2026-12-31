# ListItem

Fila de lista con `leading` (avatar, icono o IconTile), título, descripción, `meta` a la derecha y acciones. Con `href` u `onClick` la fila entera se vuelve clicable sin anidar controles: las acciones quedan fuera del área del enlace. `ListItemGroup` apila las filas con espacio entre ellas; cada una lleva su propio borde y radio.

Familia: Datos · Doc: `/docs#/components/list-item` · Fuente: `src/components/data-display/ListItem.tsx`

```ts
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem"
```

## Props

### `ListItem`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `leading` | `React.ReactNode` |  | Avatar, icono o IconTile a la izquierda, con 12px hasta el texto. |
| `title` | `React.ReactNode` |  | Una línea que se corta con «…»; hasta dos por debajo de 1024 px. |
| `description` | `React.ReactNode` |  | Línea secundaria, 4px bajo el título. |
| `meta` | `React.ReactNode` |  | Un dato corto a la derecha, como la cifra o la hora, con dígitos tabulares. El estado va en `badge`. |
| `badge` | `React.ReactNode` |  | El estado de la fila. En escritorio va antes de `meta`; por debajo de 1024 px baja a la línea del detalle, para que el nombre se lea entero. |
| `footer` | `React.ReactNode` |  | Un dato corto al pie de la tarjeta, frente al estado: la sucursal o la ocupación. Solo sale en el teléfono y con `records`. |
| `actions` | `React.ReactNode` |  | Botones a la derecha. Quedan fuera del área clicable. |
| `href` | `string` |  | Convierte la fila en un `<a>` estirado. |
| `onClick` | `React.MouseEventHandler` |  | Convierte la fila en un `<button>` (o se añade al `<a>` si hay `href`). |
| `selected` | `boolean` | `false` | Tinte primario y barra a la izquierda; `aria-pressed` / `aria-current` en el control. |
| `size` | `"sm" \| "default"` | `"default"` | Alto de ~40px o ~56px. |
| `ListItemGroup` | `React.HTMLAttributes<"div">` |  | Contenedor con `role="list"` que apila las filas con espacio entre ellas (cada fila trae su propio borde y radio `xl`). No pone padding lateral: las tarjetas llegan hasta donde llegue su contenedor. |

### `ListItemGroup`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `records` | `boolean` | `false` | Por debajo de 1024 px, una tarjeta por fila con el estado al pie. Para lo que se abre, como un cliente o una cuenta; no para opciones ni menús. |
| `plain` | `boolean` | `false` | En escritorio, filas sin borde, para una lista dentro de una tarjeta o un panel. Por debajo de 1024 px no cambia nada. |

## Cuándo usarlo

- Una lista corta de registros con avatar o icono, dos líneas y poco más.

Es otra pieza si:

- Hay más de tres datos por fila → `data-list-block`
- La fila se elige → `selectable-row`
- Es un ajuste con su control → `settings`
- Lleva a otra pantalla o panel → `nav-row`

## Guías

- Sí: Elige una convención de `leading` por lista: todos avatares o todos IconTile.
- Sí: Usa `meta` para un dato corto, `badge` para el estado y `actions` para dos iconos como máximo.
- Sí: Da a los botones de `actions` un `aria-label` que incluya el nombre de la fila.
- No: No uses `records` en un menú, un selector o unos ajustes: juntos en un bloque se comparan mejor.
- No: No pongas una insignia en `meta` ni en `actions`: en el teléfono no baja y aprieta el nombre.
- No: No metas un enlace dentro de `title` si la fila ya es clicable.
- No: No combines `selected` con `href` salvo para marcar la ruta actual.

Relacionados: icon-tile, avatar, status-badge, table-shell

## Ejemplos

### Elegir de una lista

Filas clicables con `onClick` y `selected`: la fila activa recibe un tinte primario y una barra a la izquierda.

```tsx
<ListItemGroup>
  {services.map((service) => (
    <ListItem
      key={service.id}
      leading={<IconTile icon={<Scissors />} tone={service.tone} />}
      title={service.title}
      description={service.description}
      meta={service.price}
      selected={selected === service.id}
      onClick={() => setSelected(service.id)}
    />
  ))}
</ListItemGroup>
```

### Con acciones y estado

Los botones de `actions` se renderizan fuera del enlace estirado: la fila navega y los iconos actúan cada uno por su lado. El estado va en `badge`: en el teléfono baja a la línea del detalle.

```tsx
<ListItem
  href="#/clientes/andres-gomez"
  leading={<Avatar><AvatarFallback>AG</AvatarFallback></Avatar>}
  title="Andrés Gómez"
  description="10:30 a. m."
  badge={<StatusBadge status="active" label="Confirmada" />}
  actions={
    <>
      <Button variant="ghost" size="icon-xs" aria-label="Editar"><Pencil /></Button>
      <Button variant="ghost" size="icon-xs" aria-label="Más opciones"><EllipsisVertical /></Button>
    </>
  }
/>
```

### Estática, sin grupo

Sin `href` ni `onClick` la fila no tiene hover ni foco. Fuera de `ListItemGroup` no lleva `role="listitem"`, así puede vivir dentro de una tarjeta.

```tsx
<ListItem
  leading={<IconTile icon={<Users />} tone="neutral" />}
  title="Equipo del Centro"
  description="8 barberos"
  meta="Hoy"
/>
```

### Tamaño sm con chevron

Filas de 40px para menús y paneles laterales; un ChevronRight en `actions` indica navegación.

```tsx
<ListItem size="sm" href="…" title="Sus citas" meta="12" actions={<ChevronRight className="size-4 text-text-muted" />} />
```

### Como cuerpo de un marco

En la vista de lista de una tabla las filas ocupan todo el ancho. El marco se descarga: sin fondo ni borde bajo la cabecera. Cada fila conserva su borde, que la separa de la siguiente. El grupo no pone padding lateral, así las tarjetas llegan de lado a lado.

```tsx
<TableShell title="Metas" surface="header">
  <ListItemGroup className="py-2">
    <ListItem title="Meta de diciembre" description="Ventas · 3 barberos" meta="68 %" onClick={…} />
    <ListItem title="Clientes nuevos" description="Mes · 10 por semana" meta="30 %" onClick={…} />
  </ListItemGroup>
</TableShell>
```
