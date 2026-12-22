# Sheet en móvil

## Pieza web actual

`src/components/ui/sheet.tsx`, sobre el `Dialog` de Radix. Un panel que flota a 12 px de los bordes,
con radio `2xl` y borde completo. A la derecha mide `max-w-sm` (384 px) y entra en 500 ms. Abajo trae
el asa (`SheetGrip`, franja de 24 px con raya de 36 × 4) para cerrar arrastrando. Cerrar es un botón de
28 px arriba a la derecha. Lo usan `DrawerShell`, `FilterPanel` y los cajones del producto.

En la app no hay `Sheet`: es `bottom-sheet`, una ruta con `sheetScreenOptions` (`formSheet`).

## Cómo lo resuelven otros

### Apple HIG · Sheets
<https://developer.apple.com/design/human-interface-guidelines/sheets>
- En iPhone, alturas de reposo (*detents*): grande siempre, media opcional para mostrar lo principal.
- Asa en las hojas que cambian de alto; tocarla cambia de altura y funciona con VoiceOver.
- «Cancelar» arriba a la izquierda y «Listo» a la derecha.

### Material 3 · Bottom sheet (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/BottomSheet.md>
- Modal sobre un velo o estándar sin velo. Asa opcional, media altura al 0,5 y altura asomada automática.

### Ant Design Mobile · Popup
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/popup/index.en.md>
- Sale de abajo por defecto, también de arriba o de los lados. Cerrar deslizando y la equis son opcionales.

## Decisión para Vaho

La matriz acierta: se transforma en la hoja de abajo con alturas.

- **Medidas.** Web: a 12 px del borde, 384 de ancho a un lado y radio `2xl`; asa de 36 × 4 y cierre de
  28. App: hoja del sistema con radio 24, media altura y alta; el asa la dibuja el sistema.
- **Al tocar.** Web: clic en el velo, Esc o la equis; abajo, arrastrar el asa. App: deslizar hacia
  abajo, tocar el asa para cambiar de altura y «Atrás» en Android.
- **Estados.** Web: abierta, cerrada y no modal. App: media, alta y ajustada al contenido; no hay no modal.
- **Disposición.** Web: a la derecha en escritorio y abajo bajo 1024 px. App: siempre abajo, como pantalla
  de la pila con su URL.
- **Lector.** Web: `dialog` con título y descripción; el asa no existe para el lector. App: la hoja es una
  pantalla con título y el asa se ajusta con VoiceOver.
- **Solo en la app.** Alturas de reposo, ruta propia y el gesto de volver del sistema.
- **Solo en la web.** Lados `left`, `right` y `top`, `modal={false}` y `overlayClassName`.

## Diferencias con la matriz

Ninguna. Fallo de la web: el botón de cerrar dice «Close» en inglés (`sr-only`). Debe decir «Cerrar».
El cierre de 28 px sí llega a 44 con dedo por la regla de `pointer: coarse`.

## Dudas abiertas

- Android admite tres alturas como mucho (lo dice `sheet.ts`). No lo vi en la página de Material.
- ¿La web chica debería tener media altura? Hoy su hoja mide lo que mide el contenido.
