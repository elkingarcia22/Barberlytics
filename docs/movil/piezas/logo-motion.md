# LogoMotion en móvil

## Pieza web actual

`src/components/atmosphere/logo/LogoMotion.tsx`. El logo con un gesto corto (`kind`): latido y carga sobre
la flecha (56 px), entrada y brillo sobre el logotipo (34 px). `loop` repite; `label` lo vuelve
`role="img"`. Con «reducir movimiento», el logo final. Hoy no lo usa ninguna pantalla del producto.

En la app, `apps/mobile/src/vaho/atmosphere`.

## Cómo lo resuelven otros

### Apple HIG · Launching
<https://developer.apple.com/design/human-interface-guidelines/launching>
- La pantalla de arranque se parece a la primera pantalla y no es un momento de marca.

### Apple HIG · Progress indicators
<https://developer.apple.com/design/human-interface-guidelines/progress-indicators>
- Los indicadores son pasajeros: salen mientras dura la operación y se van al terminar.

### Android · Splash screens
<https://developer.android.com/develop/ui/views/launch/splash-screen>
- Android 12+ ya pone su arranque con el icono, animado hasta 1000 ms. No hace falta otro.

### Atlassian · Motion
<https://atlassian.design/foundations/motion>
- Con movimiento reducido, nada se mueve. La interfaz debe seguir diciendo lo mismo.

## Decisión para Vaho

- **Medidas.** Solo la flecha en latido, 56 pt, en el centro mientras se comprueba el código.
- **Al tocar.** Nada. El háptico lo da el resultado de la entrada.
- **Estados.** Latiendo y quieto al terminar. Con «Reducir movimiento», logo quieto y `Spinner`.
- **Disposición.** Solo en el inicio de sesión. El arranque es la imagen de `expo-splash-screen`.
- **Lector.** Rol de progreso con «Entrando».
- **Solo en la app.** El cambio a `Spinner`.
- **Solo en la web.** `loader`, `entrance` y `shine`.

## Diferencias con la matriz

Ninguna: esfuerzo S, solo el latido.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Los tiempos del latido son los de la web.
- Con `loop={false}` late una vez y se queda quieto.

## Dudas abiertas

- ¿Sirve también para la primera sincronización tras entrar?
