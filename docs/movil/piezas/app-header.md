# AppHeader en móvil

## Pieza web actual

`src/components/app-shell/AppHeader.tsx`. La cabecera del marco: 56 px de alto, margen de 16 (24 desde
`sm`). A la izquierda el botón «Menú» de 32 (solo bajo `lg`) y el hueco de la pantalla; a la derecha la
búsqueda, Novedades (desde `md`), Ayuda y procesos (desde `sm`), la campana de 32 con punto de 8 y el
chip de la cuenta. Las notificaciones abren un popover de 340 px.

En la app es `screen-header`: la cabecera del sistema con título grande en iOS y barra pequeña en Android.

**Fallos de la web:** los botones de 32 px son `button` sueltos sin `data-slot` y no llegan a 44 con el
dedo. El popover de 340 deja 17 px por lado a 375. El `title="Menú"` va escrito a mano, sin `useT`.

## Cómo lo resuelven otros

### Apple HIG · Toolbars
<https://developer.apple.com/design/human-interface-guidelines/toolbars>
- En iOS solo lo más importante; lo demás, a un menú «Más». Título grande que se pliega al hacer scroll.
- Títulos de menos de 15 caracteres y nunca el nombre de la app.

### Material 3 · Top app bar (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/TopAppBar.md>
- Barra pequeña o flexible mediana y grande; se eleva al hacer scroll (`liftOnScroll`).

### Polaris · Top bar
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/deprecated/top-bar.mdx>
- Búsqueda y menú de usuario arriba; la navegación global no va en la barra.

### Ant Design Mobile · NavBar
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/nav-bar/index.en.md>
- Atrás, título y una zona derecha; 45 px de alto por defecto.

## Decisión para Vaho

La matriz acierta: la cabecera de la pila, con sus piezas repartidas.

- **Medidas.** Web: 56 de alto, botones de 32. App: la barra del sistema, con botones que se tocan en
  44 pt / 48 dp. El título lleva la letra del sistema con la familia de Vaho.
- **Al tocar.** Web: clic abre popovers y menús. App: la campana hace `push` a «Avisos»; el avatar abre
  la cuenta; la búsqueda baja en la barra o va a su pestaña.
- **Estados.** Web: popover abierto, avisos sin leer y cargando avisos. App: título grande o plegado,
  avisos sin leer en el icono y sin conexión. No hay popover.
- **Disposición.** Web: una fila con hueco central para la pantalla. App: atrás a la izquierda, título
  y como mucho dos iconos a la derecha. Ayuda y Novedades pasan a «Más».
- **Lector.** Web: `header` con `aria-label` en los botones y `aria-description` para los sin leer. App:
  la campana dice «Avisos, 3 sin leer»; el título es encabezado.
- **Solo en la app.** El título grande que se pliega y la cabecera que cambia en cada pantalla de la
  pila.
- **Solo en la web.** El hueco `onSlotRef`, el botón «Menú», el popover de avisos y Novedades.

## Diferencias con la matriz

Ninguna en clase ni ola. Para la web en pantalla chica: quitar el botón «Menú» (las pestañas ya navegan)
y que la campana abra la hoja inferior en vez del popover.

## Dudas abiertas

- Los 44 pt de la barra de iOS, los 64 dp de Material y los 17/34 pt del título vienen de memoria: no los vi en las páginas.
- ¿El chip de cuenta enseña la sucursal en texto en la app? La ola A lo deja abierto.
