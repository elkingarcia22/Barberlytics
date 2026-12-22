# StatusBadge en móvil

## Pieza web actual

`src/components/data-display/StatusBadge.tsx`. Un `Badge` de 20 px de alto, letra de 12, `rounded-md` y
`px-2`, con un icono de 12 si el vocabulario lo trae. Ocho estados del sistema o el vocabulario del
módulo. El `hint` sale en un tooltip al pasar encima o al enfocar con Tab. `truncate` corta el nombre.

Nativa: `apps/mobile/src/vaho/data-display/StatusBadge.tsx`, sobre el `Badge` de la app.

## Cómo lo resuelven otros

### Apple HIG · Color
<https://developer.apple.com/design/human-interface-guidelines/color>
- El color nunca es la única forma de decir algo: va con texto o con forma.

### Android · Accesibilidad
<https://developer.android.com/guide/topics/ui/accessibility/principles>
- Usar señales además del color: forma, texto o vibración.

### Atlassian · Lozenge
<https://atlassian.design/components/lozenge/usage>
- No se toca y no se enfoca. Texto corto, porque lo que se corta no se puede leer.

### Polaris · Badge
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/feedback-indicators/badge.mdx>
- Una palabra por estado y en participio. Lo que dice el icono o el color lleva texto para el lector.

## Decisión para Vaho

Mismo vocabulario. Cambian la medida y la explicación.

- **Medidas.** Unos 24 pt de alto, letra de 13, `rounded-full` y 10 de relleno. Con `hint`, `hitSlop` de
  10 alrededor.
- **Al tocar.** Sin `hint` no se toca. Con `hint`, un toque abre el aviso del sistema con la explicación.
- **Estados.** Los ocho del sistema o los del módulo, en claro y oscuro. No hay «encima» ni foco.
- **Disposición.** En la fila, en `badge` de `ListItem`, junto a la cifra. Uno por fila.
- **Lector.** Dice el nombre del estado; con `hint`, es un botón y la explicación se oye como pista.
- **Solo en la app.** El aviso del sistema al tocar, porque el dedo no tiene «encima».
- **Solo en la web.** El tooltip, `truncate` y las props de un `div`.

## Diferencias con la matriz

Ninguna en clase. La ola B decía que el `hint` no se tocaba; la nativa lo abre con un toque. Es mejor:
también lo ve quien no usa lector.

## Dudas abiertas

- ¿El aviso del sistema es la mejor forma, o un popover pequeño junto al estado molestaría menos?
