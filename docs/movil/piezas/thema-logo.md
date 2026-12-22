# ThemaLogo en móvil

## Pieza web actual

`src/components/ui/ThemaLogo.tsx`, en estado `legacy`. Un SVG de 24 px por defecto con tres franjas
escalonadas, del color que le pases (blanco por defecto). Crece al 110 % con hover y es `aria-hidden`.
Solo sale en la doc (`thema-product-header`, `brandVisualsLogos`): el producto usa la marca de
Barberlytics y el isologo de cada barbería.

No hay versión nativa ni la habrá: la matriz la deja solo en la web.

## Cómo lo resuelven otros

### Apple HIG · Branding
<https://developer.apple.com/design/human-interface-guidelines/branding>
- No repitas el logo por la app salvo que dé contexto: la gente rara vez necesita recordar en qué app está.
- La marca cede el sitio al contenido; ni siquiera la pantalla de arranque es para el logo.

### Apple HIG · App icons
<https://developer.apple.com/design/human-interface-guidelines/app-icons>
- La marca de una app de iOS es su icono, en capas, con los efectos del sistema.

### Android · Adaptive icons
<https://developer.android.com/develop/ui/views/launch/icon_design_adaptive>
- Capas de 108 × 108 dp, logo de 48 a 66 dp en la zona segura y capa monocroma para el icono con tema.

### Atlassian · Logo
<https://atlassian.design/components/logo/usage>
- El símbolo solo, sin nombre, cuando el contexto es claro. El texto alternativo es el nombre, sin la palabra «logo».

## Decisión para Vaho

La matriz acierta: solo web, y legacy. La app no lleva un logo dentro de las pantallas.

- **Medidas.** Web: 24 px por defecto, con `size`. App: la marca es el icono; en Android, logo de 48 a 66 dp
  sobre capas de 108.
- **Al tocar.** Web: crece con hover y no hace nada más. App: no aplica, el icono del inicio abre la app y lo maneja el sistema.
- **Estados.** Web: reposo y encima. App: icono claro, oscuro y con tema, que pinta el sistema.
- **Disposición.** Web: en la cabecera de la doc. App: la cabecera lleva el título de la pantalla; el
  isologo de la barbería, solo en la cuenta.
- **Lector.** Web: `aria-hidden`, porque acompaña un nombre escrito. App: el icono lo nombra el sistema
  con el nombre de la app.
- **Solo en la app.** La capa monocroma de Android y las capas del icono de iOS.
- **Solo en la web.** El SVG de tres franjas con `color` y el hover.

## Diferencias con la matriz

Ninguna. Propongo retirarla también de la web: no tiene usos en el producto y la marca del sistema es
Vaho. Si se retira, va una línea en `RETIRED` (`src/docs/changes/changes.ts`).

## Dudas abiertas

- ¿Dónde sale el isologo de la barbería en la app? Lo pongo en la cuenta, pero no está decidido.
