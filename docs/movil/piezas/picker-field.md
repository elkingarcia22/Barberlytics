# PickerField en móvil

## Pieza web actual

`src/components/blocks/PickerField.tsx`. Un `PanelField` (fila de 64 px como mínimo, `rounded-xl`, foto o
icono de 40, nombre del campo en 12 y lo elegido en 14) que al tocarlo abre `PickerList` justo debajo,
dentro del mismo panel. Las opciones son `SelectableRow` de 56 px; con `search` aparece un buscador que
toma el foco; el pie suma lo elegido (`summary`) y confirma varias (`done`). Con `locked` no abre y dice
por qué. Lo usan «Crear cita», la venta sin cita y los campos de la cita (19 usos).

## Cómo lo resuelven otros

### Apple HIG · Pickers
<https://developer.apple.com/design/human-interface-guidelines/pickers>
- Pide no cambiar de vista para mostrar un picker. Pero para listas muy largas recomienda una lista o
  tabla, que crece en alto y admite índice. Clientes y servicios son esa lista larga.

### Apple HIG · Modality
<https://developer.apple.com/design/human-interface-guidelines/modality>
- Una subtarea dentro de un modal va por un solo camino. Elegir el barbero es un `push` dentro de la
  tarea, no otro modal encima.

### Material 3 · Lists (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/List.md>
- Filas de una, dos o tres líneas con avatar delante y el alto mínimo del blanco táctil.

### Ionic · Select
<https://ionicframework.com/docs/api/select>
- La interfaz `modal` cierra con un botón en la cabecera y lo elegido se queda aunque cierres con el
  gesto. Para buscar recomienda un modal, que aprovecha la pantalla.

### Ant Design Mobile · Picker
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/picker/index.en.md>
- Distingue `onSelect` (va cambiando) de `onConfirm` (confirma). Vaho usa lo primero en la simple y lo
  segundo solo en la múltiple.

## Decisión para Vaho

La fila se queda; la lista debajo del campo no. En un teléfono, con el teclado del buscador abierto,
la lista debajo del campo deja dos opciones a la vista. Se abre `selection-screen`.

- **Medidas.** Fila de 64 pt como mínimo, foto de 40, nombre del campo en 13 y lo elegido en 17. Toda
  la fila es el blanco. Las opciones son filas de 56 con la marca a la derecha.
- **Al tocar.** Tocar la fila hace `push` a la pantalla de selección. En la simple, tocar elige, vibra
  `selection` y vuelve. Con `next`, abre el campo siguiente.
- **Estados.** Sin elegir (texto apagado y llamada a elegir), elegido, bloqueado con su porqué y
  desactivado. La web suma «abierto» con el filo de marca; la app no lo tiene, lo abierto es otra pantalla.
- **Disposición.** Las filas van apiladas en el cuerpo de la tarea. La lista es pantalla propia, con el
  buscador fijo arriba si hay más de 10 opciones y el pie con lo que suma.
- **Lector.** Web: botón con `aria-expanded`; la lista es `radiogroup` o `group`. App: botón con
  «Barbero: Julián. Cambiar»; la pantalla anuncia su título.
- **Solo en la app.** `next` para encadenar campos, el háptico y volver con el gesto, que también guarda
  en la múltiple.
- **Solo en la web.** La lista abierta en su sitio y `children` para abrir otra cosa (calendario, notas)
  debajo del campo.

## Diferencias con la matriz

Ninguna en clase, ola ni esfuerzo. Una precisión: la pantalla lleva buscador solo con más de 10 opciones
(`needsSearch`), no siempre. Por debajo de 1024 px, la web abre la lista en hoja grande.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Con `ref`, `open()` abre el campo: así se encadena con `next`.
- `summary` pone un pie con lo elegido y «Listo» en la selección múltiple.

## Dudas abiertas

- ¿Encadenar cliente → servicio → barbero con `next` al crear la cita? Ahorra toques, cambia el flujo.
- `children` (calendario dentro del campo): ¿pasa a hoja propia o a un `DatePicker` en línea?
