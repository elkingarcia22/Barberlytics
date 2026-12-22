# SegmentedControl en móvil

## Pieza web actual

`src/components/selection/SegmentedControl.tsx`. Cambiar entre opciones cortas: vista, estado, periodo.
Tres variantes (`solid` con la pista `tab-track`, `outline`, `underline`) y dos tamaños: `md` con letra
de 12 y `py-2` (unos 32 px de alto), `sm` con letra de 11 (unos 26). Segmentos de 80 px como mínimo o
`fullWidth`. Icono opcional junto al texto. Si no cabe, se desplaza por dentro.

En la app ya existe (`apps/mobile/src/vaho/selection/SegmentedControl*.tsx`): `Picker` segmentado de
SwiftUI en iOS, `SingleChoiceSegmentedButtonRow` de Material 3 en Android y, en la web de Expo, la pista
`tab-track` con segmentos de 36 que se tocan en 44.

## Cómo lo resuelven otros

### Apple HIG · Segmented controls
<https://developer.apple.com/design/human-interface-guidelines/segmented-controls>
- Unos cinco segmentos como máximo en iPhone. Texto o imagen, nunca los dos. Segmentos del mismo ancho.
  Para vistas hermanas; las secciones de la app van en la barra de pestañas.

### Material 3 · Segmented button (Compose)
<https://developer.android.com/develop/ui/compose/components/segmented-button>
- De una o de varias opciones; la múltiple, de dos a cinco. Con más, chips. El elegido lleva check.

### Fluent 2 iOS · Segmented control
<https://fluent2.microsoft.design/components/ios/core/segmentedcontrol/usage>
- Cinco segmentos en iPhone y siete en iPad. Llena su contenedor por defecto. Nunca baja a una segunda
  línea: si no cabe, se desplaza en horizontal.

### Ant Design Mobile · Segmented
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/segmented/index.en.md>
- `block` para ocupar el ancho, icono por opción y `disabled` por opción o para todo.

## Decisión para Vaho

La matriz acierta: es **nativa**.

- **Medidas.** La del sistema en iOS y Android. Siempre a lo ancho. Como mucho cinco segmentos.
- **Al tocar.** Un toque elige y vibra «selección»; tocar el elegido no hace nada. No hay flechas.
- **Estados.** Elegido, sin elegir, desactivado (todo o un segmento) y con número. No hay «encima» ni
  variantes: el sistema pinta uno solo.
- **Disposición.** Una fila a lo ancho bajo la cabecera o sobre la lista. Con más de cinco, `ThemaTabs`
  pasa a pestañas que se desplazan.
- **Lector.** Web: `radiogroup` y cada segmento `radio` con `aria-checked`. App: el control del sistema
  dice «2 de 3, seleccionado».
- **Solo en la app.** El háptico y el número en el mismo texto en iOS («Hoy 4»).
- **Solo en la web.** `variant`, `size`, `icon` con texto, `label`, `description` y `error`.

## Diferencias con la matriz

Ninguna.

## Fallos de la web vistos

- Área táctil: `md` mide unos 32 px y `sm` unos 26. La regla de `pointer: coarse` agranda el toque con
  un `::after`, pero sin `fullWidth` el contenedor lleva `overflow-x-auto`, que lo recorta en vertical.
  Lo leo en el CSS; no lo medí en un teléfono.
- Teclado: cada segmento es un botón tabulable; un `radiogroup` debería moverse con flechas y tener un
  solo tope de tabulación.
- Mezcla icono y texto, cosa que Apple y Fluent desaconsejan.
- Comentarios JSDoc en inglés.

## Fallos de la app vistos

- En iOS y Android `accessibilityLabel` no llega al control nativo: el grupo no tiene nombre si no hay
  texto que lo nombre.

## Dudas abiertas

- El alto del segmentado de iOS y Android no lo vi en una guía; Vaho usa el del sistema.
