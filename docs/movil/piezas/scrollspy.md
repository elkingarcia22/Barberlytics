# Scrollspy en móvil

## Pieza web actual

`src/components/navigation/Scrollspy.tsx`. Índice que resalta la sección visible con
`IntersectionObserver`. Vertical (entradas de 14 px, 12 las de nivel 2, unos 32 px de alto) o tira
horizontal con scroll. El único uso, `HelpArticlePage`, lo esconde bajo 1024 px (`hidden lg:block`).

No va a la app: la matriz la marca «web».

## Cómo lo resuelven otros

### Apple HIG · Segmented controls
<https://developer.apple.com/design/human-interface-guidelines/segmented-controls>
- Unos cinco segmentos como máximo en iPhone, y para vistas, no para párrafos.

### Material 3 · Tabs
<https://github.com/material-components/material-components-android/blob/master/docs/components/Tabs.md>
- Pestañas desplazables de 48 dp y 72 dp de ancho mínimo, para cambiar de grupo de contenido.

### Ant Design Mobile · Tabs
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/tabs/index.en.md>
- Con `position: sticky` se fijan arriba de una lista agrupada.

### Apple HIG · Scroll views
<https://developer.apple.com/design/human-interface-guidelines/scroll-views>
- Desplazamiento automático solo lo necesario.

## Decisión para Vaho

Confirmo «web». En la app no hay índice: el artículo se lee bajando y los títulos son encabezados.

- **Medidas.** Títulos de sección de 20 pt.
- **Al tocar.** Bajar con el dedo; el rotor de VoiceOver y TalkBack saltan por encabezados.
- **Estados.** No tiene: no hay sección activa.
- **Disposición.** Una columna, sin lateral.
- **Lector.** `accessibilityRole="header"` en cada título.
- **Solo en la app.** El salto por encabezados del lector.
- **Solo en la web.** Índice, desplazamiento suave y `#id`.

## Fallos de la web que vi

- Las entradas son `<a>` sin el `::after` de 44: con el dedo, la tira horizontal se toca en unos 32 px.

## Diferencias con la matriz

Cambio `WEB_COMPACTA`. Dice «Pestañas con scroll horizontal arriba», pero la web hoy lo esconde, y es
lo correcto: pestañas que se mueven solas mientras lees distraen y no caben más de cinco. Propongo:
«Se oculta: los títulos del artículo son encabezados para el lector».

## Dudas abiertas

- Si un artículo pasa de unas diez secciones, ¿hace falta un «En esta página» que abra una hoja?
