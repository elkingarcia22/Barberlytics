# Tree en móvil

## Pieza web actual

`src/components/data-display/Tree.tsx`. Árbol con el patrón ARIA completo (`tree`, `treeitem`,
`aria-level`) y foco itinerante. Fila de unos 32 px (`py-1.5`, letra de 14, icono y flecha de 16); en
`sm`, letra de 12. Cada nivel entra 12 px más una línea. Selección única o múltiple con casilla e
indeterminado. Sin usos en el producto.

## Cómo lo resuelven otros

### Apple HIG · Outline views
<https://developer.apple.com/design/human-interface-guidelines/outline-views>
- El árbol con triángulos es solo de macOS: «no se admite en iOS ni iPadOS».

### Apple HIG · Disclosure controls
<https://developer.apple.com/design/human-interface-guidelines/disclosure-controls>
- En iOS, `DisclosureGroup` abre un grupo en su sitio; sirve para ocultar detalle, no para jerarquías.

### Material 3 · Lists (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/List.md>
- Una fila que se abre debe anunciar si está abierta o cerrada, con las acciones de TalkBack.

### Ant Design Mobile · TreeSelect y CascaderView
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/cascader-view/index.en.md>
- Un nivel por columna o por pestaña, con filas de 50 px. Su `TreeSelect` está marcado para reescribir.

## Decisión para Vaho

Solo web, como dice la matriz. Si una pantalla lo pide, un nivel por pantalla, como Archivos de iOS.

- **Medidas.** En la app no hay árbol. Cada nivel es una lista de `NavRow` de 56 pt.
- **Al tocar.** Tocar una fila entra al nivel siguiente; volver es el gesto del sistema.
- **Estados.** Ninguno propio: cada nivel es una pantalla con su lista.
- **Disposición.** Una pantalla por nivel, en una columna.
- **Lector.** La profundidad la da la pila: cada pantalla lleva su título.
- **Solo en la app.** Nada: no se construye.
- **Solo en la web.** Abrir en su sitio, flechas del teclado y la selección en cascada.

## Diferencias con la matriz

Ninguna en clase. Un ajuste a `WEB_COMPACTA`: con dedo, las filas de 32 px son chicas. Deben llegar a
44 px de toque.

## Dudas abiertas

- La selección múltiple con propagación no tiene forma clara en la pila. Se decide si llega.
