# PageHeader

El encabezado de nivel superior de una pantalla: breadcrumbs, título h1 con descripción, acciones primarias a la derecha y una fila de metadatos. Úsalo una vez por página, justo debajo del header de la app, para que todas las vistas abran igual.

Familia: Utilidades · Doc: `/docs#/components/page-header` · Fuente: `src/components/utility/PageHeader.tsx`

```ts
import { PageHeader } from "@/components/utility"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `title` | `React.ReactNode` |  | Título de la página (h1). Acepta nodos para añadir badges o iconos. Por debajo de 1024px, dentro del marco, un título de texto sube a la cabecera. |
| `description` | `string` |  | Subtítulo en color muted bajo el título. En escritorio va en una línea y lo que no cabe sale en un tooltip; por debajo de 1024px salta de línea y se lee entera. |
| `phoneDescription` | `string \| false` |  | La descripción por debajo de 1024px: otra más corta o ninguna (`false`). Sin ella, la misma. |
| `breadcrumbs` | `React.ReactNode` |  | Fila superior de navegación contextual. |
| `actions` | `React.ReactNode` |  | Acciones alineadas a la derecha; en móvil pasan debajo del título. |
| `meta` | `React.ReactNode` |  | Fila inferior de metadatos con gap de 16px y texto en 14px muted. |
| `...props` | `Omit<React.HTMLAttributes<HTMLDivElement>, "title">` |  | Atributos del contenedor. |
| `extras` | `React.ReactNode` |  | Lo que acompaña a las acciones en todas las pantallas (el agente de IA). Por defecto, lo que provea el layout; `null` lo quita. |

## Cuándo usarlo

- Una pantalla empieza y necesita su título, sus acciones y sus migas.

Es otra pieza si:

- Es una parte de la pantalla → `section-header`
- Es la cabecera fija de la aplicación → `app-header`

## Guías

- Sí: Un solo PageHeader por pantalla, con una sola acción primaria.
- Sí: Usa los breadcrumbs cuando la página está a dos o más niveles de profundidad.
- Sí: Reserva `meta` para datos que cambian (contadores, fechas, estado).
- Sí: Escribe una descripción corta: en escritorio va en una sola línea y lo que no cabe solo se lee en el tooltip.
- No: No lo uses dentro de drawers o tarjetas: para secciones internas está SectionHeader.
- No: No pongas más de tres acciones; agrupa el resto en un menú.

Relacionados: section-header, tag, badge, button, breadcrumbs

## Ejemplos

### Completo, con estado en el título

El título acepta nodos: aquí lleva un Badge que cambia al publicar.

```tsx
<PageHeader
  breadcrumbs={<Breadcrumbs items={["Servicios", "Corte y barba"]} />}
  title={
    <span className="flex items-center gap-2">
      Corte y barba
      <Badge variant={published ? "default" : "neutral"}>{published ? "Publicado" : "Borrador"}</Badge>
    </span>
  }
  description="45 min · $ 45.000. Lo hacen Daniela y Andrés."
  actions={
    <>
      <Button variant="outline" size="sm">Vista previa</Button>
      <Button size="sm" onClick={togglePublished}>{published ? "Ocultar" : "Publicar"}</Button>
    </>
  }
  meta={
    <>
      <span className="inline-flex items-center gap-1.5"><Users className="size-4" /> 2 barberos</span>
      <span className="inline-flex items-center gap-1.5"><CalendarDays className="size-4" /> Cambió hace 2 días</span>
    </>
  }
/>
```

### Solo título

Para listados y pantallas de índice basta con el título y una acción.

```tsx
<PageHeader title="Citas" actions={<Button size="sm"><Plus /> Nueva cita</Button>} />
```

### Metadatos con Tags

```tsx
<PageHeader
  title="Cierre de mes"
  description="Ventas y gastos por sucursal."
  meta={
    <>
      <Tag label="Diciembre 2026" />
      <Tag label="Centro" tone="info" />
      <Tag label="Solo lectura" tone="warning" />
    </>
  }
/>
```
