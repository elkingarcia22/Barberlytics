# Toggle en móvil

## Pieza web actual

`src/components/ui/toggle.tsx`, sobre `Toggle` de Radix. Botón de dos estados: `sm` 28, `default` 32 y
`lg` 36 px, letra de 14 (12,8 en `sm`), icono de 16 y `rounded-lg`. Activo pinta `bg-primary/10` y el
texto en primario. Con dedo, el `::after` de `globals.css` le da 44 px de toque. Variantes `default`,
`outline` y `segmented`. Hoy no tiene usos en el producto.

Versión nativa: `apps/mobile/src/vaho/selection/ToggleGroup.tsx` (`Toggle`): botón de icono de 36 pt que
queda pulsado, con `hitSlop` hasta 44/48 y háptico `tap`.

## Cómo lo resuelven otros

### Apple HIG · Toggles
<https://developer.apple.com/design/human-interface-guidelines/toggles>
- Fuera de una lista, en iOS no va un interruptor: va un botón que se comporta como toggle.
- El estado cambia el fondo detrás del símbolo (el filtro de Recientes del Teléfono).
- No se pone etiqueta que explique el botón: el icono y el fondo bastan.
- La diferencia entre estados tiene que ser obvia y no solo de color.

### Apple HIG · Buttons
<https://developer.apple.com/design/human-interface-guidelines/buttons>
- Zona de toque de 44 × 44 pt como mínimo.

### Material 3 · Icon button (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/IconButton.md>
- El *toggle icon button* se marca con `android:checkable`; la forma cambia al elegirlo.
- Las medidas por defecto dan un blanco de 48 dp.

### Ant Design Mobile · Selector
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/selector/index.en.md>
- Para opciones con texto en móvil usan botones que se marcan con un check, no toggles sueltos.

## Decisión para Vaho

La matriz acierta: es la misma pieza. En la app es solo de icono, como pide Apple.

- **Medidas.** 36 × 36 pt con icono de 16; el toque llega a 44 pt en iOS y 48 dp en Android.
- **Al tocar.** Un toque cambia el estado y vibra `tap`. No hay mantener ni deslizar.
- **Estados.** Activo, inactivo y desactivado. Sin «encima» ni foco visible de teclado.
- **Disposición.** En una barra o en la cabecera, junto a otros botones de icono.
- **Lector.** `accessibilityRole="togglebutton"` con `checked`; `aria-label` obligatorio.
- **Solo en la app.** El háptico.
- **Solo en la web.** Texto dentro, `size`, `variant` y `aria-invalid`.

## Diferencias con la matriz

Ninguna. Clase «igual», ola C, esfuerzo S.

## Dudas abiertas

- No vi en una página el radio exacto del toggle de iOS; el `rounded-lg` sale de la pieza nativa.
- Con texto en vez de icono, ¿debe ser un `Chip`? Lo propongo así, pero ninguna pantalla lo pide aún.
