# SelectableRow en móvil

## Pieza web actual

`src/components/selection/SelectableRow.tsx`. Una fila para elegir con foto, texto y la marca
(`SelectMark`) a la derecha o a la izquierda. Mide 56 px como mínimo (64 en `lg`), `rounded-xl`, `px-2`.
Encima, fondo `foreground/5`; elegida, `primary/10`. Puede llevar debajo un enlace («Ver perfil») o algo
más (la cantidad). 7 usos: reembolso, cobro, reserva, campañas.

En la app ya existe (`apps/mobile/src/vaho/selection/SelectableRow.tsx`): fila de 56 (48 en `sm`) con
borde, háptico de selección y `below` que solo se abre al elegirla.

## Cómo lo resuelven otros

### Apple HIG · Lists and tables
<https://developer.apple.com/design/human-interface-guidelines/lists-and-tables>
- La fila de opciones se resalta un momento y luego muestra el check de elegida.

### Material 3 · Radio button (Compose)
<https://developer.android.com/develop/ui/compose/components/radio-button>
- Fila de 56 dp a lo ancho con `selectable` y `Role.RadioButton`; el radio no recibe el toque.

### Ant Design Mobile · CheckList
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/check-list/index.en.md>
- Fila de lista con `prefix`, `description` y `extra` a la derecha; `activeIcon` en la elegida.

### Polaris · ChoiceList
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/choice-list.mdx>
- Cada opción con su ayuda debajo; solo la descripción lleva puntuación.

## Decisión para Vaho

La matriz acierta: es **igual**, con el tamaño del teléfono.

- **Medidas.** 56 pt (48 en `sm`), título de 17, descripción de 15, marca de 24 y `rounded-xl`. La
  `action` va aparte y se toca en 44.
- **Al tocar.** Tocar la fila elige y vibra «selección». La acción secundaria es un blanco aparte, a la
  derecha.
- **Estados.** Elegida, sin elegir, desactivada y con `below` abierto. La app no tiene «encima»; la web
  no tiene háptico.
- **Disposición.** En una columna, dentro de una hoja o de la pantalla de selección.
- **Lector.** Web: `button` con `role` y `aria-checked`; `label` da el nombre. App: `accessibilityRole`
  y `accessibilityState`, con la descripción sumada al nombre.
- **Solo en la app.** `description` como prop, el háptico y `below` que solo aparece al elegir.
- **Solo en la web.** `size="lg"` de 64 y el fondo al pasar el puntero.

## Diferencias con la matriz

Ninguna en clase ni ola. Una diferencia de API a resolver: la web tiene `size="lg"` (más grande) y la app
`size="sm"` (más chica). Recomiendo que las dos usen `default` y `sm`, y que la web retire `lg`.

## Fallos de la web vistos

- La `action` de la web es un `Button` `link` de alto automático con texto de 12: con dedo queda por
  debajo de 44 si el `::after` no alcanza. No lo medí en un teléfono.

## Dudas abiertas

- En la app la fila lleva borde y en la web no. ¿Se alinean, o el borde es solo del teléfono porque la
  fila va suelta y no dentro de una lista agrupada?
