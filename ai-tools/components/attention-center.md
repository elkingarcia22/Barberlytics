# AttentionCenter

Lo que una pantalla tiene por atender, en un solo elemento. Cerrado dice cuántos temas y casos hay y cuál es lo más urgente; abierto, como acordeón, enseña los temas del más urgente al menos (cuatro y «ver más»). Cada tema abre un panel con navegación —sus casos y, si hace falta, el detalle de uno— y cada caso trae su acción principal o «Ver el caso». No filtra la lista: el panel es donde se atiende.

Familia: Avisos · Doc: `/docs#/components/attention-center` · Fuente: `src/components/feedback/AttentionCenter.tsx`

```ts
import { AttentionCenter } from "@/components/feedback"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `label` | `string` |  | Cómo se anuncia la pieza a un lector de pantalla. |
| `topics` | `AttentionTopic[]` |  | Los temas, del más urgente al menos. Un tema con `count` 0 no sale. |
| `visible` | `number` | `4` | Cuántos temas se ven al abrir antes de «ver más». |
| `calmTitle / calmDetail` | `string` |  | Qué decir cuando no hay nada: la pieza se pinta en verde y no se despliega. |
| `title` | `string` |  | Reemplaza la frase «N temas por atender · N casos». |
| `icon / tone` | `GlyphIcon / AttentionTone` | `— / "warning"` | Icono y tono del disco y el filete cuando hay pendientes. |
| `defaultOpen` | `boolean` | `false` | Arranca desplegado. |
| `AttentionTopic` | `{ id, icon, label, hint, count, tone?, cases?, onOpen?, action? }` |  | `cases` abre el panel con ellos; sin casos, `onOpen` lleva a donde se atiende. `action` va en el pie del panel para todo el tema. |
| `AttentionCase` | `{ id, title, description?, leading?, meta?, action?, onView?, detail? }` |  | `action` es lo que se hace con el caso; sin ella, «Ver el caso» (`onView`). `detail` abre una página más adentro del panel. Las dos cierran el panel antes. |
| `data-testid` | `string` |  | Identificador para pruebas (`data-testid`) del contenedor. |

## Cuándo usarlo

- Una pantalla tiene varios temas por atender, cada uno con sus casos.

Es otra pieza si:

- Es un solo aviso con su decisión → `attention-strip`
- Es un mensaje fijo, sin casos → `alert`
- Hay que filtrar la lista → `filter-panel`

Trampas:

- Bajo 1024 px, los temas y sus casos ocupan la pantalla. Un solo «Volver» sube un nivel: del caso al tema y de ahí a la página.
- No filtra la lista de abajo: los casos se atienden dentro de su panel.

## Guías

- Sí: Úsalo arriba de una pantalla para todo lo que hay por atender en ella: un solo elemento, no una franja por motivo.
- Sí: Ordena los temas por urgencia: lo que cuesta dinero o clientes hoy, primero.
- Sí: Dale a cada caso su acción principal (llamar, escribir, cobrar, agendar); si no la tiene, basta con `onView`.
- Sí: Pon en `action` del tema lo que se hace con todos a la vez (ir a la cola, recordar a todos).
- No: No abras otro panel encima desde un caso: la acción y «Ver el caso» ya cierran el suyo.

Relacionados: attention-strip, drawer-shell, accordion, alert

## Ejemplos

### Abierto

Con `defaultOpen` arranca desplegado. Los temas salen en el orden en que se pasan: el orden es la prioridad.

```tsx
<AttentionCenter defaultOpen label="…" topics={topics} calmTitle="Todo al día" calmDetail="…" />
```

### Un solo tema con su propia cifra

Con un solo tema, la frase «1 tema por atender» dice poco. `title` pone la de la pantalla, como hace Transacciones con las cuentas sin cobrar.

```tsx
<AttentionCenter label="Por cobrar" title="1 cuenta sin cobrar ($45.000)" topics={[unpaid]} calmTitle="Todo cobrado" calmDetail="No quedan cuentas abiertas." />
```
