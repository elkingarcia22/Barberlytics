# PanelField en móvil

## Pieza web actual

`src/components/panel/PanelField.tsx`. El campo del panel de la cita, de «Crear cita» y de la ficha del
cliente. Se lee como un select con foto: `IconTile` `md` de 36 px, el nombre del campo (12 px), lo
elegido (14 px, `medium`) y un detalle (12 px). Mide 64 px de alto como mínimo, con `rounded-xl` (12) y
borde. Al tocarlo abre su lista en su sitio (`InlineList`) y la flecha hacia abajo gira. Bloqueado,
cambia la flecha por un candado y el detalle por el motivo. Sin `onOpen` es un `div` con una `action`
aparte. 48 usos en 17 archivos.

No hay versión nativa todavía. Está decidida en la ola G.

## Cómo lo resuelven otros

### Apple HIG · Lists and tables
<https://developer.apple.com/design/human-interface-guidelines/lists-and-tables>
- La lista que navega deja marcada la fila; la lista de opciones la resalta un momento y pone el check.
  Es el patrón de «fila que entra a su lista» (Ajustes › Wi-Fi).

### Apple HIG · Pickers
<https://developer.apple.com/design/human-interface-guidelines/pickers>
- Lista corta: botón desplegable. Lista media o larga: selector en contexto. Conjunto muy grande: una
  lista o tabla, que crece en alto y admite índice.

### Material 3 · Radio button (Compose)
<https://developer.android.com/develop/ui/compose/components/radio-button>
- Cada opción es una fila entera de 56 dp con `selectable` y `Role.RadioButton`; el grupo lleva
  `selectableGroup` para el lector.

### Ant Design Mobile · CheckList
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/check-list/index.en.md>
- Lista de opciones con `multiple`, `activeIcon` y `readOnly`; es la pantalla que se abre desde la fila.

## Decisión para Vaho

La matriz acierta: en la app el campo es una fila que hace `push` a su pantalla de selección
(`selection-screen`, la misma que usa `select`).

- **Medidas.** Fila de 64 pt como mínimo, foto de 40, valor de 17, nombre del campo y detalle de 13.
  `rounded-xl` y borde, como en la web, porque el panel apila campos sueltos. Toda la fila es el
  blanco.
- **Al tocar.** Tocar hace `push` a la lista; elegir vibra «selección» y vuelve sola (en la múltiple,
  «Listo (N)»). La flecha apunta a la derecha, no hacia abajo: entra, no despliega.
- **Estados.** Vacío, elegido, bloqueado y con acción. No hay «abierto»: la lista es otra pantalla.
  Bloqueado, tocar muestra el motivo en un aviso en vez de no hacer nada.
- **Disposición.** Una columna a lo ancho, un campo debajo de otro. La `action` va a la derecha, fuera
  del blanco de la fila.
- **Lector.** Web: `button` con `aria-expanded`, el nombre es todo el texto. App: «Barbero: Andrés.
  Botón», con «Bloqueado: ya ingresó» cuando no se puede cambiar.
- **Solo en la app.** El aviso al tocar un campo bloqueado y el háptico al elegir.
- **Solo en la web.** `open` con el tinte de marca y la lista en su sitio dentro de la hoja.

## Diferencias con la matriz

Ninguna en clase ni ola. Un ajuste a la API de la ola G: `open` se va en la app y `onOpen` pasa a
`onPress`; la flecha de la web cambia de `chevronDown` a `chevronRight`.

## Fallos de la web vistos

- Bloqueado, el campo es un `div` sin rol ni estado: el lector no dice que no se puede cambiar; solo se
  lee el motivo si está en `lockedHint`.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- `onOpen` conserva su nombre. Una persona sin foto sale con sus iniciales.

## Dudas abiertas

- El tamaño de la foto en la app (40) sale de la `ListItem` de Vaho, no de una guía.
- En la web por debajo de 1024 px, ¿la lista debería entrar como página del panel en vez de abrirse
  debajo del campo? Con muchos campos, la lista abierta empuja el resto fuera de la hoja.
