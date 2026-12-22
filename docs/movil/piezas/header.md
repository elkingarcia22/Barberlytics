# Header en móvil

## Pieza web actual

`src/components/layout/Header.tsx`. Una cabecera de 80 px de alto y margen de 32: migas, título de 24
extranegrita y descripción de 12 a la izquierda; un buscador de 256 × 40 y una campana de 40 a la
derecha. Es una maqueta: cero usos en el producto, que monta `AppHeader`.

**Fallos de la web:** el buscador es un `div` con texto, no un campo: no se enfoca ni se escribe. Dice
«Buscar en Barberlytics...» con tres puntos. La campana no tiene nombre para el lector y su punto rojo
no se explica.

## Cómo lo resuelven otros

### Apple HIG · Toolbars
<https://developer.apple.com/design/human-interface-guidelines/toolbars>
- En iOS, título grande que se pliega y pocas acciones; el resto en «Más».

### Material 3 · Top app bar (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/TopAppBar.md>
- Barra pequeña, o mediana y grande flexibles que se pliegan con el scroll.

### Polaris · Top bar
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/deprecated/top-bar.mdx>
- El buscador dice «Search», nunca con puntos suspensivos.

## Decisión para Vaho

La matriz acierta: solo web. La app usa `screen-header`, la cabecera del sistema.

- **Medidas.** Web: 80 de alto y campana de 40. App: no la pinta; la barra del sistema pone su alto y
  sus botones se tocan en 44 pt / 48 dp.
- **Al tocar.** Web: la campana se pulsa y no hace nada; el buscador no responde. App: la cabecera del
  sistema tiene atrás, búsqueda y acciones de verdad.
- **Estados.** Web: ninguno; es fija. App: `screen-header` pasa de título grande a plegado al hacer
  scroll.
- **Disposición.** Web: una fila a lo ancho, con migas encima del título. App: atrás y título; las migas
  no existen porque la pila ya recuerda el camino.
- **Lector.** Web: `header` con `h1`, pero la campana no tiene nombre. App: el título es encabezado y
  cada botón lleva `accessibilityLabel`.
- **Solo en la app.** No existe la pieza: la cabecera es del sistema.
- **Solo en la web.** Las migas, el buscador de mentira y la descripción bajo el título.

## Diferencias con la matriz

Ninguna en clase. `WEB_COMPACTA` dice «la cabecera compacta de pantalla», pero con cero usos no hay nada
que compactar. Propongo retirarla de la web.

## Dudas abiertas

- ¿Algún producto fuera de Barberlytics la usa? Si no, va a `RETIRED` en `changes.ts`.
