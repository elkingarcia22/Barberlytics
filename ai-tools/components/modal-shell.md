# ModalShell

El modal centrado del producto sobre `Dialog`: cabecera con título y descripción, cuerpo y un pie con acciones o completamente propio. Cuatro tamaños para tareas cortas que no justifican un drawer.

Familia: Overlays · Doc: `/docs#/components/modal-shell` · Fuente: `src/components/overlays/ModalShell.tsx`

```ts
import { ModalShell } from "@/components/overlays"
```

## Props

### Abrir

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `open / onOpenChange` | `boolean / (open: boolean) => void` |  | Estado controlado del modal. |
| `trigger` | `React.ReactNode` |  | Elemento que abre el modal (`asChild`). |

### Contenido

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `title / description` | `string` |  | Cabecera; si ambos faltan, no se pinta. |
| `titleLeading` | `ReactNode` |  | Algo antes del título, como el avatar de la persona de la ficha. |
| `headerActions` | `ReactNode` |  | Controles a la derecha del título, como las acciones de una ficha y anterior / siguiente. Solo con título; en `full` bajan debajo del título por debajo de `md`. |
| `children` | `React.ReactNode` |  | Cuerpo del modal. |
| `actions` | `React.ReactNode` |  | Botones del pie, en un `DialogFooter` alineado a la derecha. |
| `footer` | `React.ReactNode` |  | Pie completamente personalizado; reemplaza a `actions`. |

### Aspecto

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `size` | `"sm" \| "md" \| "lg" \| "xl" \| "full"` | `"md"` | Ancho máximo en `sm+`: 384, 448, 512 o 576px. `full` ocupa casi toda la ventana, con la cabecera fija y el cuerpo con su propio scroll. Sirve para una ficha completa que se recorre sin salir de la lista (Clientes 2). |
| `scroll` | `"body" \| "content"` | `"body"` | Solo en `full`: se desplaza todo el cuerpo, o el cuerpo queda fijo y el contenido reparte su propio scroll. |
| `showCloseButton` | `boolean` | `true` | Muestra la X en la esquina. |
| `showCloseButton (full)` | `boolean` | `true` | En `full` la X no va en la esquina: va al final de los controles de la cabecera, con su mismo tamaño y estilo. |
| `barra flotante (full)` | `ShellRailSlot` |  | En `full` el modal es una pantalla: una `ShellRailSlot` dentro de él (la barra de acciones) se ancla abajo del modal. La del marco queda detrás del velo. |
| `className` | `string` |  | Clases para el contenido del diálogo. |

### En pantalla chica

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `compactCancelLabel` | `string` |  | Bajo 1024 px, el cierre es este texto («Cancelar») en vez de la X. Es de los formularios. El «Cancelar» del pie lleva `data-sheet-cancel` para que no salga dos veces. |
| `closeDisabled` | `boolean` | `false` | Bajo 1024 px, «Cancelar» no responde: se está guardando. |
| `confirmDiscard` | `boolean` | `false` | Hay algo escrito: bajo 1024 px, deslizar, tocar fuera o cancelar pregunta antes de cerrar. |

## Cuándo usarlo

- Una tarea de uno o dos campos que pide atención un momento.

Es otra pieza si:

- Tiene más de dos campos o secciones → `drawer-shell`
- Confirma algo destructivo → `confirm-dialog`
- Es la ficha completa de un registro → `record-modal`
- Depende de un botón y cabe junto a él → `popover`

Trampas:

- Bajo 1024 px es una hoja al alto de su contenido, pegada abajo. Se cierra deslizando la cabecera.
- Con `size="full"`, bajo 1024 px es una pantalla de borde a borde con «Volver». No le pongas tu propio alto ni ancho.
- El «atrás» del teléfono la cierra, como Escape. No agregues entradas al historial para lograrlo.

## Guías

- Sí: Úsalo para tareas de uno o dos campos; si crece, pásate a `DrawerShell`.
- Sí: Pon `autoFocus` en el primer campo cuando el modal es de edición.
- Sí: Siempre un título: es lo que anuncia el lector de pantalla.
- Sí: Dentro de un `PortalContainerProvider` el modal se centra en ese contenedor, no en la ventana (ver `DrawerShell`).
- No: No apiles modales; abre un `ConfirmDialog` encima si hace falta, nunca otro `ModalShell`.

Relacionados: dialog, record-modal, drawer-shell, confirm-dialog, button

## Ejemplos

### Edición corta

Un campo y dos acciones. El borrador se reinicia al abrir y se aplica solo al guardar.

```tsx
const [open, setOpen] = React.useState(false);
const [draft, setDraft] = React.useState(name);

<ModalShell
  open={open}
  onOpenChange={(next) => { if (next) setDraft(name); setOpen(next); }}
  trigger={<Button variant="outline">Renombrar</Button>}
  title="Renombrar plantilla"
  description="El nombre se muestra en el catálogo de plantillas."
  actions={<>
    <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
    <Button disabled={!draft.trim()} onClick={() => { setName(draft); setOpen(false); }}>Guardar</Button>
  </>}
>
  <Input value={draft} onChange={(e) => setDraft(e.target.value)} autoFocus />
</ModalShell>
```

### Pie personalizado

`footer` reemplaza a `actions` para poner algo a la izquierda, como copiar un enlace.

```tsx
<ModalShell
  open={open}
  onOpenChange={setOpen}
  trigger={<Button variant="outline"><Share2 /> Compartir</Button>}
  size="lg"
  title="Compartir reporte"
  footer={
    <div className="-mx-4 -mb-4 flex items-center justify-between rounded-b-xl border-t bg-muted/40 p-4">
      <Button variant="link" size="sm"><Link2 /> Copiar enlace</Button>
      <Button onClick={() => setOpen(false)}>Listo</Button>
    </div>
  }
>
  …
</ModalShell>
```

### Solo información

Sin acciones ni descripción: título, texto y la X para cerrar.

```tsx
<ModalShell open={open} onOpenChange={setOpen} trigger={<Button variant="ghost">¿Cómo se calcula?</Button>} size="sm" title="Índice de avance">
  <p>Es el promedio ponderado del cumplimiento de cada resultado clave…</p>
</ModalShell>
```
