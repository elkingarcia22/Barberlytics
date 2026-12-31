# SidePanelShell (beta)

Un panel de trabajo que se abre al lado del contenido en vez de encima. Entra por la derecha y empuja la página, que se estrecha y sigue usable. Es el gesto del panel de Clipper, para tareas que se hacen mirando lo de atrás. Por ejemplo, el detalle de una cita con la agenda al lado, un cobro o un bloqueo. Tiene la misma anatomía y props que DrawerShell. Cae sola a una hoja que sube desde abajo cuando no hay sitio para dos columnas (celular y tablet). También cuando no hay shell alrededor, como en las ventanas de la reserva en línea.

Familia: Overlays · Doc: `/docs#/components/side-panel-shell` · Fuente: `src/components/overlays/SidePanelShell.tsx`

```ts
import { SidePanelShell } from "@/components/overlays"
```

## Props

### Abrir

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `open / onOpenChange` | `boolean / (open: boolean) => void` |  | Estado controlado del panel. Escape y la X llaman a `onOpenChange(false)`. |

### Contenido

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `title / description` | `string` |  | Cabecera; el título es también el nombre accesible del panel. |
| `leading` | `React.ReactNode` |  | Avatar o icono a la izquierda del título: quién o qué se abrió (el cliente de una cita, por ejemplo). |
| `headerActions` | `React.ReactNode` |  | Botones de icono en la cabecera, antes del cierre: terciarios (`ghost`, `icon-sm`) y con su tooltip. El panel de una cita pone aquí la actividad y Clipper. |
| `tabs` | `React.ReactNode` |  | Pestañas fijas bajo el título. No bajan con el contenido: siempre se puede cambiar. |
| `children` | `React.ReactNode` |  | Cuerpo con scroll propio. Solo se monta mientras está abierto. |
| `actions` | `React.ReactNode` |  | Botones del pie, alineados a la derecha. |
| `footer` | `React.ReactNode` |  | Pie completamente personalizado; reemplaza a `actions`. |
| `loading` | `boolean` | `false` | Mientras llega el contenido: la cabecera se queda y el cuerpo es el skeleton del panel. |

### Aspecto

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `size` | `"sm" … "full"` | `"md"` | Solo cuenta cuando cae a `DrawerShell`; al lado el ancho es fijo (460px, o 42% de la ventana), pegado al borde y separado de la página por una línea. |
| `showCloseButton` | `boolean` | `true` | Muestra la X de la cabecera. |
| `disablePadding` | `boolean` | `false` | Quita el padding del cuerpo. |

### En pantalla chica

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `compactAs` | `"fit" \| "full" \| "page"` | `"fit"` | Qué es bajo 1024 px. `fit`: hoja al alto de su contenido. `full`: hoja completa, para un formulario. `page`: pantalla con «Volver», para un detalle. |
| `compactCancelLabel` | `string` |  | Bajo 1024 px, el cierre es este texto («Cancelar») en vez de la X. Es de los formularios. El «Cancelar» del pie lleva `data-sheet-cancel` para que no salga dos veces. |
| `closeDisabled` | `boolean` | `false` | Bajo 1024 px, «Cancelar» no responde: se está guardando. |
| `confirmDiscard` | `boolean` | `false` | Hay algo escrito: bajo 1024 px, deslizar, tocar fuera o cancelar pregunta antes de cerrar. |
| `compactBack` | `() => void` |  | Bajo 1024 px, «Volver» de una página de dentro. Mientras está, reemplaza al cierre. |

## Cuándo usarlo

- La tarea necesita ver la página de atrás: una cita con la agenda al lado.

Es otra pieza si:

- La tarea pide toda la atención → `drawer-shell`
- Son uno o dos campos → `modal-shell`

Trampas:

- Por debajo de 1024 px, o sin el shell alrededor, se vuelve una hoja que tapa la página. Si es un detalle, usa `compactAs="page"`: ocupa la pantalla, con «Volver».

## Guías

- Sí: Úsalo cuando la tarea necesita ver la página de atrás: una agenda, una lista, un tablero.
- Sí: No cierres tú el panel anterior: abrir otro lo cierra solo, en toda la app.
- Sí: Compón el cuerpo con `DrawerSection`, igual que en un drawer.
- Sí: Envuelve la acción principal en `PanelFooter`: queda fija abajo, como pie, aunque viva dentro de una página del cuerpo.
- No: No pongas dentro confirmaciones destructivas: abre un `ConfirmDialog` encima.
- No: No fijes anchos propios: el panel decide cuánto le quita a la página.
- No: No dejes el botón principal al final del cuerpo con scroll: se pierde de vista.

Relacionados: drawer-shell, drawer-section, ai-agent-drawer, confirm-dialog

## Ejemplos

### Panel al lado

Mismo uso que `DrawerShell`: estado controlado, cabecera, cuerpo y pie.

```tsx
const [open, setOpen] = React.useState(false);

<SidePanelShell
  open={open}
  onOpenChange={setOpen}
  title="Martín Martínez"
  description="Jueves 1 de octubre"
  actions={<Button onClick={() => setOpen(false)}>Ingresar</Button>}
>
  …
</SidePanelShell>
```
