# Label en móvil

## Pieza web actual

`src/components/ui/label.tsx`. Un `label` nativo con letra de 14 en peso medio y `leading-none`. Con
`peer-disabled` se atenúa al 70 %, pero solo si el control lleva `peer`. Diez usos sueltos (login,
filtros del historial); casi siempre la pone `Field`.

Nativa: `Label` en `apps/mobile/src/vaho/forms/Field.tsx`. Texto `label` (15, medio), `nativeID`, `onPress`
y `disabled`; fuera del lector con `accessible={false}`.

## Cómo lo resuelven otros

### Apple HIG · Text fields
<https://developer.apple.com/design/human-interface-guidelines/text-fields>
- El marcador desaparece al escribir; una etiqueta aparte recuerda qué pide el campo. Etiqueta cerca de
  su campo y separada del siguiente.

### Apple HIG · Labels
<https://developer.apple.com/design/human-interface-guidelines/labels>
- La etiqueta usa la letra del sistema y sigue el tamaño dinámico.

### Android · Make apps more accessible
<https://developer.android.com/guide/topics/ui/accessibility/apps>
- Cada elemento describe su propósito. El texto se anuncia solo; no hace falta repetirlo.

### Ant Design Mobile · Form
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/form/index.en.md>
- La etiqueta vive en `Form.Item`, en vertical por defecto.

## Decisión para Vaho

La matriz acierta: la misma etiqueta. La nativa ya resuelve lo que la web hace con `htmlFor`.

- **Medidas.** Web: 14, medio. App: 15, medio, crece con la letra del sistema.
- **Al tocar.** Web: `htmlFor` enfoca. App: `onPress` enfoca o cambia el control.
- **Estados.** Web: normal y atenuada con `peer`. App: normal, desactivada y letra grande.
- **Disposición.** Web: encima o al lado. App: encima, en una columna.
- **Lector.** Web: el control toma el nombre. App: la etiqueta se oculta y el control la nombra con
  `aria-labelledby`.
- **Solo en la app.** `onPress` y `nativeID`.
- **Solo en la web.** `htmlFor` e hijos que no son texto.

## Diferencias con la matriz

Ninguna.

## Fallos de la web vistos

- El atenuado de desactivado depende de que el control lleve la clase `peer`. Si no la lleva, la
  etiqueta queda a color pleno con el control apagado.

## Dudas abiertas

- La `Label` nativa con `onPress` no tiene `hitSlop`: con letra de 15 la línea mide unos 20 pt. ¿Se lleva
  a 44 como el resto, o basta con que el control mida 44? No lo medí en un teléfono.
