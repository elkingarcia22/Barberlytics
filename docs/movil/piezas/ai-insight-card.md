# AIInsightCard en móvil

## Pieza web actual

`src/components/ai/AIInsightCard.tsx`. Tarjeta con rótulo de tipo (12 px), confianza opcional, título de 16, texto de 14, evidencia e impacto lado a lado desde 640 px y una acción fantasma de 36 px al pie. Gana sombra al pasar encima. Sus textos de tipo y confianza están escritos en el archivo, sin `i18n`.

## Cómo lo resuelven otros

### Apple HIG
<https://developer.apple.com/design/human-interface-guidelines/machine-learning>
- Explicar de dónde sale lo que propone la IA y cuánto fiarse.

### Material 3
<https://github.com/material-components/material-components-android/blob/master/docs/components/Card.md>
- Tarjeta elevada, rellena o con borde; el contenido de dentro sigue su propia accesibilidad.

### Polaris
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/layout-and-structure/card.mdx>
- Una sola acción principal por tarjeta, al pie, para el paso siguiente.

### Carbon
<https://carbondesignsystem.com/components/ai-label/usage/>
- El contenedor hecho por IA lleva su etiqueta arriba a la derecha.

## Decisión para Vaho

- **Medidas.** Web: Tarjeta `rounded-xl` con rótulo de 12, título de 16 y texto de 14. La acción es un botón fantasma de 36 a lo ancho. App: A todo el ancho, `rounded-xl`, título de 17 y texto de 15. La acción es una fila de 44 pt al pie.
- **Al tocar.** Web: Solo se pulsa la acción del pie. La tarjeta gana sombra al pasar encima, aunque no se pulse. App: Solo se toca la fila de la acción, que vibra con su resultado. La tarjeta no responde al toque.
- **Estados.** Web: Cuatro tipos (hallazgo, riesgo, recomendación y oportunidad) y tres niveles de confianza, o sin ella. App: Los mismos tipos y niveles, con la confianza baja dicha con palabra. La carga la pone `AIPanel` con `Skeleton`.
- **Disposición.** Web: En rejilla o dentro de `AIPanel`; evidencia e impacto van lado a lado desde 640 px. App: Una debajo de otra, a lo ancho; evidencia e impacto siempre apilados.
- **Lector de pantalla.** Web: Se lee en el orden del dibujo: rótulo, confianza, título, texto y botón. App: La tarjeta se lee de una vez: «Riesgo, confianza alta. Título». La acción es otro elemento, con su texto.
- **Solo en la app.** Web: No existe en la web: la acción no vibra y la confianza va escrita en el archivo. App: La vibración con el resultado de la acción y los textos de confianza en `i18n`.
- **Solo en la web.** Web: La sombra al pasar encima y las dos columnas de evidencia e impacto. App: No existen en la app: no hay encima, y a 375 pt dos columnas cortan el texto.

## Diferencias con la matriz

Ninguna en clase (igual), ola (H) ni esfuerzo (M). Antes de portarla, los textos pasan a `i18n`.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- La vibración la pone la pantalla con el resultado, no la tarjeta.
- Los textos siguen en español fijo: `i18n` llega a la app con los datos y la sesión.

## Dudas abiertas

- ¿La tarjeta entera abre el detalle del hallazgo, o solo la acción? Hoy solo la acción.
- ¿«Confiabilidad baja» se muestra en el teléfono o se esconde la tarjeta?
