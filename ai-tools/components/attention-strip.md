# AttentionStrip

La franja de avisos: una sola fila que dice cuánto reclama atención y ofrece un botón por motivo. El ánimo va en el filete lateral y el disco del icono, no en un lavado de color sobre toda la fila.

Familia: Avisos · Doc: `/docs#/components/attention-strip` · Fuente: `src/components/feedback/AttentionStrip.tsx`

```ts
import { AttentionStrip, AttentionAction } from "@/components/feedback/AttentionStrip"
```

## Props

### `AttentionStrip`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `label` | `string` |  | Cómo se anuncia el grupo a un lector de pantalla (`aria-label`). |
| `icon` | `GlyphIcon` |  | Icono del disco a la izquierda de la franja. |
| `tone` | `"brand" \| "positive" \| "warning" \| "negative" \| "neutral"` | `"warning"` | Color del filete lateral y del disco del icono. |
| `title` | `string` |  | La cifra de arriba: cuánto reclama atención. |
| `detail` | `string` |  | La línea de abajo: qué hacer con la fila. |
| `children` | `React.ReactNode` |  | Los botones, un `AttentionAction` por motivo. |

### `AttentionAction`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `icon` | `GlyphIcon` |  | Icono del motivo; se colorea con `tone`. |
| `label` | `string` |  | Nombre del motivo. |
| `hint` | `string` |  | Explicación del aviso, mostrada en un tooltip. |
| `value` | `number` |  | Cifra del motivo, formateada con separador de miles (es-CO). |
| `tone` | `AttentionTone` | `"brand"` | Color del icono del botón cuando no está activo. |
| `active` | `boolean` | `false` | Se pinta encendido cuando el aviso es además un filtro puesto. |
| `onClick` | `() => void` |  | Qué pasa al pulsar el motivo. |

## Cuándo usarlo

- Hay un aviso con su decisión: una propuesta que se aplica o se descarta.

Es otra pieza si:

- Son varios temas con sus casos → `attention-center`
- Es un mensaje de sistema o un error → `alert`
- Confirma algo que acaba de pasar → `thema-toaster`

## Guías

- Sí: Una sola franja por bloque: agrupa varios motivos dentro con `AttentionAction`.
- Sí: Usa `active` cuando el aviso filtra la lista que está debajo.
- Sí: Escribe `hint` como una frase completa: es lo que explica el aviso.
- No: No apiles varias franjas del mismo tono para decir lo mismo.
- No: No pongas más de tres o cuatro acciones: la fila se vuelve una barra de menú.

Relacionados: attention-center, alert, badge, button, tooltip

## Ejemplos

### Acciones como filtro

Con `active` el botón se pinta encendido: el aviso además es un filtro puesto.

```tsx
const [active, setActive] = React.useState<string | null>(null);
const toggle = (id: string) => setActive((current) => (current === id ? null : id));

<AttentionStrip label="Citas por atender" icon={AlertTriangle} title="6 citas piden atención" detail="Toca un motivo para filtrar la agenda">
  <AttentionAction icon={Clock} label="Sin confirmar" hint="No respondieron el recordatorio." value={4} tone="warning" active={active === "unconfirmed"} onClick={() => toggle("unconfirmed")} />
  <AttentionAction icon={Banknote} label="Sin cobrar" hint="La cuenta sigue abierta." value={2} tone="negative" active={active === "unpaid"} onClick={() => toggle("unpaid")} />
</AttentionStrip>
```

### Tonos

El tono cambia solo el filete y el disco del icono; la superficie es la misma que la de las tarjetas.

```tsx
<AttentionStrip label="Todo al día" icon={CheckCircle2} tone="positive" title="Todo al día" detail="No queda nada por confirmar" />
<AttentionStrip label="Novedad" icon={Info} tone="brand" title="Ya puedes vender paquetes" detail="Ármalos desde Servicios" />
<AttentionStrip label="Cierre" icon={AlertTriangle} tone="negative" title="La caja de ayer sigue abierta" detail="Faltan $120.000 por cuadrar" />
<AttentionStrip label="Cerrado" icon={Clock} tone="neutral" title="El 25 no se abre" detail="La reserva en línea está cerrada" />
```

### Tono por acción

Cada `AttentionAction` colorea su propio icono según el motivo; la cifra se formatea con separador de miles.

```tsx
<AttentionStrip label="Recordatorios" icon={BellRing} tone="brand" title="1.240 recordatorios este mes" detail="Agrupados por resultado">
  <AttentionAction icon={CheckCircle2} label="Confirmados" hint="Respondieron que vienen." value={1024} tone="positive" onClick={goConfirmed} />
  <AttentionAction icon={Clock} label="Sin respuesta" hint="Les llegó y no respondieron." value={198} tone="warning" onClick={goUnanswered} />
  <AttentionAction icon={UserX} label="No llegaron" hint="El número no es válido." value={18} tone="negative" onClick={goFailed} />
</AttentionStrip>
```
