# Hoja de acciones (action-sheet) en móvil

## Pieza web actual

No hay pieza web con este nombre. Por debajo de 1024 px la web sigue abriendo `DropdownMenu` anclado al
botón: filas de `py-1.5` con letra de 14, que con dedo crecen a 44 px por la regla de `pointer: coarse`
de `globals.css`. La ola G propone `<DropdownMenuContent compact="action-sheet">`, que aún no existe.

En la app ya existe (`apps/mobile/src/vaho/overlays/ActionSheetProvider.tsx`), imperativa con
`useActionSheet().show({ title, message, options })`. iOS: `ActionSheetIOS` del sistema. Android:
`ModalBottomSheet` de Compose con una fila por acción. Web de Expo: una hoja simple con filas de 48.

## Cómo lo resuelven otros

### Apple HIG · Action sheets
<https://developer.apple.com/design/human-interface-guidelines/action-sheets>
- Para elecciones ligadas a una acción que la persona empezó. La destructiva arriba y con su estilo;
  «Cancelar» abajo. Título de una línea, mensaje solo si hace falta, y que no haga scroll.

### Material 3 · Bottom sheet (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/BottomSheet.md>
- Material no tiene hoja de acciones aparte: usa la hoja modal, que bloquea el resto y se cierra
  tocando fuera. Ancho máximo de 640 dp.

### Material 3 · Bottom sheets (Compose)
<https://developer.android.com/develop/ui/compose/components/bottom-sheets>
- `ModalBottomSheet` con `onDismissRequest`; se quita de la composición al ocultarla.

### Ant Design Mobile · ActionSheet
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/action-sheet/index.en.md>
- Acciones con `danger`, `bold`, `disabled` y `description`; `cancelText`; `ActionSheet.show()`
  imperativo y `safeArea` por defecto.

## Decisión para Vaho

- **Medidas.** iOS y Android, las del sistema. La web chica, filas de 48 px con letra de 17 sobre la hoja
  inferior, `rounded-t-2xl` y «Cancelar» aparte abajo.
- **Al tocar.** Un toque elige y cierra. Tocar fuera, deslizar o «atrás» de Android cancelan. Si hay
  destructiva, vibra «aviso» al abrir.
- **Estados.** Abierta, con título, con mensaje, con destructiva y con opción apagada. Hoy la apagada se
  quita; debería verse atenuada con su motivo en `message`.
- **Disposición.** Desde abajo, a lo ancho, con «Cancelar» al final. En iPad, globo anclado al botón.
- **Lector.** Web: hoy `menu` con `menuitem`. App: cada fila es un botón con su verbo; la destructiva se
  dice con la palabra, no con el rojo.
- **Solo en la app.** La hoja del sistema, el háptico de aviso y el color del tema en iOS.
- **Solo en la web.** El menú anclado con atajos de teclado y submenús, que en el teléfono no existen.

## Diferencias con la matriz

Ninguna en clase ni ola. Sí en `WEB_COMPACTA`: dice «Igual, hecha con la hoja inferior», pero la web no
la tiene. Hasta que exista `compact="action-sheet"`, la web chica usa el menú anclado.

## Fallos vistos

- App: las opciones con `disabled` desaparecen en lugar de verse apagadas, y no hay iPad con ancla.
- App en Android: no pinta «Cancelar»; se cierra con atrás o tocando fuera. Es lo de Material, pero
  difiere de la decisión de la ola A («Cancelar abajo»).
- App: el háptico tras elegir debería ser el del resultado (ola A); hoy solo vibra al abrir con
  destructiva.
- Web: no hay hoja de acciones por debajo de 1024 px.

## Dudas abiertas

- Apple no da un número máximo de acciones en iOS (el de cuatro es de watchOS). Vaho avisa a partir de
  seis, como decidió la ola A, sin una guía que lo respalde.
- ¿Iconos en las filas de Android?
