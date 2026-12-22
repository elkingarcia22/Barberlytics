# FormSection en móvil

## Pieza web actual

`src/components/forms/FormSection.tsx`. Un `Card` (`rounded-2xl`, `shadow-card`, relleno `p-card`) con
título de 18 en negrita, descripción de 14 y acciones a la derecha. Los campos van separados 24 px
(`space-y-6`). Dos usos hoy, en identidad de marca.

Nativa: `apps/mobile/src/vaho/forms/FormSection.tsx` (beta). Título `eyebrow` de 13 en mayúsculas con
`role="header"`, superficie `rounded-2xl` con 16 pt de relleno y campos separados 20. La descripción pasa
debajo del grupo, con letra de 15.

## Cómo lo resuelven otros

### Apple HIG · Lists and tables
<https://developer.apple.com/design/human-interface-guidelines/lists-and-tables>
- El estilo agrupado usa cabecera, pie y espacio para separar grupos de datos.

### Material 3 · Lists (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/List.md>
- Filas con texto de apoyo y el control al final; no hay tarjeta por grupo.

### Ant Design Mobile · Form
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/form/index.en.md>
- `Form.Header` agrupa campos y `mode="card"` mete cada grupo en una superficie redondeada.

### Polaris · Form layout
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/layout-and-structure/form-layout.mdx>
- Los campos se apilan en vertical; en fila solo los que se leen juntos, como ciudad y código.

## Decisión para Vaho

La matriz acierta: grupo de lista insertado, como Ajustes.

- **Medidas.** Título de 13, superficie de 16 pt de relleno, campos a 20 y nota de 15.
- **Al tocar.** No se toca: agrupa.
- **Estados.** Con y sin título, con acciones y con letra grande (el título se parte).
- **Disposición.** Título arriba, campos en la superficie, nota debajo; sin sombra.
- **Lector.** Título como encabezado para saltar de sección.
- **Solo en la app.** La nota debajo del grupo.
- **Solo en la web.** La sombra y los atributos HTML.

## Diferencias con la matriz

Ninguna.

## Fallos de la web vistos

- Lector: `CardTitle` es un `div`; el título no es encabezado y no se puede saltar a él.

## Dudas abiertas

- En Android Material no pone superficie por grupo. ¿Vaho usa la misma superficie en las dos? Hoy sí,
  con los tokens de Vaho.
