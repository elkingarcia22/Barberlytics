# DataListActionRail

La barra flotante de una pantalla con lista, ya cableada: concentra todo lo que se puede hacer y cambia de contenido según lo marcado. Por debajo de 1024px las acciones salen en una fila dentro de la pantalla (`CompactActionsRow`) y, con filas marcadas, en una barra abajo. El reparto lo decide el mismo código: girar el teléfono no cambia lo que se puede hacer. Sin selección muestra las acciones de la pantalla y su primaria; con un registro esas desaparecen —no se apilan— y entran el recuento y lo que se puede hacer con él; con varios se caen las individuales y el recuento pasa a la etiqueta. Quien la usa declara las acciones y su ámbito; los modos, el escalonado de entrada y el plegado los resuelve la barra.

Familia: Action rail · Doc: `/docs#/components/data-list-action-rail` · Fuente: `src/components/action-rail/DataListActionRail.tsx`

```ts
import { DataListActionRail } from "@/components/action-rail"
```

## Props

### `DataListActionRail`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `—` | `responsive` |  | No hay nada que configurar. Por debajo de 1024px, la barra deja su sitio a la fila de la pantalla: la `primary` en su icono, a la derecha, y las demás en «⋮». Es el mismo corte en que el sidebar pasa a ser un cajón. |
| `roundPrimary` | `boolean` | `false` | En pantalla chica, la principal como botón redondo (`ActionFab`) y sin fila. Solo para una pantalla que lo llena todo y ya enseña sus demás acciones: la agenda. |
| `actions` | `RailActionSpec[]` |  | Lo que se puede hacer, declarado una vez. Cada una dice su `scope`, y la barra elige cuáles enseña. |
| `selectedCount` | `number` |  | Cuántos registros hay marcados. Es lo único que decide el modo. |
| `onClearSelection` | `() => void` |  | La ✕ del recuento: suelta las marcas sin tocar las filas. |
| `gender` | `"f" \| "m"` | `"m"` | Concordancia del recuento: «3 seleccionadas» frente a «3 seleccionados». |
| `inlineLimit` | `number` | `5` | Cuántas caben antes de plegarse al menú «más». |
| `locked` | `boolean` | `false` | Una decisión inmersiva se adueñó de una fila: la barra se desmonta en vez de ofrecer algo que no viene a cuento. |
| `layoutKey` | `string` |  | Con qué nombre se guarda la elección de «Editar acciones». Por defecto, la ruta de la pantalla con los ids cambiados por `:id`: la ficha de un cliente y la de otro comparten elección. |
| `isBlocked` | `boolean` | `false` | Un panel modal tomó la pantalla: la barra se recoge a su pastilla y deja de responder. Vuelve sola al cerrarlo. |

### `RailActionSpec`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `scope` | `("screen" \| "single" \| "bulk")[]` |  | `screen` sin selección; `single` solo con un registro; `bulk` con varios. Duplicar suele ser `["single", "bulk"]`. |
| `primary` | `boolean` |  | La acción rellena que cierra la fila. Solo una, y solo con `scope: ["screen"]`. |
| `overflow` | `boolean` |  | La pliega en el menú «más acciones» en vez de darle sitio en la barra. Es para lo que se configura una vez, como un alta de catálogo o una regla. Sigue estando, pero no compite con lo que se hace a diario. El plegado por `inlineLimit` es otra cosa: aquel es por sitio, este es por peso. |
| `filter / active` | `boolean / boolean` |  | Un filtro rápido de la pantalla («Sin confirmar»), no una acción: no sale en la barra hasta que alguien lo elige en «Editar acciones» (ajustes de la barra), y entonces se enciende y se apaga desde ahí. `active` lo pinta pulsado. Sigue también en el panel de Filtros de la pantalla. Se declara con `railFilterAction({ id, label, icon, active, onToggle })`. |
| `group / value` | `"view" \| "do" \| "settings" / string` |  | En pantalla chica, en qué grupo de la hoja de «⋮» sale y qué valor enseña a la derecha («Día»). Sin `group`, un filtro va a «Ver» y lo demás a «Hacer»; lo peligroso siempre va al final. |
| `tone` | `"default" \| "danger"` | `"default"` | `danger` tiñe la acción destructiva. |
| `countInLabel` | `boolean` |  | Añade el recuento a la etiqueta con varios marcados: «Duplicar (3)». |
| `confirm` | `{ title: string; description?: string; confirmLabel?: string; cancelLabel?: string }` |  | Pide el sí antes de correr, para lo que no tiene vuelta (cancelar envíos, borrar). Pasa las acciones por `useRailConfirm(actions)` y monta el `dialog` que devuelve: la barra, el botón flotante y la cabecera preguntan con la misma ventana; `tone: "danger"` la vuelve destructiva. |
| `blockedReason` | `string \| null` |  | Por qué no se puede ahora. La deja a la vista y apagada, con el motivo: explicar vale más que esconder. |

## Cuándo usarlo

- Una pantalla con lista concentra sus acciones, que cambian con lo marcado.

Es otra pieza si:

- No hay lista y la barra es a medida → `action-rail-shell`
- Está dentro de un panel por pasos → `drawer-action-rail`
- Es la acción de una sola fila → `row-actions-menu`

## Guías

- Sí: Deja que la selección *sustituya* las acciones de la pantalla; apilarlas obliga a leer dos grupos para encontrar uno.
- Sí: Marca como `single` lo que de verdad solo vale para un registro: abrirlo, renombrarlo, ver su detalle.
- Sí: Usa `countInLabel` en lo que actúa sobre todo lo marcado, para que se lea a cuántos va a afectar antes de pulsar.
- Sí: Si la barra manda, deja la cabecera de la pantalla sin botones: tenerlos en los dos sitios es tenerlos duplicados.
- Sí: Marca con `overflow` lo que se configura una vez y se olvida. Así la barra enseña de un vistazo lo que de verdad se hace a diario.
- Sí: Declara como `filter` los filtros que alguien querría tener a un toque: así se pueden elegir en «Editar acciones» sin ocupar sitio de serie.
- Sí: Prueba la pantalla estrecha. Ahí las acciones pasan al botón flotante y las etiquetas se leen enteras: una etiqueta larga se nota antes que en la barra.
- No: No pongas más de una acción `primary`: la fila se cierra con una sola y dos compiten.
- No: No escondas una acción que no se puede usar ahora; dale `blockedReason` y explica por qué.
- No: No la montes en una pantalla sin selección ni acciones propias: ahí la barra es un marco vacío.
- No: No pliegues con `overflow` una sola acción: un menú de un ítem cuesta más de abrir que el icono que sustituye.

Relacionados: action-rail-shell, rail-button, rail-selection-chip, rail-overflow-menu, data-list-block

## Ejemplos

### Los tres modos

Marca una fila y luego otra. Al cambiar de contexto la barra vuelve a animar sus acciones. Sin ese redisparo, el cambio se lee como un cambio mudo de iconos y nadie lo nota.

```tsx
<DataListActionRail
  actions={ACCIONES}
  selectedCount={selected.size}
  onClearSelection={clear}
  gender="f"
/>
```

### Los tres pesos de una pantalla

Sin nada marcado las acciones no valen lo mismo, y la fila va de menor a mayor peso. Abre el «⋮» con lo que se configura una vez (aquí «Recordatorios», con `overflow`). Siguen las de a diario y la principal la cierra. Con la lista plana, crear y configurar compiten por la misma mirada.

```tsx
<DataListActionRail
  actions={[
    { id: "compare", label: "Comparar", icon: <GitCompare />, scope: ["screen"] },
    { id: "rules", label: "Recordatorios", icon: <Settings2 />, scope: ["screen"], overflow: true },
    { id: "create", label: "Nueva cita", icon: <Plus />, scope: ["screen"], primary: true },
  ]}
  …
/>
```

### Cuando no caben

Con `inlineLimit={2}` lo que sobra se pliega en un menú «más». Si sobrara una sola acción no se plegaría: un menú de un ítem cuesta más que un icono de más.

```tsx
<DataListActionRail actions={ACCIONES} inlineLimit={2} … />
```
