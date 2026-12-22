# AdminShell en móvil

## Pieza web actual

`src/components/app-shell/AdminShell.tsx`. El marco de la app: menú lateral de 240 px (o rail de 64),
cabecera de 56, la pantalla con margen de 16 (32 desde `lg`) y el ancho del contenido (`narrow` 720,
`normal` 1140, `wide` 1600). Bajo 1024 px pinta `ThemaMobileTabBar` abajo, de 64 px más el área segura;
«Más» abre el menú lateral como cajón.

En la app no es un componente: es el `_layout.tsx` de `(tabs)` con `NativeTabs` por rol y una pila por
pestaña.

**Fallos de la web:** bajo 1024 px conviven el botón «Menú» de la cabecera y «Más» abajo, y los dos abren
lo mismo. El cajón no cierra con Escape ni atrapa el foco. La barra de pestañas tiene
`aria-label="Mobile navigation"`, en inglés.

## Cómo lo resuelven otros

### Apple HIG · Tab bars
<https://developer.apple.com/design/human-interface-guidelines/tab-bars>
- La barra navega, no hace acciones. Siempre visible salvo bajo un modal. Evita «Más»: esconde lo que
  hay dentro.

### Material 3 · Navigation bar (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/BottomNavigation.md>
- De tres a cinco destinos con icono y texto. En M3 Expressive mide 64 dp de alto.

### Expo Router · Native tabs
<https://docs.expo.dev/router/advanced/native-tabs/>
- Android admite cinco pestañas como máximo. Tocar la activa vuelve a la raíz y sube al principio.

### Polaris · Frame
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/deprecated/frame.mdx>
- El marco guarda la navegación, la barra de arriba y los avisos; en pantalla chica la navegación se abre
  desde la barra de arriba.

## Decisión para Vaho

La matriz acierta: pestañas nativas y pila de pantallas, sin menú lateral.

- **Medidas.** Web: menú de 240, cabecera de 56, pestañas de 64. App: las barras del sistema, con el
  área segura que pone el sistema. El margen de pantalla es `p-page`.
- **Al tocar.** Web: clic en el menú y Atrás del navegador. App: tocar una pestaña, volver con el gesto
  del borde y tocar la pestaña activa para subir a la raíz.
- **Estados.** Web: menú abierto, plegado y cajón abierto. App: sin sesión, cambiando de rol, sin
  conexión y «Ver como». No hay menú plegado.
- **Disposición.** Web: menú, columna y panel de trabajo en fila. App: cabecera, pantalla y pestañas
  apiladas; los paneles son pantallas de la pila o hojas.
- **Lector.** Web: `header`, `nav`, `main` y `footer` como regiones. App: el orden es cabecera,
  contenido y pestañas, y cada pestaña dice si está seleccionada.
- **Solo en la app.** Volver a la raíz tocando la pestaña y el gesto atrás de Android, que en una pestaña
  que no es la primera vuelve a la primera.
- **Solo en la web.** `contentWidth`, el pie legal, el vapor de fondo y los tres slots del marco.

## Diferencias con la matriz

Ninguna en clase, ola ni esfuerzo. Dos ajustes a la web en pantalla chica: quitar el botón «Menú» de la
cabecera, y que «Más» abra una lista como la de la app y no el cajón lateral.

## Dudas abiertas

- Apple pide evitar «Más». Vaho lo necesita porque cada rol tiene más de cinco destinos. ¿Cuáles van fuera?
- La altura de las barras del sistema en iOS no la vi en ninguna página; la pone el sistema.
