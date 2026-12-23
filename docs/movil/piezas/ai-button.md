# AIButton en móvil

> **Desde el 22 dic 2026 manda `docs/movil/REGLAS.md`, reglas 3 y 4.** Lo de abajo es la investigación; donde la contradiga, vale esto:
> no abre a Clipper desde la cabecera: para eso está su pestaña.

## Pieza web actual

`src/components/ai-interaction/AIButton.tsx`. Píldora sobre `Button` con el degradado de IA: `xs` 28, `sm` 32, `md` 40 y `lg` 48 px. El principal lleva franjas que suben; el de contorno, un filo que gira. Ojo: su `overflow-hidden` recorta el `::after` que da 44 px de toque con dedo, así que `xs` y `sm` se tocan en 28 y 32.

## Cómo lo resuelven otros

### Apple HIG
<https://developer.apple.com/design/human-interface-guidelines/buttons>
- Blanco de 44 × 44 pt e indicador de actividad dentro del botón, con otra etiqueta.

### Material 3
<https://github.com/material-components/material-components-android/blob/master/docs/components/CommonButton.md>
- Botones con forma de píldora y blanco táctil de 48 dp.

### Ant Design Mobile
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/button/index.en.md>
- `block` a lo ancho y `loading` con `loadingText` en el mismo botón.

### Carbon
<https://carbondesignsystem.com/components/ai-label/usage/>
- La IA se marca en el control con una etiqueta propia, sin cambiar cómo se pulsa.

## Decisión para Vaho

- **Medidas.** Web: `xs` 28 · `sm` 32 · `md` 40 · `lg` 48 px, píldora y letra de 10 a 16. Su `overflow-hidden` recorta el `::after` de 44 px con dedo. App: `xs` y `sm` 36 · `md` 44 pt (48 dp en Android) · `lg` 52, píldora y letra de 17. Los de 36 se tocan en 44 con `hitSlop`.
- **Al tocar.** Web: `onClick` con el puntero, o Intro y espacio. Encima brilla un poco más y al pulsar se encoge al 95 %. App: `onPress` con el dedo; al pulsar se encoge como el `Button`. No vibra: el resultado avisa con su toast.
- **Estados.** Web: Reposo, encima, foco, pulsado, cargando con giro y «Generando…», y desactivado sin degradado. App: Reposo, pulsado, cargando con `loadingLabel` y desactivado. No hay encima ni foco de teclado.
- **Disposición.** Web: Suelto en la cabecera o junto a la acción que mejora, con `helperText` debajo en cursiva. App: En la cabecera abre `/agente`; en el pie de una hoja va a lo ancho. `helperText` va debajo, sin cursiva.
- **Lector de pantalla.** Web: `button` nativo con su texto y `aria-busy` mientras carga. El orbe es decorativo. App: `role="button"` con su texto; cargando, se anuncia ocupado. El orbe lleva `accessibilityElementsHidden`.
- **Solo en la app.** Web: No existen en la web: no tiene `haptic` ni `fullWidth`, y el ancho se pinta con `className`. App: `haptic` y `fullWidth`, heredados del `Button` de la app, y el orbe como imagen quieta.
- **Solo en la web.** Web: `type="submit"` en formularios y, en los de contorno, el filo con el degradado que gira. App: No existen en la app: no hay formularios HTML, y el filo que gira espera una prueba con Reanimated.

## Diferencias con la matriz

Ninguna en clase (igual) ni esfuerzo (S); sigue en la ola B. Arreglo pendiente en la web: el `overflow-hidden` anula el área táctil de 44 px bajo 1024 px.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- El principal no lleva orbe: el degradado ya lo dice. El orbe va en los demás.
- Generando conserva su color. Desactivado es gris con borde, sin atenuarse encima.
- Al pulsar se atenúa en vez de encogerse, como el `Button` de la app.

## Dudas abiertas

- ¿Se quita `overflow-hidden` en la web o se mueve el recorte de las franjas a una capa interna?
- ¿El filo que gira en el de contorno pasa la prueba de rendimiento con Reanimated?
