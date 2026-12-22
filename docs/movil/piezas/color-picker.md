# ColorPicker en móvil

## Pieza web actual

`src/components/forms/ColorPicker.tsx`. Muestras sugeridas de 28 px (`size-7`, `rounded-md`) arriba, un
área de saturación y brillo de 128 px de alto a lo ancho, una barra de matiz de 12 px y el HEX escrito
junto a una muestra de 36. Los mangos miden 16 px. Se maneja con puntero, dedo o flechas (con Mayús, de
10 en 10). Las dos superficies son `role="slider"` con `aria-valuetext`. Se usa en el editor del tema
«Personalizado» (`CustomThemeEditor`).

No hay versión nativa. Está decidida en la ola C.

## Cómo lo resuelven otros

### Apple HIG · Color wells
<https://developer.apple.com/design/human-interface-guidelines/color-wells>
- Un pozo de color abre el selector. El del sistema es familiar y guarda los colores de la persona entre
  apps.

### Expo UI · ColorPicker (SwiftUI)
<https://docs.expo.dev/versions/latest/sdk/ui/swift-ui/colorpicker/>
- `selection` en `#RRGGBB`, `onSelectionChange`, `label` y `supportsOpacity`. Solo iOS, en Expo Go.

### Material Components Android · lista de componentes
<https://github.com/material-components/material-components-android/tree/master/docs/components>
- No hay selector de color entre los componentes de Material.

### Polaris · Color picker
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/color-picker.mdx>
- Elegir el color a ojo o escribir el HEX, para el color de acento de una tienda. La misma forma que Vaho.

## Decisión para Vaho

La matriz acierta: del sistema en iOS, propio en Android.

- **Medidas.** Web: área de 128 px, matiz de 12, mangos de 16 y muestras de 28. App: muestras de 44 pt;
  en Android, área de 200 dp, matiz de 32 y mangos de 28.
- **Al tocar.** Web: arrastrar, flechas del teclado o escribir el HEX. App: en iOS, tocar el pozo abre el
  selector del sistema; en Android, arrastrar en la hoja. Tocar una muestra vibra «selección».
- **Estados.** Web: color elegido, muestra activa y HEX mal escrito. App: lo mismo, más el aviso de
  contraste bajo antes de guardar.
- **Disposición.** Web: todo en línea, dentro del formulario. App: una fila con el pozo y las muestras;
  el selector abre en la hoja del sistema o en una hoja de Vaho.
- **Lector.** Web: dos `slider` con «Saturación 80 %, brillo 60 %» y «210°». App: se lee el nombre del
  color y su HEX («Azul, #1E40AF»).
- **Solo en la app.** El selector del sistema en iOS, con los colores guardados de la persona.
- **Solo en la web.** Las flechas con Mayús y el área con cursor en cruz.

## Diferencias con la matriz

Clase y ola, ninguna. Propongo bajarla de prioridad: el tema «Personalizado» hoy se guarda por navegador,
no por barbería. Hasta que vaya al servidor, el teléfono no tiene dónde guardarlo.

## Dudas abiertas

- Las medidas de Android (200, 32 y 28 dp) son propuesta mía para el dedo, sin página que las respalde.
- ¿El nombre del color sale de una tabla propia? Ningún sistema lo da hecho.
