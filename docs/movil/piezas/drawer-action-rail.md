# DrawerActionRail en móvil

## Pieza web actual

`src/components/action-rail/DrawerActionRail.tsx`. Zona de 72 px al pie de un cajón con una barra
oscura de 56: pista de texto de 12, herramientas y acciones con `DrawerRailButton` (36 px, texto de
12,5, cuatro variantes). Se recoge en una raya. Sin usos.

## Cómo lo resuelven otros

### Apple HIG · Sheets
<https://developer.apple.com/design/human-interface-guidelines/sheets>
- En una hoja, «Cancelar» arriba a la izquierda y la acción que confirma arriba a la derecha o en el pie.

### Material 3 · Bottom sheets (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/BottomSheet.md>
- La hoja lleva su contenido y sus acciones; el asa es opcional.

### Ant Design Mobile · ActionSheet
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/action-sheet/index.en.md>
- Las acciones secundarias de una tarea, juntas en una hoja con «Cancelar».

## Decisión para Vaho

Se absorbe en `KeyboardFooter`.

- **Medidas.** Botón principal a lo ancho de 44 pt o 48 dp, letra de 17, y «⋯» de 44.
- **Al tocar.** Principal o «⋯»; el pie sube con el teclado.
- **Estados.** Con teclado, sin teclado y principal en curso.
- **Disposición.** Pie fijo sobre el área segura.
- **Lector.** El principal dice su verbo; el «⋯», «Más acciones».
- **Solo en la app.** Seguir al teclado con `KeyboardStickyView`.
- **Solo en la web.** La raya recogida, herramientas sueltas y cuatro variantes de botón.

## Diferencias con la matriz

La matriz la marca «se transforma». Es «se absorbe» en `keyboard-footer`, como ya dice la ola G.

## Dudas abiertas

- ¿Se retira también de la web? Cero usos.
