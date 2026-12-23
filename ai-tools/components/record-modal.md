# RecordModal

La ficha completa de un registro en un modal a pantalla completa, sobre su lista: se abre al hacer clic en una fila y se pasa al anterior o al siguiente con las flechas de la cabecera o con ← → del teclado, sin volver a la lista. Cabecera fija con avatar, nombre, acciones, «3 de 40» y la X; cuerpo con scroll. Si la pantalla usa la barra flotante, la barra se ancla abajo del modal.

Familia: Overlays · Doc: `/docs#/components/record-modal` · Fuente: `src/components/overlays/RecordModal.tsx`

```ts
import { RecordModal } from "@/components/overlays"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `ids` | `readonly string[]` |  | Los registros en el orden en que se ven en la lista, con sus filtros y su orden: las flechas los recorren. |
| `openId / onOpenChange` | `string \| null / (id: string \| null) => void` |  | El registro abierto; `null` cierra. Guárdalo en la URL (p. ej. `?ver=`) para que el enlace abra la misma ficha. |
| `title` | `string` |  | Nombre del registro; mientras carga, «Cargando…». |
| `titleLeading` | `ReactNode` |  | Antes del título: avatar o icono. |
| `description` | `string` |  | Una línea bajo el título: contacto, sucursal, rol. |
| `actions` | `ReactNode` |  | Botones de la cabecera, a la izquierda de las flechas. Sin envoltorio: la cabecera ya los separa. |
| `prevLabel / nextLabel` | `string` | `"Anterior" / "Siguiente"` | Nombre accesible de las flechas, con el sustantivo del registro: «Cliente anterior». |
| `children` | `ReactNode` |  | La ficha completa. |

## Cuándo usarlo

- Se abre la ficha completa desde su lista y se van a revisar varias seguidas.

Es otra pieza si:

- Es crear o editar algo corto → `drawer-shell`
- Hay que ver la lista mientras tanto → `side-panel-shell`

Trampas:

- Las flechas siguen `ids`: pásalos filtrados y ordenados como se ven, o saltará a registros que no están en pantalla.
- Bajo 1024 px es una pantalla: «Volver» y el «atrás» del teléfono regresan a la lista.

## Guías

- Sí: Úsalo para abrir la ficha completa de un registro desde su lista cuando la persona va a revisar varios seguidos (clientes, barberos, ausencias).
- Sí: Pon la ficha misma como `children`: la misma que en su página propia, para no tener dos versiones.
- Sí: Respeta la preferencia de acciones: barra flotante (`ShellRailSlot` en el cuerpo) o cabecera (`actions`).
- No: No pongas las flechas tú: ya vienen con el teclado, el «3 de 40» y los estados deshabilitados.
- No: No abras otro modal encima; un `ConfirmDialog` sí.

Relacionados: modal-shell, drawer-shell, data-list-block, action-rail-shell

## Ejemplos

### Con la barra flotante

Si la persona prefiere las acciones en la barra flotante (`useActionsPlacement()` = `rail`), no pases `actions`: pon la `ShellRailSlot` dentro del cuerpo y se ancla abajo del modal, no detrás del velo. Así se arma una ficha completa sobre una lista.

```tsx
const [placement] = useActionsPlacement();

<RecordModal ids={ids} openId={openId} onOpenChange={setOpenId} title={client.name}
  actions={placement === "inline" ? <ScreenHeaderActions actions={actions} moreLabel="Más" /> : undefined}
>
  <ClientProfile client={client} />
  {placement === "rail" && (
    <ShellRailSlot>
      <DataListActionRail actions={actions} selectedCount={0} onClearSelection={() => undefined} />
    </ShellRailSlot>
  )}
</RecordModal>
```
