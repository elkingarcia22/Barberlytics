# CutLine en móvil

## Pieza web actual

`src/components/atmosphere/CutLine.tsx`. Separador de landing: 40 px de alto, línea de 1 px y tijeras de 20 que cruzan al entrar en pantalla (`useReveal`) y la dejan punteada.

## Cómo lo resuelven otros

### Apple HIG · Branding
<https://developer.apple.com/design/human-interface-guidelines/branding>
- La marca no quita atención al contenido; en apps de trabajo, discreta.

### Apple HIG · Motion
<https://developer.apple.com/design/human-interface-guidelines/motion>
- Evitar animaciones gratuitas y repetidas; respetar «Reducir movimiento».

### Material 3 · Motion
<https://m3.material.io/styles/motion/overview>
- El movimiento sirve para explicar un cambio, no para adornar.

### Material 3 · Divider (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Divider.md>
- 1 dp, a todo el ancho entre secciones o con sangría dentro de un grupo.

### Ant Design Mobile · Divider
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/divider/index.en.md>
- Horizontal o vertical, con texto opcional; sin animación.

## Decisión para Vaho

No se porta. En su lugar: `Separator` de 1 pt o 24 pt de espacio entre secciones.

- **Medidas.** Las del sustituto.
- **Al tocar.** No aplica: no hay nada que tocar.
- **Estados.** Sin estados animados en bucle.
- **Disposición.** No ocupa sitio en pantallas de trabajo de 375 pt.
- **Lector.** El lector lee el contenido real, no la decoración.
- **Solo en la app.** Nada propio.
- **Solo en la web.** La pieza entera, para la landing y la doc. La web bajo 1024 px la pinta igual.

## Diferencias con la matriz

Ninguna: solo web.

## Dudas abiertas

Ninguna.
