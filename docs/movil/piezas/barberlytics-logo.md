# BarberlyticsLogo en móvil

## Pieza web actual

`src/components/ui/BarberlyticsLogo.tsx`. Un SVG con `variant` (`wordmark` o `mark`), `gradient`
(`brand`, `ai`, `mono`) y `height` (32 px por defecto; el ancho sale de la proporción). «Barber» va en
`currentColor` y «lytics» y la flecha en el degradado del tema. `role="img"` con `aria-label` = `title`
(«Barberlytics»). No se toca. Se usa en el login, la página legal, la cabecera del producto y el
`BrandMark` del menú lateral. No hay versión nativa todavía (ola B).

## Cómo lo resuelven otros

### Apple HIG · Branding
<https://developer.apple.com/design/human-interface-guidelines/branding>
- No mostrar el logo por toda la app salvo que dé contexto: la gente ya sabe qué app usa.
- La marca cede el sitio al contenido. La pantalla de arranque no es un sitio de marca; la bienvenida sí.

### Android · Splash screens
<https://developer.android.com/develop/ui/views/launch/splash-screen>
- La imagen de marca del arranque mide 200 × 80 dp y es una imagen fija, no una vista.

### Atlassian · Logos
<https://atlassian.design/foundations/logos>
- Margen mínimo alrededor del logo. Cuando no hay sitio para el logo completo, solo el isotipo.

## Decisión para Vaho

La matriz acierta: es la misma pieza en `react-native-svg`. Cambia dónde aparece.

- **Medidas.** El mismo SVG con `height` en pt y 32 por defecto. No se toca: sin área táctil.
- **Al tocar.** Nada. En la app el inicio es la primera pestaña; el logo no es un enlace.
- **Estados.** Las tres tintas. El modo oscuro lo sigue sin recargar, por `currentColor` del texto.
- **Disposición.** Solo en la entrada (login, bienvenida) y en «Acerca de». La cabecera de cada
  pantalla lleva su título, como pide Apple.
- **Lector.** `accessibilityRole="image"` y el nombre. Si va junto al nombre escrito, se oculta.
- **Solo en la app.** El arranque usa una imagen fija (200 × 80 dp en Android), no el componente.
- **Solo en la web.** El logo fijo del menú lateral y las descargas de la página Marca.

## Diferencias con la matriz

Ninguna en clase ni ola. Añado una regla de uso: en la app, el logo no va en la cabecera de las
pantallas.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Los trazos son los de la web (`barberlyticsLogoPaths.ts`). `title=""` lo oculta al lector.

## Dudas abiertas

- ¿Qué alto lleva el logo en el login de la app? No lo vi en ninguna guía; lo decide la pantalla.
- El isologo que sube cada barbería no es esta pieza; falta decidir dónde se ve en la app.
