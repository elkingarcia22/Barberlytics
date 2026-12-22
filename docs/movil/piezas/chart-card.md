# ChartCard en móvil

## Pieza web actual

`src/components/charts/ChartCard.tsx`. Una `Card` con cabecera propia (antetítulo de 12 en mayúsculas,
título de 16 seminegrita, descripción de 14 y acciones a la derecha), 24 px de relleno y un `ChartShell`
de 300 px. La gráfica llega como `option` de ECharts escrita a mano o como hijo. El globo sale al pasar
el cursor. Que tocar la gráfica abra su cajón lo cablea cada pantalla. 11 usos en 10 archivos.

## Cómo lo resuelven otros

### Apple HIG · Charting data
<https://developer.apple.com/design/human-interface-guidelines/charting-data>
- Titular que resume, arriba. La gráfica chica es un vistazo que abre la grande con el mismo estilo,
  como Tendencias en Salud.

### Apple HIG · Charts
<https://developer.apple.com/design/human-interface-guidelines/charts>
- En compacto, todo el ancho para el trazo y rótulos cortos. Lo esencial no se esconde tras un toque.

### Material 3 · Bottom sheets
<https://github.com/material-components/material-components-android/blob/master/docs/components/BottomSheet.md>
- Hoja modal con estados plegado, medio y completo, y asa de 48 dp. Es donde abre el detalle.

### Carbon · Chart anatomy
<https://carbondesignsystem.com/data-visualization/chart-anatomy/>
- El título es descriptivo y dice la conclusión; nada de llenar el marco de elementos.

## Decisión para Vaho

Tarjeta a lo ancho que se lee sin tocar. Los datos pasan de `option` a `ChartSpec`, que sirve a las dos.

- **Medidas.** Relleno de 16, título de 17 seminegrita, titular de 15 y lienzo de 200 pt (300 en iPad).
  «Ver detalle» es un botón de 44. Radio `rounded-2xl`.
- **Al tocar.** Arrastrar sobre el lienzo lee valores y vibra `selection`. El título o «Ver detalle» abre
  la hoja a media altura. Tocar el lienzo nunca abre: es para leer.
- **Estados.** Datos, cargando con la silueta, vacío con su motivo, error con «Reintentar» y punto
  marcado. La app suma sin conexión, que dice desde cuándo es la cifra.
- **Disposición.** Una por fila, a todo el ancho, en la columna del tablero. Las acciones de la
  cabecera pasan al «⋯».
- **Lector.** Web: `section` con nombre y la gráfica como imagen. App: se lee título, titular y luego la
  gráfica ajustable; «Ver detalle» es un botón aparte.
- **Solo en la app.** `onOpen`, `onRetry`, el titular visible desde `spec.summary` y el aviso sin
  conexión.
- **Solo en la web.** `option`, `ariaLabel`, `className`, `onChartReady` y `filters` en la cabecera.

## Diferencias con la matriz

Ninguna: la matriz ya la tiene en L por el paso a `ChartSpec`. `filters` no viaja: en la app, el periodo
va arriba de la pantalla, no en cada tarjeta.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Abre solo «Ver detalle»; el título no, porque nada decía que se tocaba.
- Dos series como máximo. Una tercera no se pinta y en desarrollo avisa.
- `ChartSpec` vive en `src/lib/charts/spec.ts`. La web sigue con `option` hasta que un módulo pase al teléfono.

## Dudas abiertas

- ¿Se aprueba `ChartSpec` también en la web? Sin eso, cada gráfica se escribe dos veces.
- ¿Dos series como máximo en el teléfono?
