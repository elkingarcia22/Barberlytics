# ConfirmDialog

El diálogo de confirmación del sistema sobre `AlertDialog`: título, aviso, cancelar y confirmar, con variante destructiva y estado de carga. Suma un tercer botón opcional y una confirmación escrita para acciones irreversibles. En modo controlado no se cierra solo: la pantalla que lo usa pone `open` en false cuando la operación termina.

Familia: Overlays · Doc: `/docs#/components/confirm-dialog` · Fuente: `src/components/overlays/ConfirmDialog.tsx`

```ts
import { ConfirmDialog } from "@/components/overlays"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `open / onOpenChange` | `boolean / (open: boolean) => void` |  | Estado controlado. Recomendado siempre: el diálogo no se cierra solo tras `onConfirm`. |
| `trigger` | `React.ReactNode` |  | Elemento que abre el diálogo; se envuelve con `asChild`. |
| `title` | `string` |  | Pregunta o acción a confirmar. |
| `description` | `string` |  | Consecuencia de la acción, en una frase. |
| `variant` | `"default" \| "warning" \| "destructive"` | `"default"` | `destructive` pinta el título y el botón de confirmar en rojo. |
| `confirmLabel / cancelLabel` | `string` | `"Confirmar" / "Cancelar"` | Textos de los botones. |
| `confirmationText` | `string` |  | Si se indica, hay que escribirlo exactamente para habilitar confirmar. |
| `onConfirm / onCancel` | `() => void` |  | Callbacks de cada botón. `onConfirm` evita el cierre automático. |
| `loading` | `boolean` | `false` | Muestra el spinner en confirmar y bloquea todos los botones. |
| `disabled` | `boolean` | `false` | Bloquea los botones sin spinner. |
| `secondaryLabel / secondaryVariant / onSecondary` | `string / "default" \| "destructive" \| "outline" / () => void` |  | Tercer botón entre cancelar y confirmar. |
| `className` | `string` |  | Clases para el contenido del diálogo. |

## Cuándo usarlo

- La acción no se puede deshacer o afecta a otros, y hay que decidir antes.

Es otra pieza si:

- Se puede deshacer: hazlo y ofrece «Deshacer» → `thema-toaster`
- Solo informa → `alert`
- Hay que llenar algo → `modal-shell`

Trampas:

- En el teléfono, si se abre desde una hoja, la pregunta sale en el pie de esa hoja y no como otra ventana encima. No hay que pedirlo.
- En el teléfono, los dos botones van iguales y en una línea. Se apilan si un texto no cabe: deja el verbo y quita el resto.
- En modo controlado no se cierra solo: pon `open` en false cuando la operación termine.

## Guías

- Sí: Nombra la acción en el botón («Borrar», «Archivar»), nunca «Aceptar».
- Sí: Usa `confirmationText` solo para borrados irreversibles con nombre propio.

Relacionados: alert-dialog, modal-shell, drawer-shell, button

## Ejemplos

### Con carga asíncrona

`loading` bloquea los botones y muestra el spinner; el diálogo se cierra cuando el consumidor lo decide.

```tsx
const [open, setOpen] = React.useState(false);
const [loading, setLoading] = React.useState(false);

<ConfirmDialog
  open={open}
  onOpenChange={(next) => { if (!loading) setOpen(next); }}
  trigger={<Button variant="outline"><Archive /> Archivar campaña</Button>}
  title="¿Archivar la campaña?"
  description="Deja de salir en la lista activa."
  confirmLabel="Archivar"
  loading={loading}
  onConfirm={async () => {
    setLoading(true);
    await archive();
    setLoading(false);
    setOpen(false);
  }}
/>
```

### Confirmación escrita

Con `confirmationText` el botón queda deshabilitado hasta que se escribe el texto exacto. Para borrados con nombre.

```tsx
<ConfirmDialog
  open={open}
  onOpenChange={setOpen}
  trigger={<Button variant="destructive"><Trash2 /> Borrar sucursal</Button>}
  variant="destructive"
  title="¿Borrar la Sucursal Norte?"
  description="Se borran su horario y sus 3 sillas."
  confirmationText="Sucursal Norte"
  confirmLabel="Borrar sucursal"
  onConfirm={() => { remove(); setOpen(false); }}
/>
```

### Tres botones

El tercer botón va entre cancelar y confirmar; aquí una salida destructiva junto a un «Guardar y salir» primario.

```tsx
<ConfirmDialog
  open={open}
  onOpenChange={setOpen}
  trigger={<Button variant="outline">Salir del editor</Button>}
  variant="warning"
  title="Tienes cambios sin guardar"
  cancelLabel="Seguir aquí"
  secondaryLabel="Salir sin guardar"
  secondaryVariant="destructive"
  onSecondary={() => { discard(); setOpen(false); }}
  confirmLabel="Guardar y salir"
  onConfirm={() => { save(); setOpen(false); }}
/>
```

## Con datos reales

### Borrar y esperar la respuesta

El diálogo se queda mientras se borra. Si falla, sigue abierto para intentarlo de nuevo.

- `loading` bloquea los botones; `onOpenChange` tampoco deja cerrar con Escape a mitad.
- Se cierra en `onSuccess`, no al pulsar: confirmar no es lo mismo que haberlo hecho.
- Si se puede deshacer, no preguntes: hazlo y ofrece «Deshacer».

```tsx
const [open, setOpen] = React.useState(false);

const remove = useMutation({
  mutationFn: deleteCoupon,
  onSuccess: () => {
    setOpen(false);
    toast.success("Cupón borrado");
  },
  onError: toastError,
});

<ConfirmDialog
  open={open}
  onOpenChange={(next) => !remove.isPending && setOpen(next)}
  variant="destructive"
  title="¿Borrar el cupón BARBA20?"
  description="Quien lo tenga guardado ya no podrá usarlo. No se puede deshacer."
  confirmLabel="Borrar"
  loading={remove.isPending}
  onConfirm={() => remove.mutate(coupon.id)}
/>
```
