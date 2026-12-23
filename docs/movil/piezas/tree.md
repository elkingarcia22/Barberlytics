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

Acordeones anidados: cada rama se abre en su sitio, a cualquier nivel (23 dic 2026). Antes era «solo web»; se cambió
porque una pantalla por nivel esconde el resto y para elegir varias personas hay que ver las sedes juntas.

- **Medidas.** Filas de 48 pt, letra de 17, tarjeta con radio de 16. Cada nivel entra 24 pt con su línea guía.
- **Al tocar.** La rama abre o cierra; la hoja se elige. Con `multiple`, la casilla de la rama marca todo lo de dentro.
- **Estados.** Abierto, cerrado, marcado, a medias, apagado y vacío.
- **Disposición.** Una columna. La flecha va a la derecha, como en `Accordion`.
- **Lector.** Nombre, cuenta, nivel y si está abierta. La casilla de una rama dice «con todo lo que tiene dentro».
- **Solo en la app.** Casilla y fila son dos toques distintos en una rama.
- **Solo en la web.** El teclado, `size="sm"`, `expandedIds` y elegir una rama con `single`.

Dos o tres niveles. Con más, el nombre queda arrinconado: parte en pasos o usa el buscador.

La cascada de la selección es la misma de la web: `src/components/data-display/treeSelection.ts`.
