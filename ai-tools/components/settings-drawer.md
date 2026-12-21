# SettingsDrawer (beta)

Configurar una pantalla sin salir de ella. Un borrador repartido en pestañas, cada regla en su página y un solo guardado al pie, que dice si falta guardar. SettingsIndex es la lista de reglas con lo que dice cada una hoy.

Familia: Bloques · Doc: `/docs#/components/settings-drawer` · Fuente: `src/components/blocks/SettingsDrawer.tsx`

```ts
import { SettingsDrawer, SettingsIndex } from "@/components/blocks"
```

## Props

### Abrir

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `open` | `boolean` |  | Si el cajón está abierto. |
| `onClose` | `() => void` |  | Al cerrar. Lo que no se guardó se olvida. |
| `size` | `DrawerShellProps["size"]` | `"3xl"` | El ancho del cajón. |

### Cabecera y pestañas

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `title` | `string` |  | Qué se configura. En SettingsIndex, el nombre del grupo. |
| `description` | `string` |  | Una línea bajo el título. |
| `tabs` | `TabItem[]` | `[]` | Los temas. Con uno solo no hay tira. |
| `tab / onTabChange` | `string / (id) => void` |  | La pestaña abierta y el cambio. |
| `page` | `{ title, onBack, content } \| null` |  | La regla abierta: ocupa el cajón y conserva el borrador. |

### Guardar

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `dirty` | `boolean` |  | Hay algo distinto de lo guardado. Sin cambios, el pie está apagado. |
| `valid` | `boolean` | `true` | Lo que hay se puede guardar. |
| `pending` | `boolean` | `false` | Se está guardando. |
| `onSave / onDiscard` | `() => void` |  | Guardar el borrador entero o volver a lo guardado. |
| `labels` | `{ dirty, clean, discard, save }` |  | Los cuatro textos del pie. |

### Estados

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `loading` | `boolean` | `false` | La silueta, sin pie. |
| `error` | `string` |  | Por qué no se pudo traer. Sin pie. |

### Contenido y pruebas

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `children` | `ReactNode` |  | Lo de la pestaña abierta. |
| `testId` | `string` |  | `data-testid` del cuerpo. El pie usa el mismo con `-discard` y `-save`. |

### SettingsDrawerSection y fila

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `hint` | `string` |  | De SettingsIndex: una línea bajo el nombre del grupo. |
| `badge` | `string` |  | De SettingsIndex: cuántas están activas. |
| `items` | `{ id, icon, tone?, title, summary, off?, testId? }[]` |  | De SettingsIndex: las reglas. `summary` es lo que dicen hoy. |
| `onOpen` | `(id: string) => void` |  | De SettingsIndex: al tocar una regla. |

## Cuándo usarlo

- Varias reglas de una misma pantalla que se revisan y se guardan juntas.

Es otra pieza si:

- Crear o cambiar una sola cosa → `form-drawer`
- Los controles de cada ajuste → `settings`
- Los ajustes de toda la barbería → `module-shell`

Trampas:

- No guarda el borrador por ti: es un estado de quien lo usa.
- Cerrar con cambios no pregunta: los olvida. El pie ya lo venía diciendo.

## Guías

- Sí: Escribe el resumen como lo diría alguien del negocio: «Un mensaje 3 días antes».
- No: No metas dentro un botón de guardar por regla.

Relacionados: settings, form-drawer, panel-subpage, drawer-shell

## Ejemplos

### Configurar seguimiento

Abre una regla, cámbiala y vuelve: el pie avisa de que falta guardar.

```tsx
<SettingsDrawer
  open={open}
  onClose={cerrar}
  title="Configurar seguimiento"
  tabs={TABS}
  tab={tab}
  onTabChange={setTab}
  page={regla && { title: regla.title, onBack: volver, content: <Regla borrador={borrador} onChange={setBorrador} /> }}
  dirty={cambio}
  valid={valido}
  pending={guardar.isPending}
  onSave={() => guardar.mutate(borrador)}
  onDiscard={() => setBorrador(guardado)}
  labels={{ dirty: "Hay cambios sin guardar", clean: "Todo guardado", discard: "Descartar", save: "Guardar" }}
>
  <SettingsIndex title="Momentos" badge="2 de 3 activos" items={reglas} onOpen={abrir} />
</SettingsDrawer>
```
