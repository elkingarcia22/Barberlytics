# Checkbox en móvil

## Pieza web actual

`src/components/ui/checkbox.tsx`. Radix: casilla de 16 px (`size-4`), radio `rounded-xs`, marca de
14. Estados marcada, sin marcar y a medias (raya), desactivada y con error (`aria-invalid`). Con dedo,
el `::after` de `globals.css` da 44 px de toque. 23 archivos fuera de la doc.

Nativa: `apps/mobile/src/vaho/selection/Checkbox.tsx` con `SelectMark` de 24 (radio 6). Con `label`,
la fila mide 44 como mínimo (`min-h-11`); sin él, `hitSlop` hasta el blanco. Vibra «selección».

## Cómo lo resuelven otros

### Apple HIG · Toggles
<https://developer.apple.com/design/human-interface-guidelines/toggles>
- La casilla es de macOS (marcada, vacía o con raya). En iOS, el interruptor va en una fila de lista.

### Material 3 · Checkbox (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Checkbox.md>
- Marcada, sin marcar y a medias, cada una con versión de error. Alto mínimo = blanco táctil.

### Ant Design Mobile · Checkbox
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/checkbox/index.en.md>
- Marca de 22 px, texto de 17 y `block` para ocupar la fila.

### Android · Accesibilidad
<https://developer.android.com/guide/topics/ui/accessibility/apps>
- Lo que se toca mide 48 × 48 dp como mínimo.

## Decisión para Vaho

Confirmo la ola C: la misma `SelectMark` en iOS y Android.

- **Medidas.** Marca de 24 pt; fila de 44 con `label` (48 dp en Android, ver diferencias).
- **Al tocar.** La fila entera; vibra «selección».
- **Estados.** Los de la web menos el foco.
- **Disposición.** Marca a la izquierda, texto y descripción a la derecha, una debajo de otra.
- **Lector.** `checkbox` con `mixed` a medias; la descripción es la pista.
- **Solo en la app.** `label`, `description` y la vibración.
- **Solo en la web.** `name`, `value` y el anillo de foco.

## Diferencias con la matriz

Ninguna en clase ni ola. Un ajuste: con `label`, la fila usa `min-h-11` (44) también en Android, donde
el mínimo es 48 dp. Sin `label` sí llega a 48 por `hitSlop`.

## Dudas abiertas

- ¿La fila con `label` sube a 48 dp en Android? Es un cambio pequeño en la nativa; no lo hago aquí.
