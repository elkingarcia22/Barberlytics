# Switch

Interruptor de dos estados con efecto inmediato, en dos tamaños (32px y 24px de ancho). Úsalo para preferencias que se aplican al instante; para opciones que se envían con un formulario, prefiere Checkbox.

Familia: Primitivos · Doc: `/docs#/components/switch` · Fuente: `src/components/ui/switch.tsx`

```ts
import { Switch } from "@/components/ui/switch"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `size` | `"default" \| "sm"` | `"default"` | 32×18px o 24×14px. El pulgar se ajusta solo. |
| `checked / defaultChecked` | `boolean` |  | Estado controlado o inicial. |
| `onCheckedChange` | `(checked: boolean) => void` |  | Se dispara al conmutar. |
| `disabled` | `boolean` | `false` | Cursor not-allowed y opacidad al 50%. |
| `aria-invalid` | `boolean` |  | Pinta el borde y el anillo en destructivo. |
| `...props` | `React.ComponentProps<SwitchPrimitive.Root>` |  | Incluye `name` y `value` para formularios nativos. |

## Cuándo usarlo

- Se enciende o apaga algo y se aplica al instante.

Es otra pieza si:

- Hay que guardar para que cuente → `checkbox`
- Son dos opciones equivalentes → `segmented-control`
- Es un botón de una barra de formato → `toggle`

## Guías

- Sí: Aplica el cambio al instante; si necesita «Guardar», usa Checkbox.
- Sí: Etiqueta siempre: Label con `htmlFor` o `aria-label` en listas densas.
- Sí: Escribe la etiqueta en positivo («Recordatorios»), no en negativo («No enviar»).
- No: No agrupes varios switches que dependan entre sí sin explicarlo en la ayuda.

Relacionados: checkbox, label, segmented-control

## Ejemplos

### Controlado con etiqueta

El Label con `htmlFor` hace que el texto también conmute el interruptor.

```tsx
const [checked, setChecked] = React.useState(true);

<Switch id="notify" checked={checked} onCheckedChange={setChecked} />
<Label htmlFor="notify">Notificarme por correo</Label>
```

### Lista de preferencias

Título, línea de ayuda y el interruptor alineado a la derecha; cada fila es independiente.

```tsx
<div className="divide-y rounded-xl border bg-surface">
  {settings.map((s) => (
    <div key={s.id} className="flex items-center justify-between gap-4 px-4 py-3">
      <div className="flex flex-col">
        <Label htmlFor={s.id}>{s.title}</Label>
        <span className="text-xs text-text-secondary">{s.hint}</span>
      </div>
      <Switch id={s.id} checked={enabled[s.id]} onCheckedChange={(v) => setEnabled({ ...enabled, [s.id]: v })} />
    </div>
  ))}
</div>
```

### Tamaño sm en listas densas

El tamaño pequeño encaja en popovers y paneles de configuración de columnas.

```tsx
<label className="flex items-center justify-between text-[13px]">
  {column}
  <Switch size="sm" checked={visible.includes(column)} onCheckedChange={toggle(column)} aria-label={`Mostrar ${column}`} />
</label>
```

### Deshabilitado

```tsx
<Switch checked disabled />
<Switch disabled />
```

## Con datos reales

### Cambia al instante y vuelve si falla

El interruptor se mueve sin esperar. Con «Que falle», regresa a donde estaba y lo avisa.

- `onMutate` lo mueve antes de que conteste el servidor: se siente inmediato.
- `onError` lo devuelve. Sin eso, la pantalla diría algo que no se guardó.
- Mientras guarda no se toca, para que dos respuestas no se crucen.

```tsx
const [enabled, setEnabled] = React.useState(settings.reminders);

const save = useMutation({
  mutationFn: saveReminders,
  onMutate: (next) => setEnabled(next),
  onError: (error, next) => {
    setEnabled(!next);
    toastError(error);
  },
});

<Label htmlFor="reminders">Recordatorios por mensaje</Label>
<Switch id="reminders" checked={enabled} disabled={save.isPending} onCheckedChange={(next) => save.mutate(next)} />
```
