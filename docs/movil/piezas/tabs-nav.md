# TabsNav en móvil

## Pieza web actual

`src/components/navigation/TabsNav.tsx`. Una fila de píldoras para cambiar de vista: barra con
`px-8 py-3` y botones `rounded-full` con `px-4 py-1.5` y letra de 14 (unos 32 px de alto). La activa
va rellena en primario con `aria-current="page"`. No se usa en ninguna pantalla del producto: solo en
la doc.

No hay versión nativa y no la habrá: la ola A la absorbe en `segmented-control`.

## Cómo lo resuelven otros

### Apple HIG · Segmented controls
<https://developer.apple.com/design/human-interface-guidelines/segmented-controls>
- Para cambiar entre vistas muy relacionadas, un control segmentado. Unos cinco segmentos en iPhone,
  todos del mismo ancho, con sustantivos.
- Para secciones distintas de la app, la barra de pestañas, no un segmentado.

### Material 3 · Tabs (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Tabs.md>
- Pestañas primarias bajo la barra superior y secundarias dentro del contenido. Alto de 48 dp, raya
  de 2 dp y modo deslizable con un mínimo de 72 dp por pestaña.

### Ant Design Mobile · CapsuleTabs
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/capsule-tabs/index.en.md>
- La píldora existe como «otro estilo de pestañas» para listas y módulos. Mismo uso que `Tabs`.

### Polaris · Tabs
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/navigation/tabs.mdx>
- Una sola pieza de pestañas; la variante «fitted» para dos o tres en una columna estrecha.

## Decisión para Vaho

No se construye en la app. Lo que TabsNav hace (elegir una vista o un periodo) lo hace `ThemaTabs`,
que en el teléfono ya es el segmentado del sistema.

- **Medidas.** Web: píldoras de unos 32 px y letra de 14, con 32 px de relleno a los lados. App:
  `ThemaTabs` con el segmentado de 36 pt de alto visible y la tira deslizable de 48.
- **Al tocar.** Web: clic o Intro en cada píldora. App: tocar un segmento cambia la vista y vibra
  «selección».
- **Estados.** Web: activa y encima. App: los del segmentado del sistema; no hay «encima».
- **Disposición.** Web: fila sin scroll; a 375 px las píldoras no caben y la fila se sale. App: el
  segmentado a lo ancho o la tira que se desliza.
- **Lector.** Web: `button` con `aria-current="page"`, que dice «página actual» aunque no cambie de
  página. App: `tab` con «seleccionada» y «2 de 4».
- **Solo en la app.** El cambio automático a tira deslizable con más de cinco opciones o letra grande.
- **Solo en la web.** La pieza misma, sin uso en el producto.

## Diferencias con la matriz

Cambiaría la clase de «transforma» a «web» (ola «—», sin esfuerzo). No hay nada que transformar: la
app usa `thema-tabs`. Y propongo retirarla también de la web, con una línea en `RETIRED`, porque
duplica a `ThemaTabs` con otro dibujo.

## Fallos de la web vistos

- Los botones no tienen `data-slot="button"` ni `role="tab"`: con dedo no llegan a 44 px.
- `px-8` fijo y sin scroll: a 375 px la fila desborda.
- `aria-current="page"` para una vista: el rol justo es `tab` con `aria-selected`.

## Dudas abiertas

- ¿Se retira de la web? Si se queda, necesita `role="tab"` y la tira deslizable.
