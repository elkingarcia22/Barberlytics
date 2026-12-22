# CoverHero en móvil

## Pieza web actual

`src/components/layout/CoverHero.tsx`. La portada de la reserva (`AgendaCover`): una foto de 192 px de
alto (224 en oscuro, 288 con `wide`), encuadrada al 15 % de arriba y algo más clara en modo claro. El
contenido sube 160 px sobre ella. `CoverTitle` pone el título en vidrio ahumado (`bg-black/30` con
desenfoque, radio 16) en claro, y con sombra de texto en oscuro. La foto es `aria-hidden`.

No hay versión nativa todavía. Está decidida en la ola G.

## Cómo lo resuelven otros

### Apple HIG · Image views
<https://developer.apple.com/design/human-interface-guidelines/image-views>
- Cuidado con el texto sobre la foto: que contraste, con sombra o una capa detrás.
- La imagen no se toca; si tiene que tocarse, va en un botón.

### Material 3 · Top app bar con imagen (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/TopAppBar.md>
- `CollapsingToolbarLayout` grande con la foto dentro y la barra transparente encima, que se pliega con
  el scroll (`exitUntilCollapsed`). La foto lleva `contentDescription`.

### Ant Design Mobile · Image
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/image/index.en.md>
- `placeholder` mientras carga, `fallback` si falla y `lazy`; el ajuste por defecto es `fill`.

## Decisión para Vaho

La matriz acierta: se transforma. La foto se estira al tirar hacia abajo y se pliega bajo la cabecera.

- **Medidas.** Web: 192, 224 en oscuro y 288 ancha. App: 192 pt más el área segura de arriba, porque la
  foto pasa por debajo de la barra de estado. El título va con margen de `p-page`.
- **Al tocar.** Web: no se toca; el contenido de encima sí. App: tirar hacia abajo estira la foto
  (Reanimated) y subir la pliega bajo la cabecera, que se vuelve opaca.
- **Estados.** Web: sin foto (queda el hueco), claro y oscuro. App: los mismos, más cargando con
  `placeholder` y «Reducir movimiento», que quita el estirón.
- **Disposición.** Web: foto arriba y la columna montada encima. App: la foto como cabecera del scroll,
  con la barra transparente encima y la pantalla debajo.
- **Lector.** Web: la foto es `aria-hidden` y el título es un encabezado. App: la foto es decorativa
  (`accessible={false}`) y el título lleva `role="header"`.
- **Solo en la app.** El estirón al tirar, el plegado bajo la cabecera y `expo-image` con caché.
- **Solo en la web.** `wide` para monitor, `columnClassName` y el vidrio con `backdrop-filter`. En la
  app el título va sobre un velo oscuro de degradado.

## Diferencias con la matriz

Ninguna en clase ni ola. Un ajuste a la ola G: en la app no copio el vidrio del título. Un velo de
degradado da el contraste que pide Apple sin desenfocar una foto en cada cuadro.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Es la pantalla entera, con su propio desplazamiento. No va dentro de otra lista.

## Dudas abiertas

- ¿`expo-blur` sobre la foto rinde en Android de gama baja? Sin medirlo, me quedo con el velo.
- La reserva es de la web hoy (`booking-flow`); la versión nativa solo llega si la reserva entra en la app.
