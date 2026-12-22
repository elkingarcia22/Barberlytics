# Switch en móvil

## Pieza web actual

`src/components/ui/switch.tsx`. El `Switch` de Radix dibujado con Tailwind: 32 × 18 px (24 × 14 con
`size="sm"`), encendido en el verde de éxito. La etiqueta va fuera, con `Label` o `Field`. Con dedo, el
`::after` de `globals.css` lleva la zona de toque a 44 px.

La versión nativa existe: `apps/mobile/src/vaho/selection/Switch.tsx` (beta). Es el `Switch` de React
Native, que pinta el control de cada sistema.

## Cómo lo resuelven otros

### Apple HIG · Toggles
<https://developer.apple.com/design/human-interface-guidelines/toggles>
- En iOS, el interruptor va solo en una fila de lista; el texto de la fila le da contexto.
- Fuera de una lista, un botón que se comporta como interruptor, no un switch.
- Cambia el verde por el color de la app solo si hace falta, con contraste suficiente.
- No dependas solo del color para decir el estado.

### Material 3 · Switch (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Switch.md>
- Pista y mango, con icono opcional en el mango (16 dp). El alto mínimo es el blanco táctil
  (`minTouchTargetSize`, 48 dp).

### Ant Design Mobile · Switch
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/switch/index.en.md>
- 51 × 31 px, como el de iOS. `loading` y `onChange` que devuelve una promesa: mientras dura, el
  interruptor gira y no se toca. Si falla, vuelve atrás.

## Decisión para Vaho

- **Medidas.** La app no tiene `size`: el control mide lo del sistema (51 × 31 pt en iOS; en Android,
  el de Material con blanco de 48 dp). Con `label`, la fila mide 44 como mínimo y entera es el blanco.
- **Al tocar.** En la app se toca o se arrastra el mango; tocar el texto también lo cambia. El háptico
  lo da el sistema. La web cambia con clic o con espacio.
- **Estados.** Los dos tienen encendido, apagado y desactivado. La app suma «guardando» (`pending`),
  como Ant Design Mobile. La web tiene `aria-invalid`, que la app quita: un interruptor no tiene error.
- **Disposición.** En la app, siempre en una fila con el texto a la izquierda y el control a la
  derecha, como pide Apple. Fuera de una lista, la app usa `toggle` o `segmented-control`.
- **Lector.** Web: `role="switch"` con `aria-checked`. App: el control del sistema dice «activado» o
  «desactivado»; `description` va como pista.
- **Solo en la app.** `label`, `description` y `pending`.
- **Solo en la web.** `size="sm"`, `defaultChecked` (libre) y `aria-invalid`.

## Diferencias con la matriz

Ninguna en clase y ola. Una corrección al texto: «del sistema» no basta, porque el color no es el del
sistema. Vaho lo pinta con el primario del tema y la web con el verde de éxito. Propongo igualar: la web
también con el primario, o las dos con el verde. Hoy dicen cosas distintas.

## Dudas abiertas

- ¿Primario del tema o verde en las dos? Apple recomienda no cambiar el verde salvo necesidad.
- Si `pending` termina en error, ¿quién devuelve el valor? Hoy lo hace la pantalla; Ant lo hace la pieza.
