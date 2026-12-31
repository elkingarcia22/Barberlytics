# SettingsDrawer en móvil

## Pieza web actual

`src/components/blocks/SettingsDrawer.tsx`. Un `DrawerShell` lateral de 768 px (`size="3xl"`) con
pestañas (`ThemaTabs`) y un borrador que se guarda todo junto. El pie dice «Hay cambios sin guardar» o
«Todo guardado» (`role="status"`) y lleva «Descartar» y «Guardar», botones de 32 px apagados sin
cambios. Cada regla se abre como página del mismo cajón (`page`), desde un `SettingsIndex`: filas
`ListItem` con icono, resumen de una línea y flecha. Bajo 1024 px el cajón cae a la hoja de abajo.

## Cómo lo resuelven otros

### Apple HIG · Modality
<https://developer.apple.com/design/human-interface-guidelines/modality>
- Un modal se cierra con un botón arriba o deslizando. Si cerrar pierde lo escrito, explica y da salida
  con una hoja de acciones que incluye guardar.

### Apple HIG · Settings
<https://developer.apple.com/design/human-interface-guidelines/settings>
- Pocos ajustes y con buenos valores por defecto. Lo que se cambia a menudo va junto a su tarea.

### Android · Settings pattern (Material)
<https://developer.android.com/design/ui/mobile/guides/patterns/settings>
- Resumen en lista con la etiqueta y el estado en segunda línea; grupos con encabezado; subpantallas
  cuyo título repite la etiqueta de la fila.

### Material 3 · Dialogs (pantalla completa)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Dialog.md>
- El diálogo a pantalla completa es para tareas de varios pasos y lleva cerrar arriba y una acción de
  texto.

### Polaris · Contextual save bar
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/deprecated/contextual-save-bar.mdx>
- Con cambios sin guardar aparece «Unsaved changes» con «Save» y «Discard»; guarda todo junto.

## Decisión para Vaho

Se mantiene el borrador con un solo «Guardar». En la app no hay cajón: es un modal con su pila.

- **Medidas.** Filas de regla de 56 pt con icono de 32, título de 17 y resumen de 15. «Guardar» va a lo
  ancho, de 44 pt (48 dp en Android). «Cancelar» es texto en la cabecera, con blanco de 44.
- **Al tocar.** Tocar una regla hace `push` a su página; volver es el gesto del sistema. Con cambios,
  deslizar para cerrar se bloquea y «Cancelar» abre la hoja «Descartar cambios».
- **Estados.** Cargando con skeleton, error al traer, todo guardado, con cambios, no válido y guardando.
  La app suma teclado abierto y guardado bien con vibración.
- **Disposición.** iOS: hoja grande con la pila dentro. Android: modal a pantalla completa. Pestañas
  como segmentado bajo la cabecera, hasta cinco; las reglas en lista agrupada.
- **Lector.** Web: `role="status"` dice el estado del borrador y las pestañas son `tablist`. App: el
  estado se anuncia al cambiar y cada regla se lee «Avisar a los 45 días, activa, botón».
- **Solo en la app.** Bloquear el cierre con cambios, la hoja «Descartar cambios», el háptico `success`
  y «Guardar» encima del teclado.
- **Solo en la web.** `size`, el botón «Descartar» visible en el pie y la página de regla dentro del
  mismo cajón.

## Diferencias con la matriz

Ninguna en clase, ola ni esfuerzo. Matiz: «Descartar» deja de ser un botón del pie y pasa a «Cancelar»
de la cabecera, que pregunta. Así el pie tiene un solo botón principal, como pide la ola G.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Se usa con `useSettingsDrawer(props)`, que devuelve la función que abre. El borrador sigue en la pantalla.
- Descartar se pregunta con la hoja de acciones del sistema, igual que en `FormSheet` (30 dic 2026; antes era una alerta).
- Guardar no cierra: el pie pasa a «Todo guardado».

## Dudas abiertas

- ¿Guardado al momento, como en Ajustes del teléfono? Recomiendo el borrador: así lo entiende la web.
- Con más de cinco pestañas, ¿lista de secciones en vez de segmentado?
