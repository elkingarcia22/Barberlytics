# LineChart en móvil

## Pieza web actual

`src/components/charts/LineChart.tsx`. Atajo de ECharts para una serie de línea dentro de `ChartCard`:
300 px de alto, curva suave, puntos de 4 px y ejes del tema con rótulos de 12. El valor sale en el globo
del tema al pasar el ratón. Cero usos como pieza; hay cinco series de línea hechas a mano con
`ChartCard option`.

No hay versión nativa. La matriz la transforma en la ola F: es `CartesianChart` con `kind: "line"`.

## Cómo lo resuelven otros

### Apple HIG · Charts
<https://developer.apple.com/design/human-interface-guidelines/charts>
- Bolsa: se arrastra un indicador vertical por la línea y se ve el valor de ese momento.
- Todo el área de la gráfica es la zona de toque.

### Android · Accesibilidad
<https://developer.android.com/guide/topics/ui/accessibility/apps>
- 48 dp como mínimo para tocar: un punto de 4 px no se acierta con el dedo.

### AntV F2 · Tooltip
<https://antv.gitbook.io/f2/api/chart/tooltip>
- En móvil, el valor aparece al tocar y al mover el dedo, con cruz guía, y se va al soltar.

### Polaris Viz
<https://github.com/Shopify/polaris-viz>
- Su `LineChart` web trae cruz y globo; el nativo solo la línea pequeña. La línea grande no llegó al teléfono.

## Decisión para Vaho

No hay pieza propia en la app: es `CartesianChart` con una serie `kind: "line"`.

- **Medidas.** 200 pt de alto a todo el ancho, línea de 2 pt y punto marcado de 8. Cuatro rótulos de eje a 13.
- **Al tocar.** Arrastrar recorre la línea con una guía vertical; el valor va arriba y vibra en cada punto.
- **Estados.** Cargando, vacío, error, punto marcado y día sin dato, que corta la línea.
- **Disposición.** Dentro de `ChartCard`, en una columna.
- **Lector.** Un elemento ajustable: lee el resumen y, al deslizar, cada punto con su valor.
- **Solo en la app.** Arrastrar con háptico y el punto que queda marcado al soltar.
- **Solo en la web.** El globo al pasar el ratón y los ejes completos.

## Diferencias con la matriz

Ninguna: S y sin construir aparte, como dice la ola F.

## Dudas abiertas

- ¿Con dos series, la línea de comparación va punteada para no depender del color?
