# LogoGrowth en móvil

## Pieza web actual

`src/components/atmosphere/logo/LogoGrowth.tsx`. Unas barras suben, la tendencia remonta, se vuelve la
flecha del logo y entra el nombre. Escenario a todo el ancho y `h-80` (320 px), 4,4 s. Arranca sola al
verse la mitad; `progress` la lleva a mano. Con «reducir movimiento», el logo terminado. Vive en la página
de marca y la landing.

## Cómo lo resuelven otros

### Apple HIG · Launching
<https://developer.apple.com/design/human-interface-guidelines/launching>
- La pantalla de arranque no es para expresión artística. Si quieres una presentación de marca, ponla al
  principio de la bienvenida.

### Android · Splash screens
<https://developer.android.com/develop/ui/views/launch/splash-screen>
- El icono animado del arranque no debería pasar de 1000 ms en teléfonos. 4,4 s no caben.

### Apple HIG · Motion
<https://developer.apple.com/design/human-interface-guidelines/motion>
- No hacer esperar a que acabe una animación, sobre todo si se ve más de una vez.

### Atlassian · Motion
<https://atlassian.design/foundations/motion>
- Lo expresivo, para la bienvenida o la primera vez.

## Decisión para Vaho

Se queda en la web. La app tiene el logo quieto y, mientras espera, `LogoMotion` en latido.

- **Medidas.** `BarberlyticsLogo` de 44 pt en el inicio de sesión.
- **Al tocar.** Nada.
- **Estados.** El logo terminado; late con `LogoMotion` mientras se comprueba el código.
- **Disposición.** Arriba del inicio de sesión. La app no tiene página de marca.
- **Lector.** «Barberlytics», rol de imagen.
- **Solo en la app.** Nada propio.
- **Solo en la web.** La animación, `progress` y `durationMs`.

## Diferencias con la matriz

Ninguna.

## Dudas abiertas

- Si algún día la app tiene bienvenida para la primera vez, ¿entra aquí la animación? Apple lo permite ahí.
