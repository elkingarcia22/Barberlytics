# ActionFooter en móvil

## Pieza web actual

`src/components/blocks/ActionFooter.tsx` (con `ActionMenu`). El pie de un caso con varias salidas: la
primera acción es la principal y la única con color; caben hasta 3 a la vista (`maxVisible`) y lo demás
va en «⋮». Botones `default` de 32 px (`lg` de 36 con `layout="stretch"`), separados 8 px; el «⋮» es un
botón de icono de 32 (28 en `ghost`). Lo que no se deshace (`tone="danger"`) va siempre al menú, al
final y aparte. Con dedo, cada botón llega a 44 px de toque.

No hay versión nativa todavía. Está decidida en la ola G.

## Cómo lo resuelven otros

### Apple HIG · Action sheets
<https://developer.apple.com/design/human-interface-guidelines/action-sheets>
- La hoja de acciones da elecciones ligadas a una acción que la persona empezó. «Cancelar» va abajo.
- La destructiva lleva el estilo destructivo y va arriba, donde se ve. Que la hoja no tenga scroll.

### Apple HIG · Toolbars
<https://developer.apple.com/design/human-interface-guidelines/toolbars>
- Una sola acción principal; lo menos importante, en el menú «Más».

### Material 3 · Bottom sheets (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/BottomSheet.md>
- La hoja modal se cierra al tocar fuera o al arrastrar; el asa mide 48 dp.

### Ant Design Mobile · ActionSheet
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/action-sheet/index.en.md>
- Cada acción puede ir en rojo (`danger`) o en negrita (`bold`), con botón de cancelar y área segura.

## Decisión para Vaho

Pie fijo con la principal a lo ancho y una más; el resto en el «⋯».

- **Medidas.** Web: botones de 32 px (36 a lo ancho) y «⋮» de 32. App: botones de 44 pt (48 dp) a lo
  ancho y «⋯» de 44.
- **Al tocar.** Web: clic o Intro; el «⋮» abre un menú desplegable. App: pulsar; el «⋯» abre el menú
  del sistema en iOS y la hoja de acciones en Android. El resultado vibra.
- **Estados.** Web: normal, desactivada y en curso (`busy`, nada responde). App: los mismos, más la
  principal con giro mientras dura y los botones apilados con letra grande.
- **Disposición.** Web: en fila, la principal al final y el «⋮» al principio. App: la principal a lo
  ancho, una secundaria y el «⋯»; sube con el teclado (`KeyboardFooter`).
- **Lector.** Web: botones con su texto y el «⋮» con `aria-label` («Más acciones»). App: orden
  principal, secundaria, «⋯»; la destructiva dice su verbo.
- **Solo en la app.** Vibración de éxito o de error y el pie que sube sobre el teclado.
- **Solo en la web.** `layout` (`end` o `stretch`) y la tercera acción a la vista.

## Diferencias con la matriz

Ninguna en clase, ola ni esfuerzo. Un ajuste: en la hoja de acciones de iOS la destructiva va arriba,
como pide Apple, y no al final como en el menú de la web.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Una acción con `options` abre la hoja de acciones; dentro del menú, son un submenú.
- Lo destructivo solo se ve si es lo principal; si no, queda de último en el menú.

## Dudas abiertas

- Con `options` (elegir una variante antes), ¿la hoja de acciones lista las variantes directamente o
  abre una segunda? Propongo listarlas: Apple no quiere una hoja tras otra.
