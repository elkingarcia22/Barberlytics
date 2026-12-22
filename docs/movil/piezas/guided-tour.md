# GuidedTour en móvil

## Pieza web actual

`src/components/feedback-loop/GuidedTour.tsx`. Recorrido de pasos: un velo negro al 50 % con el objetivo
recortado y un anillo, y una tarjeta de hasta 384 px (`min(24rem, 100vw - 2rem)`), `rounded-2xl`, con
barra de avance de 4 px, icono de 40, título, texto y «Atrás» y «Siguiente». Escape y ✕ cierran; solo
«Finalizar» completa. Lleva el objetivo a la vista y el foco a la tarjeta en cada paso. Solo lo usa
`FeedbackCampaign`.

No hay versión nativa, ni la habrá.

## Cómo lo resuelven otros

### Apple HIG · Onboarding
<https://developer.apple.com/design/human-interface-guidelines/onboarding>
- Enseñar haciendo. Mejor consejos sueltos junto al control que un recorrido; si hay tutorial, opcional
  y sin repetirse.

### Material 3 · Rich tooltip en Expo UI (Android)
<https://docs.expo.dev/versions/v58.0.0/sdk/ui/jetpack-compose/tooltip/>
- `RichTooltip` con título, texto y una acción, y `isPersistent` para que no se vaya solo. Solo Android,
  en Expo Go.

### Atlassian · Onboarding
<https://atlassian.design/components/onboarding/usage>
- Idealmente un solo paso; 3 o 4 como mucho. Siempre se puede cerrar; sin pulso si abre al entrar.

## Decisión para Vaho

La matriz acierta: solo web. Un velo con recortes no aguanta el giro, la letra grande ni VoiceOver.

- **Medidas.** Web: tarjeta de 384 px como mucho, icono de 40 y botón `lg`. App: en su lugar, la hoja
  «Novedades» de una o dos páginas, con botón de 44 pt.
- **Al tocar.** Web: «Siguiente», «Atrás», Escape o tocar lo resaltado. App: la hoja se cierra con
  «Entendido» o deslizando hacia abajo.
- **Estados.** Web: un paso por vez, el que espera un clic y el último con «Finalizar». App: vista una
  vez y no vuelve; se puede reabrir desde «Más».
- **Disposición.** Web: tarjeta junto al objetivo, acoplada abajo si no cabe. App: hoja de abajo y, si
  un control lo pide, un consejo en línea junto a él.
- **Lector.** Web: la tarjeta es `dialog` sin modal y recibe el foco en cada paso. App: la hoja toma el
  foco y se lee entera; no hay recortes que explicar.
- **Solo en la app.** La hoja «Novedades» y el consejo persistente de Android.
- **Solo en la web.** El velo, el anillo, la barra de avance y `advanceOnTargetClick`.

## Diferencias con la matriz

Clase y ola, ninguna. Hay un choque en la web en pantalla chica:
- `WEB_COMPACTA` dice que no se muestra bajo 1024 px.
- La ola I dice que se queda, porque ya se acopla abajo.
- El código lo muestra a cualquier ancho.

Me quedo con `WEB_COMPACTA`: bajo 1024 px no arranca y la campaña se ofrece con la hoja, igual que en la
app. Falta hacerlo en el código.

## Dudas abiertas

- ¿Hace falta un `tip` nativo (consejo junto a un control) en otra ola? iOS tiene TipKit sin módulo de Expo.
