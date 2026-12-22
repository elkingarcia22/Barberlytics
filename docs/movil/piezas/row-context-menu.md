# RowContextMenu en móvil

## Pieza web actual

`src/components/data-display/RowContextMenu.tsx`. Clic derecho sobre una fila o una tarjeta de la
agenda. Menú de 224 px (`w-56`) con filas de unos 32 px, el `rowLabel` encima en 12 y lo destructivo al
final, separado. Lo bloqueado sale apagado con su motivo en `title`. Sin acciones no envuelve nada.

Nativa: el `ContextMenu` de `apps/mobile/src/vaho/overlays/` (menú del sistema en iOS, hoja en Android).

## Cómo lo resuelven otros

### Apple HIG · Context menus
<https://developer.apple.com/design/human-interface-guidelines/context-menus>
- Pocas opciones, las más probables. Todo lo que ofrece tiene que estar también en la interfaz.
- Lo que no aplica se oculta, no se apaga. Lo destructivo al final y marcado.
- La vista previa confirma sobre qué se actúa.

### Material 3 · Menus (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Menu.md>
- Android tiene estilo de menú contextual (`contextPopupMenuStyle`), sin vista previa.

### Android · Accesibilidad
<https://developer.android.com/guide/topics/ui/accessibility/principles>
- Mantener pulsado se anuncia «Toca dos veces y mantén». Hay que darle una etiqueta con lo que hace
  (`onLongClickLabel`).

### Polaris · Resource list
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/lists/resource-list.mdx>
- Los atajos de fila son un extra: tienen que existir por otro camino.

## Decisión para Vaho

La nativa acierta. En iOS, el menú contextual del sistema. En Android, la hoja de acciones con el
nombre de la fila, salvo en listas que seleccionan.

- **Medidas.** Filas del menú de iOS, o de 56 en la hoja de Android. La vista previa mide lo que la fila.
- **Al tocar.** Mantener pulsada la fila. iOS vibra y agranda; Android vibra con `selection` de Vaho.
- **Estados.** Cerrado, abierto con vista previa en iOS y sin acciones. Lo que no aplica no se muestra.
- **Disposición.** iOS: la fila arriba y el menú pegado. Android: hoja de abajo con el nombre de la fila.
- **Lector.** iOS lo ofrece como acciones de la fila. En Android falta la etiqueta de la pulsación larga.
- **Solo en la app.** `preview` en iOS y la vibración al abrir.
- **Solo en la web.** Clic derecho, el motivo de lo bloqueado y el menú junto al puntero.

## Diferencias con la matriz

La clase vale en iOS. En Android no hay menú contextual con vista previa, como ya corrigió la ola D:
la matriz debería decir «iOS: menú del sistema; Android: hoja».
La web apaga lo bloqueado y la HIG pide ocultarlo en menús contextuales. La app ya lo oculta.

## Dudas abiertas

- ¿La vista previa de iOS es la fila o una mini ficha del cliente? La ola D recomienda la fila.
- Bajo 1024 px la web confía en la pulsación larga de Radix. Falta probar que no salga el menú del
  navegador encima.
