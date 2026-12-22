# DropdownMenu en móvil

## Pieza web actual

`src/components/ui/dropdown-menu.tsx`. Radix: globo de 160 a 384 px, radio de 12, `p-2`. Filas de 14
px (`px-2.5 py-1.5`, unos 32 px) que crecen a 44 con dedo. `FluidHighlight` sigue al puntero. Casillas,
radios, submenús, atajos (`Shortcut`) y `variant="destructive"`. Bajo 1024 px sigue anclado
(DECISIONES). 21 piezas encima.

Nativa: `apps/mobile/src/vaho/overlays/Menu.tsx` (+ `.ios.tsx`). El «⋯» mide 36 y se toca en 44 y
dice «Más acciones». iOS: menú del sistema anclado. Android y web: hoja de acciones (filas de 48);
un submenú abre una segunda hoja con su nombre.

## Cómo lo resuelven otros

### Apple HIG · Menus
<https://developer.apple.com/design/human-interface-guidelines/menus>
- Lo importante primero, grupos con separador, lo no disponible atenuado, submenú con chevrón.

### Apple HIG · Pull-down buttons
<https://developer.apple.com/design/human-interface-guidelines/pull-down-buttons>
- El botón que abre acciones ligadas a lo que hay en pantalla.

### Material 3 · Menus (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Menu.md>
- Menú desplegable anclado (elevación 3 dp) y menú expuesto para elegir un valor.

### Ant Design Mobile · ActionSheet
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/action-sheet/index.en.md>
- Hoja con «Cancelar», descripción y acción peligrosa.

## Decisión para Vaho

Confirmo la ola A y la nativa.

- **Medidas.** «⋯» de 36 con blanco de 44; filas de 48 dp en la hoja.
- **Al tocar.** Tocar y elegir; sin fila activa.
- **Estados.** Desactivada (se ve, no responde), destructiva y elegida con «✓».
- **Disposición.** iOS anclado; Android desde abajo.
- **Lector.** «Más acciones» y cada fila con su verbo.
- **Solo en la app.** El título de la hoja y la vibración del sistema.
- **Solo en la web.** Atajos, `inset`, `align`, `side`, `sideOffset`, `FluidHighlight` y submenús
  anidados.

## Diferencias con la matriz

Ninguna en clase ni ola. `WEB_COMPACTA` dice «Hoja de acciones», pero DECISIONES dejó
`DropdownMenuContent` anclado bajo 1024 px y la ola G lo pasa pieza por pieza. Hoy el texto describe
la meta, no lo que pasa.

## Fallos de la web vistos

- `FluidHighlight` sigue al puntero; en la web táctil un toque dispara el hover y la píldora salta (ya
  anotado en la ola B).

## Dudas abiertas

- ¿Se aplanan los submenús en Android para no abrir dos hojas seguidas?
