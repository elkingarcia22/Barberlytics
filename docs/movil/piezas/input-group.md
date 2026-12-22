# InputGroup en móvil

## Pieza web actual

`src/components/ui/input-group.tsx`. Caja de 32 px y `rounded-lg` que junta un campo con complementos al
principio, al final, encima o debajo. Botones de 24 (`xs`, `icon-xs`) o 32 (`icon-sm`); con dedo crecen a
44 por `::after`. Clic en un complemento enfoca el campo. Cero usos en pantallas de producto.

No hay pieza nativa aparte: la ola C la absorbió en `Input` (`leading`, `clearable`, `secure`).

## Cómo lo resuelven otros

### Apple HIG · Text fields
<https://developer.apple.com/design/human-interface-guidelines/text-fields>
- El principio del campo dice su propósito; el final ofrece acciones extra, como borrar.

### Material 3 · Text fields (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/TextField.md>
- Icono de inicio, icono de final, prefijo y sufijo son partes del mismo campo, de 48 dp cada icono.

### Polaris · Text field
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/text-field.mdx>
- Prefijo para la moneda, sufijo para la unidad y campos conectados cuando forman un dato.

## Decisión para Vaho

En la app no se compone: los complementos son props de `Input`. Es lo que hacen Apple, Material y
Polaris.

- **Medidas.** Web: caja de 32, botones de 24 o 32. App: `Input` de 44 pt, botones tocables en 44.
- **Al tocar.** Web: clic en complemento enfoca. App: tocar el icono enfoca; botones con su toque.
- **Estados.** Web: los del control de dentro. App: los de `Input`, con borrar solo con texto y foco.
- **Disposición.** Web: cuatro lados. App: solo en línea; lo de encima o debajo va en `Field`.
- **Lector.** Web: `role="group"` sin nombre. App: cada botón con su nombre.
- **Solo en la app.** `secure` y `clearable` hechos.
- **Solo en la web.** `block-start`, `block-end`, `textarea` y `Kbd` como complemento.

## Diferencias con la matriz

Cambiaría la clase de «igual» a «transforma», con dependencia de `input`: no habrá pieza `InputGroup`
en la app, sino props de `Input`.

## Fallos de la web vistos

- La caja mide 32 px y `InputGroupInput` usa `Input`, que mide 40: el campo es más alto que su caja.
- Los dos `role="group"` (caja y complemento) no llevan nombre; el lector anuncia «grupo» sin decir cuál.
- Botones de 24 px vecinos: el `::after` de 44 de uno pisa el del otro.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- No hay pieza aparte: `Input` suma `prefix`, `suffix` y `trailing`.

## Dudas abiertas

- ¿Prefijo y sufijo de texto como props (`prefix`, `suffix`) de `Input` en la app? La ola C los nombra y
  la nativa aún no los tiene.
