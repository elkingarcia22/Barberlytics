# ContextMenu en móvil

## Pieza web actual

`src/components/ui/context-menu.tsx`. Radix: se abre con clic derecho. Globo de 160 px de ancho mínimo,
radio de 12, `p-2`; filas de 14 px (`py-1.5`, unos 32 px) que crecen a 44 con dedo. Casillas, radios,
submenús y atajos. Ninguna pantalla lo usa directo: solo `RowContextMenu`.

Nativa: `apps/mobile/src/vaho/overlays/ContextMenu.tsx` (+ `.ios.tsx`). iOS: menú contextual del
sistema con la fila como vista previa. Android y web: la pulsación larga abre la hoja de acciones
(filas de 48, «Cancelar» de 48) con el nombre de lo que se toca, y vibra.

## Cómo lo resuelven otros

### Apple HIG · Context menus
<https://developer.apple.com/design/human-interface-guidelines/context-menus>
- Pocas acciones y también a la vista en otro sitio. Sin atajos. Un nivel de submenú. Lo que no
  aplica se esconde. Lo destructivo al final, en rojo. Rara vez lleva título.

### Material 3 · Menus (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Menu.md>
- Estilo propio de menú contextual y menús emergentes anclados.

### Ant Design Mobile · ActionSheet
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/action-sheet/index.en.md>
- Hoja con acción peligrosa, descripción y «Cancelar».

## Decisión para Vaho

Confirmo la ola D y la nativa.

- **Medidas.** iOS, las del sistema; Android, filas de 48 dp.
- **Al tocar.** Mantener pulsado. En una lista que selecciona, en Android eso selecciona y las
  acciones van al deslizar (DECISIONES).
- **Estados.** Cerrado y abierto; lo que no aplica no se muestra.
- **Disposición.** iOS sobre la fila agrandada; Android desde abajo.
- **Lector.** Toda acción del menú está también a la vista: nadie depende de mantener pulsado.
- **Solo en la app.** Vista previa y vibración.
- **Solo en la web.** Atajos, casillas, radios y submenús anidados.

## Diferencias con la matriz

Ninguna en clase ni ola. `WEB_COMPACTA` dice «pulsación larga abre la hoja de acciones»; en la web eso
lo hace la nativa por `react-native-web`, pero `ui/context-menu` sigue abriendo el globo.

## Fallos de la web vistos

- Nada avisa de que el elemento tiene menú contextual; con lector o con dedo no se descubre.

## Dudas abiertas

- De memoria: Radix abre el menú con una pulsación de unos 700 ms en pantallas táctiles. No lo vi en su
  documentación.
- ¿TalkBack ofrece «mantener pulsado» cuando la fila solo tiene `onLongPress`? Hay que probarlo.
