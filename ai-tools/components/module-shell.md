# ModuleShell (beta)

El marco de las pantallas de un módulo. Pone las migas en la cabecera de la aplicación, el título con su línea y las acciones. Suma una pestaña por pantalla y el aviso de quien no tiene permiso.

Familia: Bloques · Doc: `/docs#/components/module-shell` · Fuente: `src/components/blocks/ModuleShell.tsx`

```ts
import { ModuleShell } from "@/components/blocks"
```

## Props

### `ModuleShell`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `phoneDescription` | `string \| false` |  | La línea por debajo de 1024 px: otra más corta o ninguna (`false`). Sin ella, la misma. |
| `back` | `boolean` |  | En el teléfono, «Atrás» hacia la miga anterior. Sale solo si no hay pestañas; una pantalla de adentro que sí las tiene lo pide. |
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

### `PageActions`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `actions` | `{ id, label, icon, onSelect, primary?, quiet?, textOnly?, disabled?, blockedReason?, testId? }[]` |  | Las acciones de la pantalla. La `primary` es el botón lleno y, en el teléfono, cierra la fila, a la derecha; las demás van en «⋮». |
| `isBlocked` | `boolean` | `false` | Un panel tomó la pantalla: en el teléfono la fila se queda quieta debajo. |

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

- Sí: Pasa las acciones con `PageActions`: sueltas, en el teléfono se apilan bajo el título.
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

### Sus acciones, también en el teléfono

PageActions recibe una lista. En escritorio son botones; por debajo de 1024 px, una fila dentro de la pantalla: la principal en su icono, a la derecha, y el resto en «⋮».

```tsx
<ModuleShell
  title="Horas de trabajo"
  phoneDescription={false}
  back
  actions={
    <PageActions
      actions={[
        { id: "copy", label: "Copiar semana anterior", icon: <ThemaIcon name="copy" />, onSelect: copiar },
        { id: "new", label: "Nuevo horario", icon: <ThemaIcon name="plus" />, primary: true, onSelect: crear },
      ]}
    />
  }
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
