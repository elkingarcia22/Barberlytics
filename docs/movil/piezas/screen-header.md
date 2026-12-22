# ScreenHeader en móvil

## Pieza web actual

No hay pieza web. Su papel lo reparten `AppHeader` (barra de 56 px con botones de 32: menú, búsqueda,
avisos y cuenta) y `PageHeader`, que pone un `h1` de 24 px dentro del contenido y se va con el scroll.
Las migas del marco llevan de vuelta.

En la app existe: `apps/mobile/src/vaho/navigation/screenHeader.ts` (`screenHeaderOptions`). Configura
la cabecera del sistema: título grande que se pliega en iOS (`headerLargeTitleEnabled`), barra pequeña de
Material en Android, flecha de atrás sin texto (`headerBackButtonDisplayMode: "minimal"`) en el color
primario, sin sombra y con la letra de Vaho. Aún no trae `primaryAction`, `actions` ni `search`: la ola A
los propone sobre `Stack.Toolbar`.

## Cómo lo resuelven otros

### Apple HIG · Toolbars
<https://developer.apple.com/design/human-interface-guidelines/toolbars>
- El título grande pasa a título normal al empezar el scroll y vuelve arriba del todo.
- Título corto: menos de 15 caracteres, para dejar sitio a los controles. Nunca el nombre de la app.
- Atrás y Cerrar estándar, con su símbolo y sin texto «Atrás».
- Acciones importantes y la principal («Listo») en el borde final; siempre visibles.

### Material 3 · App bars (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/TopAppBar.md>
- Cuatro tipos: búsqueda, pequeña, *medium flexible* y *large flexible*. Las dos últimas se pliegan.
- Las *medium* y *large* antiguas quedan obsoletas.
- La barra puede volverse barra de acción contextual («1 seleccionado») hasta que se actúa o se cierra.
- La altura es `?attr/actionBarSize`; el título usa `TitleLarge`.

### Android · Accesibilidad
<https://developer.android.com/guide/topics/ui/accessibility/principles>
- Marcar los títulos como encabezado deja a TalkBack saltar entre ellos.

### Ant Design Mobile · NavBar
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/nav-bar/index.en.md>
- Para la web móvil: barra de 45 px con atrás, título y una zona derecha. `back` puede llevar texto o
  solo la flecha.

## Decisión para Vaho

La matriz acierta: es la cabecera del sistema y Vaho solo la viste.

- **Medidas.** Web: no hay pieza; `AppHeader` mide 56 px y el título de `PageHeader` 24. App: la altura
  es del sistema; cada botón se toca en 44 pt o 48 dp.
- **Al tocar.** Web: clic en las migas o el atrás del navegador. App: la flecha o el gesto del borde
  vuelven; el título grande se pliega con el scroll, sin vibrar.
- **Estados.** Web: uno solo, el título no cambia. App: grande y plegado en iOS; `large={false}` en las
  pantallas empujadas; Android siempre en la barra pequeña.
- **Disposición.** Web: barra de 56 px arriba, el título en el contenido. App: atrás, título y como mucho
  dos acciones; el resto en el menú «⋯».
- **Lector.** Web: `header`, las migas en un `nav` y el `h1` de la página. App: el sistema lee el título
  como encabezado; los botones de icono llevan `accessibilityLabel`.
- **Solo en la app.** El pliegue del título, el gesto de volver y la búsqueda dentro de la barra.
- **Solo en la web.** Las migas y el botón «Menú» que abre la barra lateral.

## Diferencias con la matriz

Ninguna en clase ni ola. `WEB_COMPACTA` dice «cabecera compacta de la web que se pliega con el scroll».
No está construida: hoy el `h1` de `PageHeader` se va con la página y `AppHeader` no recibe el título. Lo
dejo como está y lo marco como pendiente de la web.

## Fallos de la web vistos

- En pantalla chica el título de la pantalla desaparece al bajar: nada lo recoge en la barra de 56 px.

## Dudas abiertas

- No vi en ninguna página las alturas en pt de la barra de iOS (estándar y con título grande). Las que se
  suelen citar (44 y 96 pt) vienen de memoria.
- Android: ¿barra pequeña siempre, o la *large flexible* de Material hecha a mano? react-native-screens
  no la da.
- La API de acciones (`primaryAction`, `actions`, `menu`, `search`, `showAccount`) sigue sin construir.
