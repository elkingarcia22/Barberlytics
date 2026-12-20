# Settings (beta)

Las filas de una configuración: el nombre y su explicación a la izquierda, el control a la derecha. Van agrupadas con un título, llevan cualquier control y hay una lista para encender y apagar.

Familia: Formularios · Doc: `/docs#/components/settings` · Fuente: `src/components/forms/Settings.tsx`

```ts
import { SettingsBlock, SettingsRow, SettingsSwitch } from "@/components/forms"
```

## Props

### `SettingsBlock`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `title, hint, action, footer` | `string · ReactNode` |  | El título del grupo, su explicación, un botón a la derecha y una nota al pie. |
| `variant` | `"plain" \| "card"` | `"plain"` | Sin caja o con la suya. |

### `SettingsRow`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `label, hint, icon` | `string · ReactNode · GlyphIcon` |  | Qué se ajusta y qué cambia al hacerlo. |
| `htmlFor` | `string` |  | El id del control, para que el nombre lo enfoque. |
| `layout` | `"columns" \| "inline" \| "stacked"` |  | Dos columnas, todo en una línea o el control debajo. |

### `SettingsSwitch`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `checked, onCheckedChange, disabled` | `boolean · (checked) => void · boolean` |  | El interruptor, controlado. |

## Cuándo usarlo

- Una pantalla de ajustes: nombre y explicación a la izquierda, control a la derecha.

Es otra pieza si:

- Es un formulario de alta o edición → `field`
- Es una lista de registros → `list-item`

Trampas:

- En `card` la ayuda (`hint`) no se ve: si es imprescindible, ponla en `footer`.
- Un campo que ocupa todo el ancho tapa el nombre en `card`: dale un ancho, como `w-32`.

## Guías

- Sí: Di en `hint` qué cambia, no cómo se usa el control.
- Sí: Agrupa por lo que la persona quiere lograr, no por tipo de control.
- No: No pongas `card` dentro de otra tarjeta.

Relacionados: field, form-section, switch

## Ejemplos

### En un cajón

Sin caja: el cajón ya es el marco.

```tsx
<SettingsBlock title="Seguimiento" hint="Cuándo se llama a quien no ha vuelto.">
  <SettingsSwitch label="Crear tareas" hint="Aparecen en «Por hacer»." checked={active} onCheckedChange={setActive} />
  <SettingsRow label="Días de espera" hint="Desde que debía volver." htmlFor="days">
    <NumberField id="days" value={days} onValueChange={setDays} min={1} max={60} />
  </SettingsRow>
</SettingsBlock>
```

### Con su tarjeta

Sobre el fondo de una página o de un panel.

```tsx
<SettingsBlock variant="card" title="Seguimiento">…</SettingsBlock>
```
