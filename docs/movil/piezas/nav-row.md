# NavRow en móvil

## Pieza web actual

`src/components/panel/NavRow.tsx`. Es un `ActionTile` en fila: caja con borde, `rounded-2xl`, relleno
de 12 px, `IconTile` redondo de 36, título de 14 en seminegrita, resumen de 12 y flecha de 16. Mide
unos 62 px de alto. Al pasar el puntero, el borde se tiñe y la flecha se mueve 2 px. `NavRowLink` es
el enlace discreto: texto de 14 con flecha, sin caja.

Ya hay versión nativa: `NavRow` en `apps/mobile/src/vaho/lists/ListItem.tsx`, que es `ListItem` con
`accessory="chevron"`. Fila de 56 pt como mínimo, separador abajo, sin caja propia.

## Cómo lo resuelven otros

### Apple HIG · Lists and tables
<https://developer.apple.com/design/human-interface-guidelines/lists-and-tables>
- La flecha (*disclosure indicator*) revela el siguiente nivel de la jerarquía; no muestra detalles.
- La lista que navega resalta la fila elegida para que se vea el camino.

### Material 3 · Lists (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/List.md>
- Filas continuas con icono delante, titular, texto de apoyo e icono detrás. Relleno de 16 dp a los
  lados y separador opcional.

### Ant Design Mobile · List
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/list/index.en.md>
- Lista con letra de 17 px, relleno de 12 px y fondo al pulsar. Modo `card` para agrupar filas en una
  caja redondeada: el grupo lleva la caja, no cada fila.

## Decisión para Vaho

La nativa ya acierta. En la app la fila no es una tarjeta suelta: va dentro de `ListSection`, que pone
la caja del grupo.

- **Medidas.** Web: unos 62 px, icono 36, título 14, resumen 12, `rounded-2xl`. App: 56 pt como
  mínimo, relleno de 16 a la izquierda, título de 17, resumen de 15. La fila entera es el blanco.
- **Al tocar.** Web: clic o Intro; el hover mueve la flecha. App: `onPress` hace `push` a la pantalla
  hija; el fondo pasa a `bg-muted` mientras se pulsa. Sin háptico: navegar no vibra.
- **Estados.** Web: reposo, encima, foco y desactivado. App: reposo, pulsado y desactivado; no hay
  encima ni anillo de foco visible salvo con teclado externo.
- **Disposición.** Web: tarjeta suelta en la columna del panel, una debajo de otra con hueco. App:
  filas pegadas con separador dentro de una `ListSection`; la última no lleva línea.
- **Lector.** Web: `button` cuyo nombre es título y resumen juntos; no dice a dónde lleva. App:
  `accessibilityRole="button"`, etiqueta compuesta y `accessibilityHint` con el destino («Abre sus citas»).
- **Solo en la app.** `meta` (cifra a la derecha), `badge` y `onLongPress`, que vienen de `ListItem`.
- **Solo en la web.** `NavRowLink`, la prop `icon` por nombre y el movimiento de la flecha al pasar.

## Diferencias con la matriz

Ninguna en clase ni ola: es «igual» en propósito. Sí en forma: la web es una caja con borde y la app,
una fila de lista. Lo dejo escrito para que nadie copie la caja a la app (caja dentro de caja).

Dos ajustes a la API nativa:
- La ola D proponía `icon?`; la nativa solo acepta `leading`. Conviene sumar `icon` para que el mismo
  código sirva en las dos.
- `NavRowLink` no tiene par nativo. En la app, el enlace discreto es el `action` de `SectionHeader`
  («Ver todo») o una fila más.

## Fallos de la web vistos

- `NavRowLink` es un `<button>` sin `data-slot="button"`: con dedo no recibe el `::after` de 44 px y
  su blanco es el del texto, unos 20 px de alto.
- El lector no oye el destino: no hay `aria-description` ni pista.

## Dudas abiertas

- ¿La web bajo 1024 px debería pintar NavRow como fila de lista, igual que la app? Hoy sigue siendo
  tarjeta con hueco entre una y otra.
