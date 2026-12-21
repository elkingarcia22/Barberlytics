# ModuleShell (beta)

El marco de las pantallas de un módulo. Pone las migas en la cabecera de la aplicación, el título con su línea y las acciones. Suma una pestaña por pantalla y el aviso de quien no tiene permiso.

Familia: Bloques · Doc: `/docs#/components/module-shell` · Fuente: `src/components/blocks/ModuleShell.tsx`

```ts
import { ModuleShell } from "@/components/blocks"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `breadcrumbs` | `BreadcrumbItem[]` |  | El camino hasta aquí. Un texto es donde se está; `{ label, onClick }` lleva a ese nivel. |
| `title` | `ReactNode` |  | El nombre del módulo o del registro. Sin él no hay cabecera, solo migas. |
| `description` | `string` |  | Una línea: para qué sirve o cómo va. |
| `leading` | `ReactNode` |  | La foto o el icono antes del título, en una ficha. |
| `meta` | `ReactNode` |  | Datos sueltos bajo el título: «8 barberos», «6 trabajan hoy». |
| `actions` | `ReactNode` |  | A la derecha del título. No salen si `forbidden` trae texto. |
| `tabs` | `TabItem[]` | `[]` | Las pantallas del módulo. Con una sola no se pinta la tira. |
| `tab` | `string` |  | La pestaña abierta. Sin ella, la primera. |
| `onTabChange` | `(id: string) => void` |  | Al tocar otra pestaña. Lo normal es navegar a su ruta. |
| `forbidden` | `string` |  | Por qué no se puede ver. Sustituye a las pestañas y al contenido. |
| `className` | `string` |  | Clases del contenedor. |
| `children` | `ReactNode` |  | La pantalla de la pestaña abierta. |

## Cuándo usarlo

- Una pantalla del producto, sola o con hermanas en pestañas.
- La ficha de un registro que ocupa la página entera.

Es otra pieza si:

- Solo un título, en una página que no es de un módulo → `page-header`
- Vistas de una misma lista → `data-list-block`
- Ver un registro sin dejar la lista → `drawer-shell`

Trampas:

- No navega: `onTabChange` dice qué se tocó y quien lo monta cambia la ruta.
- Las migas salen en la cabecera de la aplicación. Fuera del marco (una prueba suelta) no se ven.

## Guías

- Sí: Pasa los filtros comunes de una pestaña a otra al navegar.
- Sí: Haz un componente por módulo (`Customers2Shell`) que fije migas, título y pestañas.
- No: No pongas más de cinco pestañas: revisa si dos son la misma pantalla con otro filtro.

Relacionados: page-header, thema-tabs, breadcrumbs, metric-row

## Ejemplos

### Un módulo con tres pantallas

Cambia de pestaña. La acción solo está donde sirve.

```tsx
<ModuleShell
  breadcrumbs={["Clientes"]}
  title="Clientes"
  description="Quién viene, quién dejó de venir y a quién llamar."
  tabs={TABS}
  tab={tab}
  onTabChange={(id) => navigate(RUTAS[id])}
  actions={tab === "lista" && <Button>Crear cliente</Button>}
>
  <Pantalla />
</ModuleShell>
```

### Mientras llega el nombre

Sin título solo salen las migas. Al llegar los datos entra la cabecera completa.

```tsx
<QueryBoundary
  query={detalle}
  loading={<ModuleShell breadcrumbs={migas("…")}><SkeletonDetail /></ModuleShell>}
>
  {(data) => <ModuleShell breadcrumbs={migas(data.name)} title={data.name}>…</ModuleShell>}
</QueryBoundary>
```
