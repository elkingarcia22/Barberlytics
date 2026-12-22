# JourneyLoop en móvil

## Pieza web actual

`src/components/data-display/JourneyLoop.tsx`. Desde `md` es un dibujo SVG de 1000 × 400: el camino
arriba (paradas con cifra de 30 y nombre de 15) y el ciclo de vuelta abajo, con flechas y el texto de
cada paso. Bajo `md` cuenta lo mismo en dos listas: filas de unos 36 px (`py-2`, letra de 14) con punto
de color, nombre y cifra. Cada parada con `onSelect` es un botón que abre su cajón.

No hay versión nativa. Decidida en la ola F: se transforma, esfuerzo M.

## Cómo lo resuelven otros

### Apple HIG · Charting data
<https://developer.apple.com/design/human-interface-guidelines/charting-data>
- Mejor los tipos de gráfica conocidos. Un texto que resuma lo importante y etiquetas para el lector
  con los valores.

### Apple HIG · Lists and tables
<https://developer.apple.com/design/human-interface-guidelines/lists-and-tables>
- Filas de texto corto; la que lleva a más detalle se toca entera.

### Material 3 · Lists (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/List.md>
- Filas de una o dos líneas con el blanco táctil (`minTouchTargetSize`) como alto mínimo.

### Ant Design Mobile · Steps
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/steps/index.en.md>
- Los pasos de un proceso se ponen en vertical en el teléfono, con título y descripción por paso.

## Decisión para Vaho

La ola F acierta: en la app no hay dibujo. Siempre las dos listas, en vertical, como la web chica pero
con filas de teléfono.

- **Medidas.** Filas `ListItem` de 56 pt, nombre de 17 y cifra de 17 en tabulares. Entre filas, la
  flecha hacia abajo con la frase del paso en 15.
- **Al tocar.** Tocar una etapa con personas abre su hoja con la lista. Sin personas no es botón.
- **Estados.** Paso débil con la flecha en tono de aviso, etapa destacada, sin personas, letra grande
  y oscuro. No hay «encima».
- **Disposición.** Una columna a lo ancho: el camino, la frase de salida, el ciclo y la frase de vuelta.
- **Lector.** Se lee en orden: etapa, cifra y paso a la siguiente («pasa el 53 %»). Cada etapa con
  personas es un botón.
- **Solo en la app.** La frase del paso va escrita junto a la flecha y no solo en color.
- **Solo en la web.** El dibujo del bucle desde `md` y el resalte al pasar el puntero.

## Diferencias con la matriz

Ninguna en clase ni ola. Un ajuste a la web: bajo `md` la lista pierde la marca del paso débil (solo el
dibujo pinta `weakTransition`). La web chica debería ponerla en la fila, como la app.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- La hoja de una etapa la decide la pantalla con `onSelect`.

## Dudas abiertas

- ¿La hoja de una etapa muestra la lista entera o las 20 primeras con «Ver todas»?
