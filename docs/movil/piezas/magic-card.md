# MagicCard en móvil

## Pieza web actual

`src/components/ui/magic-card.tsx`. Un `button` con `rounded-[12px]`, borde de 1,5 px y 16 px de
relleno. Al pasar el puntero, un lavado radial (`.magic-card-sweep`) y una subida de 1 px
(`.magic-card-lift`). Elegida: borde primario o del tono. Variante `ai` con malla. Se usa en cinco
pasos de la reserva del cliente (sede, barbero, servicios, paquetes, bienvenida) con `role="radio"`.

No hay versión nativa. La clase es «solo web».

## Cómo lo resuelven otros

### Apple HIG · Pointing devices
<https://developer.apple.com/design/human-interface-guidelines/pointing-devices>
- En iPad, el efecto *hover* sube o tiñe un elemento grande bajo el puntero. Con dedo no existe.

### Material 3 · Cards (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Card.md>
- Tarjeta marcable: icono de marcado de 24 dp, borde que cambia al marcar y ripple al pulsar.

### Ant Design Mobile · Selector
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/selector/index.en.md>
- Para elegir una o varias opciones en formularios y filtros, con estado elegido visible.

## Decisión para Vaho

Solo web, como dice la matriz: su efecto es del puntero. La app, que es la plataforma, elige con
`selectable-card`. La reserva del cliente vive en la web y allí sí se usa en el teléfono.

- **Medidas.** Web: radio 12, borde 1,5, relleno 16. App: `selectable-card` de 56 pt como mínimo.
- **Al tocar.** Web: clic, lavado y subida al pasar. App: toque con vibración, escala 0,98 y ripple.
- **Estados.** Web: reposo, encima, elegida, `ai`. App: reposo, pulsada, elegida, desactivada.
- **Disposición.** Web: rejilla o apiladas. App: apiladas a lo ancho.
- **Lector.** Web: el estado lo pone quien la usa. App: `radio` con `checked`.
- **Solo en la app.** Vibración y escala al pulsar.
- **Solo en la web.** El lavado y la subida.

## Diferencias con la matriz

Ninguna en clase. `WEB_COMPACTA` pide «sin el barrido; estado pulsado», y el código no lo hace todavía.

## Fallos de la web vistos

- El lavado y la subida van en `:hover` sin `@media (hover: hover)`. En Safari del iPhone el hover se
  queda pegado tras tocar: la tarjeta parece elegida sin estarlo.
- No tiene estado pulsado (`:active`): en la reserva, el dedo no ve respuesta hasta que cambia la
  elección.
- Con `isSelected` no pone `aria-pressed` ni `aria-checked`. La reserva lo suple con `role="radio"`; otro
  uso sin eso deja al lector sin estado.

## Dudas abiertas

- ¿La reserva debería usar `selectable-card` también en la web, y retirar `MagicCard`? Necesita mirar
  sus cinco pasos.
