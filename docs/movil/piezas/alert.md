# Alert en móvil

## Pieza web actual

`src/components/ui/alert.tsx`. Caja con borde, radio de 8 (`rounded-lg`), relleno de 16 y letra de 14.
Cinco variantes: `default`, `info`, `success`, `warning` y `destructive`. Icono de 16 a la izquierda.
`AlertAction` va arriba a la derecha (`absolute top-4 right-4`) y reserva 72 px de relleno. Siempre lleva
`role="alert"`.

En la app: `apps/mobile/src/vaho/feedback/Alert.tsx`. Radio de 12, relleno de 16, título en `semibold`
de 17 y texto `muted` de 15. Cuatro tonos (`info`, `positive`, `warning`, `negative`), sin `default`. La
acción va debajo del texto. También lleva `role="alert"`.

## Cómo lo resuelven otros

### Apple HIG · Feedback
<https://developer.apple.com/design/human-interface-guidelines/feedback>
- El estado se muestra de forma pasiva y no solo con color. Solo interrumpe lo que puede hacer daño.

### Material 3 · Snackbar (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Snackbar.md>
- En la documentación de Android no hay aviso que se quede. El *snackbar* es breve, abajo, y se va solo o deslizando.
- Por eso el aviso fijo de Vaho no sale de Material: el pasajero es `toast`, el que se queda es `Alert`.

### Polaris · Banner
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/feedback-indicators/banner.mdx>
- Lo crítico primero y con cómo se resuelve. Se puede cerrar, salvo que lleve algo obligatorio.

### Ant Design Mobile · NoticeBar
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/notice-bar/index.en.md>
- Aviso de página con `color` por tono, `wrap` para varias líneas y `extra` para la acción.

## Decisión para Vaho

La matriz acierta: el mismo aviso en línea.

- **Medidas.** Web: radio de 8, relleno de 16, letra de 14 e icono de 16. App: radio de 12, relleno de
  16, título de 17 y texto de 15.
- **Al tocar.** Web: el aviso no se toca; su acción es un botón con clic o teclado. App: tampoco; la
  acción es un `Button` `sm` que se toca en 44.
- **Estados.** Web: cinco variantes, con `default` neutro. App: cuatro tonos y ningún neutro.
- **Disposición.** Web: la acción arriba a la derecha. App: la acción debajo del texto, para que el título
  respire en 375.
- **Lector.** Web: `role="alert"` siempre, aunque esté desde que carga. App: `role="alert"`, y el tono va
  también en el icono, no solo en el color.
- **Solo en la app.** La acción bajo el texto como única forma.
- **Solo en la web.** La variante `default` y la composición con `AlertTitle` y `AlertDescription`.

## Diferencias con la matriz

Ninguna en clase ni ola. Dos ajustes: los nombres de tono no casan (`success` y `destructive` en la web,
`positive` y `negative` en la app) y la web no tiene «cerrar».

## Fallos de la web vistos

- `role="alert"` va siempre: un aviso que está al cargar la página se anuncia como si acabara de llegar.
- La ola B pide bajar la acción bajo el texto por debajo de 640 px; el código no lo hace.

## Dudas abiertas

- ¿Se suma `onDismiss` en las dos, como pide Polaris para lo que no es crítico?
- No encontré *banner* en Material 3 para Android; que Material 2 sí lo tuviera lo digo de memoria.
