# RowActionsMenu en móvil

## Pieza web actual

`src/components/data-display/RowActionsMenu.tsx`. Un «⋮» `icon-sm` de 28 px en la columna «Acciones».
Abre un menú de 192 px (`min-w-48`) con filas de unos 32 px. Con una sola acción pinta esa acción como
botón `xs`. Bajo 1024 px abre la hoja de abajo con filas de 48 px. Lo bloqueado sale apagado con su
motivo (`blockedReason`).

Nativa: el `Menu` de `apps/mobile/src/vaho/overlays/`, en la prop `actions` de `ListItem`.

## Cómo lo resuelven otros

### Apple HIG · Menus
<https://developer.apple.com/design/human-interface-guidelines/menus>
- En un menú normal lo que no se puede ahora sale apagado, para que se sepa que existe. Lo destructivo
  al final.

### Material 3 · Menus (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Menu.md>
- El menú de desborde (`actionOverflowMenuStyle`) cuelga del botón que lo abre.

### Material 3 · Bottom sheets (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/BottomSheet.md>
- La hoja modal admite una lista de acciones, a la altura del pulgar.

### Polaris · Resource list
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/lists/resource-list.mdx>
- Las acciones de fila que se ven al pasar el puntero no existen en pantallas chicas. Las fijas se
  juntan en un menú de desborde.

## Decisión para Vaho

La nativa acierta: menú del sistema en iOS y hoja de acciones en Android.

- **Medidas.** «⋯» de 44 pt en iOS y 48 dp en Android. Filas del menú del sistema en iOS; de 56 en la hoja.
- **Al tocar.** Un toque abre; elegir cierra. iOS vibra con su menú y la hoja no suma vibración.
- **Estados.** Cerrado, abierto y acción apagada. Sin acciones no se pinta. No hay foco ni «encima».
- **Disposición.** Al lado de la fila, fuera de su parte tocable. Menú anclado en iOS, hoja de abajo en
  Android.
- **Lector.** «Más acciones» por defecto; con `accessibilityLabel`, «Acciones de Carlos Pérez».
- **Solo en la app.** Submenú de un nivel y `checked` para marcar la elegida.
- **Solo en la web.** El botón directo con una sola acción y el motivo de lo bloqueado en `title`.

## Diferencias con la matriz

Ninguna en clase. Dos ajustes:
- La ola D decía `DropdownMenu` de Compose en Android. Se hizo hoja; es válido en Material 3 y más
  cómodo con el pulgar.
- El motivo de lo apagado no llega a la app. La HIG pide apagar en menús normales; sin motivo, el
  apagado no explica. Propongo sumar una línea de detalle en la hoja.

## Dudas abiertas

- Con una sola acción, ¿la app también pinta el botón en lugar del «⋯»? Polaris junta todo en el menú
  en pantalla chica; me quedo con el menú.
