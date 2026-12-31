# DrawerShell

El panel lateral del producto sobre `Sheet`: cabecera con título, cuerpo con scroll propio y pie con acciones, en once tamaños y desde cualquier lado. Admite modo no modal y recorte del velo para convivir con paneles externos como el de Clipper.

Familia: Overlays · Doc: `/docs#/components/drawer-shell` · Fuente: `src/components/overlays/DrawerShell.tsx`

```ts
import { DrawerShell } from "@/components/overlays"
```

## Props

### Abrir

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `open / onOpenChange` | `boolean / (open: boolean) => void` |  | Estado controlado del panel. |
| `trigger` | `React.ReactNode` |  | Elemento que abre el drawer (`asChild`). |
| `modal` | `boolean` | `true` | En `false` el fondo sigue vivo (para convivir con un panel externo); el velo se sigue dibujando. |
| `onInteractOutside` | `(e: Event) => void` |  | Intercepta el clic fuera; llama a `e.preventDefault()` para no cerrar. |
| `onOpenAutoFocus` | `(e: Event) => void` |  | Dónde cae el foco al abrir. Cancélalo si lo primero es un buscador: en un celular sube el teclado y tapa la lista. |

### Contenido

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `title / description` | `string` |  | Cabecera con borde inferior; si ambos faltan, no se pinta. |
| `leading` | `React.ReactNode` |  | Avatar o icono a la izquierda del título: quién o qué se abrió (el cliente de una cita, por ejemplo). |
| `headerActions` | `React.ReactNode` |  | Botones de icono en la cabecera, antes del cierre: solo navegación o vistas del propio panel (anterior / siguiente, la actividad de una cita). Son terciarios (`ghost`, `icon-sm`) y llevan su tooltip. Las acciones sobre lo abierto van en el pie. |
| `tabs` | `React.ReactNode` |  | Pestañas fijas bajo el título. No bajan con el contenido: siempre se puede cambiar. |
| `children` | `React.ReactNode` |  | Cuerpo con scroll propio y `scrollbar-gutter: stable`. |
| `actions` | `React.ReactNode` |  | Botones del pie, en un `SheetFooter` con borde superior. |
| `footer` | `React.ReactNode` |  | Pie completamente personalizado; reemplaza a `actions`. |
| `loading` | `boolean` | `false` | Mientras llega el contenido: la cabecera se queda y el cuerpo es el skeleton del panel. |

### Aspecto

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `side` | `"left" \| "right" \| "top" \| "bottom"` | `"right"` | Lado desde el que entra. |
| `size` | `"sm" … "7xl" \| "full"` | `"md"` | Ancho máximo en `sm+` (de 384px a 1280px o completo). No aplica a top/bottom. |
| `showCloseButton` | `boolean` | `true` | Muestra la X en la esquina. |
| `disablePadding / disableScrollbarGutter` | `boolean` | `false` | Quitan el padding del cuerpo o la reserva de la barra de scroll. |
| `overlayClassName / overlayStyle` | `string / CSSProperties` |  | Recortan o animan el velo. |
| `contentStyle` | `CSSProperties` |  | Estilo en línea del cajón, para sincronizar su movimiento con otro panel. |

### En pantalla chica

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `compactAs` | `"fit" \| "full" \| "page"` | `"fit"` | Qué es bajo 1024 px. `fit`: hoja al alto de su contenido. `full`: hoja completa, para un formulario. `page`: pantalla con «Volver», para un detalle. |
| `compactCancelLabel` | `string` |  | Bajo 1024 px, el cierre es este texto («Cancelar») en vez de la X. Es de los formularios. El «Cancelar» del pie lleva `data-sheet-cancel` para que no salga dos veces. |
| `closeDisabled` | `boolean` | `false` | Bajo 1024 px, «Cancelar» no responde: se está guardando. |
| `confirmDiscard` | `boolean` | `false` | Hay algo escrito: bajo 1024 px, deslizar, tocar fuera o cancelar pregunta antes de cerrar. |
| `compactBack` | `() => void` |  | Bajo 1024 px, «Volver» de una página de dentro. Mientras está, reemplaza al cierre. |

## Cuándo usarlo

- Se crea o edita un registro, o se mira su detalle, sin salir de la pantalla.

Es otra pieza si:

- Son uno o dos campos → `modal-shell`
- Hay que seguir viendo y usando lo de atrás → `side-panel-shell`
- Se revisan varios registros seguidos → `record-modal`
- Explica una cifra o una gráfica → `detail-drawer`
- Es una confirmación → `confirm-dialog`

Trampas:

- Bajo 1024 px es una hoja. Di con `compactAs` qué es: `full` si se llena, `page` si solo se mira. Las dos primeras suben; `page` y las páginas de `compactBack` entran de lado.
- Bajo 1024 px, otro cajón abierto desde este lo reemplaza, entra de lado y trae «Volver». Solo el menú sale encima: dura un toque.
- El «atrás» del teléfono cierra la ventana de encima, con la pregunta de `confirmDiscard` si hay algo escrito. Con `compactBack` vuelve un paso; con `closeDisabled` no cierra. Ya viene puesto: no agregues entradas al historial.
- Al abrir, el foco va a lo primero enfocable: si es un buscador, en el celular sube el teclado. Se cambia con `onOpenAutoFocus`.
- Dentro de un marco (la reserva, un widget) se abre en la ventana si no lo envuelves en `PortalContainerProvider`.

## Guías

- Sí: En el teléfono, un solo botón principal en una línea. Si el texto no cabe, acórtalo.
- Sí: En el teléfono, un aviso va en el cuerpo, no entre los botones del pie.
- Sí: En una lista dentro de la hoja, el nombre se lleva el ancho. La cifra baja a la segunda línea; editar y borrar van en el «⋮».
- Sí: Al formulario ponle `compactCancelLabel` y `confirmDiscard`: «Cancelar» queda arriba a la derecha y no se pierde lo escrito.
- Sí: Compón el cuerpo con `DrawerSection` para que todos los paneles se lean igual.
- Sí: Las acciones van en el pie, en una fila alineada a la derecha. Primero el «⋮» con lo demás, luego las secundarias como `outline` y la primaria al final.
- Sí: El cierre es un botón secundario (`secondary`, `icon-sm`) y lo pone el drawer: no lo cambies.
- Sí: Usa `lg` o más solo para vistas de detalle con varias columnas.
- No: No apagues `modal` salvo para convivir con un panel fuera del portal.
- No: No pongas un menú de acciones («⋮») en la cabecera: la cabecera es quién o qué se abrió, y navegación (anterior / siguiente) si hace falta.

Relacionados: sheet, drawer-section, modal-shell, confirm-dialog

## Ejemplos

### Formulario con acciones

`actions` va al pie con fondo atenuado; ambos botones cierran desde el estado del padre.

```tsx
const [open, setOpen] = React.useState(false);

<DrawerShell
  open={open}
  onOpenChange={setOpen}
  trigger={<Button>Nuevo cliente</Button>}
  title="Nuevo cliente"
  description="Con el celular ya puede reservar."
  actions={<>
    <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
    <Button onClick={() => { create(); setOpen(false); }}>Crear cliente</Button>
  </>}
>
  <Field label="Nombre" />
  <Field label="Responsable" />
</DrawerShell>
```

### Con DrawerSection

Un drawer de detalle: fondo sutil y tarjetas apiladas, cada una con su tono.

```tsx
<DrawerShell open={open} onOpenChange={setOpen} trigger={<Button variant="outline">Ver detalle</Button>} size="lg" title="…" className="bg-surface-subtle">
  <div className="space-y-3">
    <DrawerSection icon={Wallet} tone="brand" title="Lo que gana" hint="…">…</DrawerSection>
    <DrawerSection icon={Users} tone="neutral" title="Equipo" hint="…" badge="3">…</DrawerSection>
  </div>
</DrawerShell>
```

### Hoja inferior

`side="bottom"` para una lista corta de opciones en móvil; elegir una cierra la hoja.

```tsx
<DrawerShell open={open} onOpenChange={setOpen} trigger={<Button variant="outline"><Filter /> Ordenar</Button>} side="bottom" title="Ordenar por">
  {options.map((option) => (
    <button onClick={() => { setSort(option); setOpen(false); }}>{option}</button>
  ))}
</DrawerShell>
```
