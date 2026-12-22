# SparklineChart en móvil

## Pieza web actual

`src/components/charts/SparklineChart.tsx`. Línea de ECharts sin ejes: 32 px de alto, trazo de 1,5 y un
relleno que se desvanece. `rolling` suaviza los días cerrados y `showTooltip` da un globo al pasar el
ratón. Lleva `role="img"`; su etiqueta por defecto está en inglés («Sparkline chart»). Siete usos, casi
siempre dentro de `MetricCard`.

No hay versión nativa. La matriz la deja igual (ola F), en SVG.

## Cómo lo resuelven otros

### Apple HIG · Charting data
<https://developer.apple.com/design/human-interface-guidelines/charting-data>
- La gráfica pequeña es para mirar de un vistazo o como vista previa de la grande.

### Apple HIG · Charts
<https://developer.apple.com/design/human-interface-guidelines/charts>
- La gráfica pequeña dentro de un botón lleva una sola etiqueta breve.

### Android · Accesibilidad
<https://developer.android.com/guide/topics/ui/accessibility/apps>
- Lo decorativo se oculta al lector; si no, la descripción dice el propósito.

### Polaris Viz · SparkLineChart nativo
<https://github.com/Shopify/polaris-viz>
- Es una de las dos únicas gráficas de su paquete para React Native: `View` con
  `accessibilityRole="image"` y `accessibilityLabel`, sin toque.

## Decisión para Vaho

Se conserva la línea, dibujada con un `Path` de `d3-shape` y el color del tono.

- **Medidas.** 32 pt de alto a lo ancho de la tarjeta, trazo de 2 pt y el mismo relleno al 22 %.
- **Al tocar.** No se toca: lo hace la tarjeta que la contiene, que abre el detalle.
- **Estados.** Cargando y días cerrados (`rolling`). Sin datos, no se pinta.
- **Disposición.** A sangre por el borde de abajo de `MetricCard` o al lado de la cifra.
- **Lector.** Oculta dentro de una tarjeta, que ya dice la tendencia. Suelta, `role="img"` con `ariaLabel`.
- **Solo en la app.** Esconderse sola al lector cuando va dentro de una tarjeta.
- **Solo en la web.** `showTooltip` y `empty`, que pinta un aviso en 32 px.

## Diferencias con la matriz

Ninguna en clase. Un arreglo en la web: la etiqueta por defecto debe estar en español o ser obligatoria.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Va siempre oculta al lector, también suelta: necesita al lado una cifra que diga lo mismo.
- `width` la deja junto a la cifra.

## Dudas abiertas

- ¿Se quita `showTooltip` también en la web? Recorrer 32 px con el ratón no da nada que el detalle no dé.
