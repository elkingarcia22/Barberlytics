# AIPanel

Contenedor de insights de IA: una Card con la chispa en el título, acciones en la cabecera y pie opcional. Trae resueltos los estados de carga y vacío. Sus hijos suelen ser AIInsightCard apilados en una columna.

Familia: IA · Doc: `/docs#/components/ai-panel` · Fuente: `src/components/ai/AIPanel.tsx`

```ts
import { AIPanel } from "@/components/ai"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `title` | `string` | `"Insights de Clipper"` | Título junto a la chispa. |
| `description` | `string` |  | Subtítulo bajo el título. |
| `children` | `React.ReactNode` |  | Contenido, normalmente AIInsightCard. Se apila en una columna con gap. |
| `actions` | `React.ReactNode` |  | Botones a la derecha de la cabecera. |
| `footer` | `React.ReactNode` |  | Pie separado por una línea. |
| `loading` | `boolean` | `false` | Reemplaza el contenido por un spinner con texto. |
| `empty` | `boolean` | `false` | Reemplaza el contenido por el estado vacío. |
| `emptyState` | `React.ReactNode` |  | Estado vacío a medida; por defecto usa EmptyState. |
| `className` | `string` |  | Clases extra para la Card. |

## Cuándo usarlo

- Se agrupan los hallazgos de la IA en un mismo bloque.

Es otra pieza si:

- Es un solo hallazgo → `ai-insight-card`
- Se conversa con la IA → `chat-panel`
- El contenido no es de la IA → `card`

## Guías

- Sí: Agrupa aquí todo lo que generó la IA en la vista, en vez de dispersar tarjetas.
- Sí: Ofrece una acción de regenerar cuando se pueda cambiar la entrada.
- Sí: Deja el aviso de verificación en el `footer`.
- No: No lo uses como contenedor genérico: la identidad de IA marca procedencia del contenido.
- No: No mezcles `loading` y `empty` a la vez; `loading` gana y el estado vacío no se ve.

Relacionados: ai-insight-card, card, empty-state

## Ejemplos

### Con acciones y regeneración

El botón de la cabecera pone el panel en `loading`; al terminar los hijos vuelven a montarse.

```tsx
const [loading, setLoading] = React.useState(false);

<AIPanel
  title="Hallazgos del mes"
  description="Con 412 citas de diciembre"
  loading={loading}
  actions={<Button variant="outline" size="sm" onClick={() => setLoading(true)}><RefreshCw /> Regenerar</Button>}
  footer={<p className="text-xs text-text-muted">Clipper puede equivocarse. Revisa antes de actuar.</p>}
>
  <AIInsightCard type="insight" title="Mateo tiene la clientela más fiel" evidence="8 de cada 10 volvieron en un mes" impact="Retención" />
  <AIInsightCard type="risk" title="18 clientes frecuentes se pasaron de su fecha" confidence="medium" />
</AIPanel>
```

### Vacío

Con `empty` muestra un EmptyState por defecto; `emptyState` lo reemplaza.

```tsx
<AIPanel empty>
  {/* los hijos no se renderizan */}
</AIPanel>
```
