# Tooltip en móvil

## Pieza web actual

`src/components/ui/tooltip.tsx`, sobre `Tooltip` de Radix. Burbuja de `max-w-xs` (320 px), `px-3 py-1.5`,
letra de 12, `rounded-md`, fondo `foreground` y flecha de 10 px. Abre a los 200 ms de posar el puntero
o con el foco. 29 archivos de `src/components` y `src/features` usan `TooltipContent`.

**Fallo en la web.** Radix no abre el tooltip al tocar. Lo que solo está ahí no llega a quien usa el
dedo por debajo de 1024 px.

## Cómo lo resuelven otros

### Apple HIG · Offering help
<https://developer.apple.com/design/human-interface-guidelines/offering-help>
- En iPhone no hay tooltip: aparece solo con puntero, en Mac o visionOS.
- Para enseñar algo en iOS están los *tips*: popover, anotación en línea o pista.
- Un tip, de una o dos frases, sobre una tarea de tres pasos o menos.

### Android · Tooltip (Compose)
<https://developer.android.com/develop/ui/compose/components/tooltip>
- En móvil se abre manteniendo pulsado el icono; con puntero, al pasar encima.
- `PlainTooltip` describe un botón de icono; `RichTooltip` lleva título, enlace y botones.
- Dura un segundo, o hasta tocar fuera.

### Atlassian · Tooltip
<https://atlassian.design/components/tooltip/usage>
- Lo crítico nunca va en un tooltip: cuesta encontrarlo sin hover.
- Para eso están la etiqueta, el texto de ayuda o el mensaje de error.

### Fluent 2 iOS · Tooltip
<https://fluent2.microsoft.design/components/ios/core/tooltip/usage>
- Se muestra por programa o con una señal (icono de información, «Saber más»).
- Se cierra al tocar fuera.

## Decisión para Vaho

La matriz acierta: es solo web. La app no tiene tooltip.

- **Medidas.** No hay burbuja. La ayuda va escrita debajo del control con letra de 15.
- **Al tocar.** Nada aparece al mantener. Si la ayuda es larga, un icono de información abre una hoja.
- **Estados.** Sin abierto ni cerrado: el texto siempre está a la vista.
- **Disposición.** El texto de ayuda va debajo del campo o en la fila, no flotando.
- **Lector.** El botón de icono lleva `aria-label`; la ayuda va en `accessibilityHint`.
- **Solo en la app.** La ayuda escrita y, con letra grande, la etiqueta bajo el icono (ola G).
- **Solo en la web.** El tooltip, el retraso de 200 ms, la flecha y el `Kbd` dentro.

No uso el tooltip de Compose al mantener: Vaho es una sola app y iOS no lo tiene.

## Diferencias con la matriz

Ninguna. Sí pido revisar los 29 usos: lo que no sea repetir el nombre del icono debe ir escrito.

## Dudas abiertas

- ¿Qué usos de los 29 guardan información que no está en otro sitio? No los revisé uno por uno.
