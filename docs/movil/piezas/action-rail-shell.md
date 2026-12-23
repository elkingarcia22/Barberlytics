# ActionRailShell en móvil

> **Desde el 22 dic 2026 manda `docs/movil/REGLAS.md`, reglas 3 y 4.** Lo de abajo es la investigación; donde la contradiga, vale esto:
> en la web chica, `ActionFab` es el botón redondo; la selección tiene su propia barra abajo y las demás acciones van al «⋯» de la cabecera.

## Pieza web actual

`src/components/action-rail/ActionRailShell.tsx`. La barra flotante oscura: 56 px de alto dentro de una
zona de 64, hasta 800 px de ancho, `rounded-3xl` y botones de 40. Se arrastra, gira a vertical (56 de
ancho), se recoge en una raya de 6 px y se oculta sola. Bajo 1024 px la sustituye `ActionFab`.

Sin versión nativa. Decidida en la ola G como `SelectionToolbar`.

## Cómo lo resuelven otros

### Apple HIG · Toolbars
<https://developer.apple.com/design/human-interface-guidelines/toolbars>
- La barra actúa sobre el contenido de la vista. Pocos ítems, que se distingan y se toquen. Lo menos
  usado va a un menú «Más». Personalizarla es cosa de iPad y Mac.

### Apple HIG · Tab bars
<https://developer.apple.com/design/human-interface-guidelines/tab-bars>
- Las pestañas son para navegar; para actuar sobre la vista, una barra de herramientas. Ocultar las
  pestañas hace olvidar dónde estás: solo mientras dura un modo.

### Material 3 · Floating toolbar (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/FloatingToolbar.md>
- Barra flotante horizontal o vertical, que desborda a un menú lo que no cabe, puede ir con un FAB y se
  oculta al bajar (no con TalkBack activo).

### Polaris · Index table
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/tables/index-table.mdx>
- En pantallas chicas se pueden quitar las acciones en lote, pero solo si no son esenciales. En Vaho lo
  son (confirmar tres citas), así que se quedan.

## Decisión para Vaho

- **Medidas.** iOS: barra del sistema de 44 pt (`Stack.Toolbar` abajo). Android:
  `HorizontalFloatingToolbar` de 64 dp. Cada botón se toca en 44 pt o 48 dp.
- **Al tocar.** Aparece al marcar la primera fila y sale con «Listo». Sin arrastre ni doble toque.
- **Estados.** Oculta, visible, con acción bloqueada y con acción en curso.
- **Disposición.** Abajo, en lugar de las pestañas. Tres botones en iPhone, cuatro en Android, resto en «⋯».
- **Lector.** «Modo selección, 3 seleccionadas» al entrar; cada botón con verbo y número.
- **Solo en la app.** Ocultar las pestañas mientras se selecciona.
- **Solo en la web.** Arrastrar, girar, ocultarse sola y «Editar acciones».

## Diferencias con la matriz

Ninguna. La nota de la matriz («al seleccionar filas, una barra de selección abajo») es la buena.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- La barra es de Vaho en las dos plataformas, no `Stack.Toolbar` ni la barra flotante de Material: con una sola se prueba una vez.
- Esconde las pestañas con `useHideTabBar`, que las devuelve al salir.
- Si solo sobra una acción, se ve también: un «Más» con una cosa dentro no ahorra nada. Es la regla de la web.

## Dudas abiertas

- ¿Ocultar las pestañas nativas sin volver a montar la pantalla funciona en Expo Router? Lo prueba la ola G.
- En la web chica, ¿la selección pasa a barra fija abajo como en la app? Lo recomiendo.
