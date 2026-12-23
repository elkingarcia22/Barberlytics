# ThemaToaster

El contenedor de toasts de Sonner con los ajustes Vaho: apilados arriba a la derecha, por debajo del header, sin colores saturados y con botón de cierre. Se monta una sola vez a nivel de app (esta documentación ya lo hace); desde cualquier pantalla solo se llama a `toast()` de `sonner`.

Familia: Avisos · Doc: `/docs#/components/thema-toaster` · Fuente: `src/components/feedback/ThemaToaster.tsx`

```ts
import { ThemaToaster } from "@/components/feedback/ThemaToaster"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `topOffset` | `number` | `76` | Distancia en px desde el borde superior a la pila de toasts; libra el header de la app. |
| `id` | `string` |  | Contenedor propio: solo recibe los toasts enviados con ese toasterId (y el de la app deja de pintarlos). Lo usa la reserva en línea para que sus avisos salgan dentro de su marco. |
| `position` | `"top-right" \| "top-center" \| …` | `"top-right"` | Dónde se apila. La reserva usa top-center en celular, tablet y widget. |
| `className` | `string` |  | Clases extra sobre el contenedor de Sonner. |
| `style` | `React.CSSProperties` |  | Estilos inline sobre el contenedor. |

## Cuándo usarlo

- Se confirma algo que acaba de pasar, o se ofrece deshacerlo.

Es otra pieza si:

- El mensaje debe quedarse a la vista → `alert`
- Es el error de un campo → `field`
- Hay que decidir antes de seguir → `confirm-dialog`

Trampas:

- Un segundo Toaster sin `id` pinta cada aviso dos veces.

## Guías

- Sí: Monta `<ThemaToaster />` una sola vez, en el root de la app.
- Sí: Usa `toast.success` para confirmar lo que acaba de pasar y `toast.error` para lo que falló.
- Sí: Añade `action` cuando quien lo lee pueda deshacer o ir al resultado.
- No: No uses el toast como única señal de un formulario: el error va junto al campo; el toast solo lo repite al intentar seguir.
- No: No uses `richColors`: el sistema mantiene el fondo sobrio y colorea solo icono y borde.

Relacionados: alert, button, alert-dialog

## Ejemplos

### Tipos

Cada tipo trae su icono semántico y un borde teñido muy leve; el fondo es siempre el del popover.

```tsx
toast("Recordatorio enviado", { description: "Santiago Pérez lo recibirá por SMS." });
toast.success("Cita agendada", { description: "Mateo Rojas · jueves 10:00 a. m. con Daniela." });
toast.info("Hay una versión nueva de la reserva");
toast.warning("La caja cierra en 15 minutos");
toast.error("No se pudo cobrar", { description: "La tarjeta fue rechazada. Prueba otro medio." });
```

### Con acción y descripción

Una acción para deshacer o ir al detalle; la descripción aporta el dato concreto.

```tsx
toast("Cita cancelada", {
  description: "Andrés Gómez, mañana a las 10:30",
  action: { label: "Deshacer", onClick: () => restore() },
});
```

### Cargando y resolver

Un toast de carga se actualiza en sitio pasando su `id` a la siguiente llamada.

```tsx
const id = toast.loading("Exportando la nómina…", { description: "Puede tardar unos segundos." });
// …cuando termina:
toast.success("Nómina lista", { id, description: "Se descargó nomina-diciembre.xlsx" });
```

### Con promesa

`toast.promise` encadena los tres estados sin gestionar el id a mano.

```tsx
toast.promise(saveChanges(), {
  loading: "Guardando…",
  success: "Cambios guardados",
  error: "No se pudo guardar",
});
```
