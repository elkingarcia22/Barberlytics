# Timeline

Línea de tiempo de eventos: un punto o icono de 24px sobre una línea vertical continua, con título, hora y una descripción o cuerpo opcional. Úsala para historiales (de una cita, de un cliente) y registros de actividad.

Familia: Datos · Doc: `/docs#/components/timeline` · Fuente: `src/components/data-display/Timeline.tsx`

```ts
import { Timeline, TimelineItem } from "@/components/data-display/Timeline"
```

## Props

### `Timeline`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `align` | `"left" \| "alternate"` | `"left"` | Lado de los eventos respecto a la línea. |

### `TimelineItem`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `icon` | `React.ReactNode` |  | Icono de 12px dentro del punto. Sin él se dibuja un punto sólido. |
| `tone` | `"default" \| "primary" \| "positive" \| "negative" \| "warning"` | `"default"` | Color del punto y del icono. |
| `title` | `React.ReactNode` |  | Qué pasó, en pocas palabras. |
| `time` | `React.ReactNode` |  | Fecha u hora, alineada a la derecha con dígitos tabulares. |
| `description` | `React.ReactNode` |  | Una línea de contexto bajo el título. |
| `children` | `React.ReactNode` |  | Cuerpo libre bajo la descripción. |

## Cuándo usarlo

- Se cuenta qué pasó y cuándo: el historial de un cliente, la actividad de una cita.

Es otra pieza si:

- Son pasos por completar → `stepper`
- Son muchos registros que se buscan o filtran → `data-list-block`
- Es un camino con etapas y vuelta → `journey-loop`

## Guías

- Sí: Ordena del más reciente al más antiguo salvo que el flujo sea cronológico (un historial de una cita).
- Sí: Escribe títulos en pasado y con sujeto («Recordatorio enviado a Andrés»).
- Sí: Usa la hora relativa («hace 2 h») en actividad reciente y la fecha absoluta en historiales.
- No: No mezcles más de dos tonos de color en la misma lista si no son estados reales.
- No: No pongas formularios dentro del cuerpo; enlaza a la pantalla correspondiente.
- No: No uses `alternate` en columnas de menos de 480px.

Relacionados: status-badge, stepper, badge, avatar

## Ejemplos

### Historial de una cita

Los tonos señalan el hito (`primary` al reservar, `positive` si vino, `warning` si hay algo pendiente). El cuerpo admite cualquier nodo: aquí, lo que escribió el cliente.

```tsx
<Timeline>
  <TimelineItem icon={<UserPlus />} tone="primary" title="Primera reserva" time="12 dic, 9:14 a. m." description="Llegó desde Instagram." />
  <TimelineItem icon={<MessageSquare />} title="Recordatorio enviado" time="13 dic, 10:02 a. m." />
  <TimelineItem icon={<CalendarCheck />} tone="positive" title="Vino a su cita" time="14 dic, 3:30 p. m.">
    <blockquote>«Muy buen corte. Vuelvo en un mes.»</blockquote>
  </TimelineItem>
  <TimelineItem icon={<Clock />} tone="warning" title="Falta agendar la próxima" time="Antes del 14 ene" />
</Timeline>
```

### Tonos

Sin icono, el punto es un círculo sólido del color del tono. Reserva `negative` para lo que falló o se perdió.

```tsx
<TimelineItem tone="default" title="Nota agregada" />
<TimelineItem tone="primary" title="Cita creada" />
<TimelineItem tone="positive" title="Cita confirmada" />
<TimelineItem tone="warning" title="Llega 12 min tarde" />
<TimelineItem tone="negative" icon={<XCircle />} title="No vino" />
```

### Alternada

`align="alternate"` reparte los eventos a ambos lados de la línea; funciona bien en resúmenes anchos, no en paneles estrechos.

```tsx
<Timeline align="alternate">
  <TimelineItem … />
</Timeline>
```

### Con cuerpo enriquecido

El `children` va bajo la descripción: badges, adjuntos o un resumen del cambio.

```tsx
<TimelineItem icon={<Pencil />} title="Cambió los servicios" time="Hace 2 h" description="Se agregaron 2 a la cita.">
  <div className="flex flex-wrap gap-1.5">
    <Badge variant="secondary">Arreglo de barba</Badge>
    <Badge variant="secondary">Perfilado de cejas</Badge>
  </div>
</TimelineItem>
```
