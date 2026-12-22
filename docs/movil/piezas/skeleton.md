# Skeleton en móvil

## Pieza web actual

`src/components/ui/skeleton.tsx`: un `div` con la clase `.skeleton` y `rounded-md`, oculto al lector.
El brillo es un solo barrido para toda la pantalla (gradiente fijo a la ventana, 1,8 s) y entra tarde,
tras `--skeleton-delay`. Con «Reducir movimiento», quieto. Las piezas enteras están en el kit de
`@/components/feedback` (`SkeletonTable`, `SkeletonChart`…).

En la app existe: `apps/mobile/src/vaho/feedback/Skeleton.tsx`. Alto de 14 por defecto, `circle` para
avatares y `SkeletonRow` (avatar de 40 y dos líneas). Late con la opacidad (900 ms, hasta 0,45).

## Cómo lo resuelven otros

### Apple HIG · Loading
<https://developer.apple.com/design/human-interface-guidelines/loading>
- Muestra algo cuanto antes: texto, gráficos o animaciones de relleno que luego se sustituyen.

### Material 3 · Progress indicators (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/ProgressIndicator.md>
- Material no tiene skeleton. Para la espera ofrece indicadores lineales y circulares, también ondulados.

### Fluent 2 iOS · Shimmer
<https://fluent2.microsoft.design/components/ios/core/shimmer/usage>
- Para esperas de más de un segundo, con la forma del contenido. Quieto con «Reducir movimiento».
- Pide una etiqueta de «animando» para que VoiceOver sepa que algo pasa.

### Atlassian · Skeleton
<https://atlassian.design/components/skeleton/usage>
- Del tamaño del contenido para que la página no salte. Sin brillo en esperas cortas ni en listas densas.

### Polaris · Skeleton page
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/feedback-indicators/skeleton-page.mdx>
- Lo que no cambia (el título) va escrito; lo que llega, en skeleton.

## Decisión para Vaho

La matriz acierta: igual. Misma forma y misma regla: todo late a la vez.

- **Medidas.** Las del contenido que sustituye, en las dos. Web: `rounded-md` y el alto que le des. App:
  14 pt por defecto, `rounded-md` y avatar de 40 en `SkeletonRow`.
- **Al tocar.** No aplica en ninguna: el skeleton no se toca, solo ocupa el sitio.
- **Estados.** Web: entrando, barriendo y quieto. App: latiendo y quieto; no hay entrada tardía.
- **Disposición.** La forma de la pantalla que llega. En la app, sobre todo filas de lista.
- **Lector.** Web: `aria-hidden`; la región avisa «Cargando». App: oculto al lector y la pantalla anuncia «Cargando».
- **Solo en la app.** `circle` y `SkeletonRow`, la fila de lista hecha.
- **Solo en la web.** El barrido único de la pantalla y el kit de piezas enteras.

## Diferencias con la matriz

Clase y ola bien. Choca con la ola B: decidió un solo barrido por pantalla y prohibió el pulso, y el
código late. Propongo quedarnos con el pulso, pero con un solo valor por pantalla para que todo lata a
la vez. Medir la posición de cada bloque para el barrido cuesta mucho en listas largas, y Atlassian
desaconseja el brillo en listas densas.

## Dudas abiertas

- Hoy cada bloque arranca su pulso al montarse: dos bloques que llegan tarde no van a la par.
- ¿La app suma la entrada tardía de la web para no parpadear en cargas cortas?
