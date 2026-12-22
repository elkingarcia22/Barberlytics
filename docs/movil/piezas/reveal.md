# Reveal en móvil

## Pieza web actual

`src/components/atmosphere/Reveal.tsx` + `useReveal` + `.reveal`. Aparece al entrar en pantalla: sube
14 px en 500 ms cuando se ve el 15 % (margen inferior de −8 %), una sola vez. `as` elige la etiqueta
(`li` en listas) y `delay` escalona. Con «reducir movimiento» se marca visible enseguida. Hoy no lo usa
ninguna pantalla del producto: vive en la landing y en la doc.

## Cómo lo resuelven otros

### Apple HIG · Motion
<https://developer.apple.com/design/human-interface-guidelines/motion>
- No añadir movimiento por añadirlo; evitar animar lo que ocurre a menudo. El scroll es lo más
  frecuente que hace un dedo.

### Material 3 · Motion (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md>
- Los patrones de transición son entre pantallas y contenedores. No hay patrón de «aparecer al hacer
  scroll».

### Carbon · Motion
<https://carbondesignsystem.com/elements/motion/overview/>
- Pide versiones simplificadas o reducidas del movimiento en móvil y tableta, y que todo se entienda
  también quieto.

### Atlassian · Motion
<https://atlassian.design/foundations/motion>
- Quitar lo que hace esperar sin aportar significado.

## Decisión para Vaho

No se construye en la app: se absorbe en `Enter`.

- **Medidas.** Sin medidas propias; `Enter` sube 14 pt en 300 ms al abrir.
- **Al tocar.** Nada que tocar: lo que asoma al deslizar ya está pintado.
- **Estados.** No hay «oculto». Lo de la pantalla está visible al abrirla.
- **Disposición.** FlashList recicla filas: una entrada por fila se repite al volver a subir o se corta.
- **Lector.** En la web, el lector lee lo invisible antes de que aparezca. En la app eso no pasa.
- **Solo en la app.** Nada: su trabajo lo hace `Enter`.
- **Solo en la web.** `IntersectionObserver`, `as` y el retardo escalonado.

## Diferencias con la matriz

Ninguna: la matriz ya la marca como absorbida en `enter`. La web chica la conserva tal cual, porque allí
el scroll de la landing es el mismo.

## Dudas abiertas

- ¿Se confirma no construirla nunca, ni para una página de marca dentro de la app?
