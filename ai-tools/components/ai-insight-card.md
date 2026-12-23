# AIInsightCard

Tarjeta para un hallazgo de la IA: tipo (insight, riesgo, recomendación u oportunidad), nivel de confianza. Debajo, evidencia e impacto en dos columnas y una acción opcional al pie. Es la unidad que AIPanel agrupa.

Familia: IA · Doc: `/docs#/components/ai-insight-card` · Fuente: `src/components/ai/AIInsightCard.tsx`

```ts
import { AIInsightCard } from "@/components/ai"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `title` | `string` |  | Titular del hallazgo. Obligatorio. |
| `description` | `string` |  | Explicación breve bajo el título. |
| `type` | `"insight" \| "risk" \| "recommendation" \| "opportunity"` | `"insight"` | Naturaleza del hallazgo; define icono, etiqueta y color. |
| `confidence` | `"low" \| "medium" \| "high" \| null` | `null` | Nivel de confianza mostrado como badge en la esquina. Sin valor no se muestra: pásalo solo cuando un modelo dé una confianza real, nunca sobre una regla. |
| `evidence` | `string` |  | Dato que sustenta el hallazgo. |
| `impact` | `string` |  | Consecuencia esperada. |
| `actionLabel` | `string` |  | Texto del botón al pie. Sin él no hay pie. |
| `onAction` | `() => void` |  | Callback de la acción del pie. |
| `className` | `string` |  | Clases extra para la Card. |

## Guías

- Sí: Muestra siempre la confianza: quien lee decide cuánto fiarse.
- Sí: Rellena evidencia e impacto cuando existan; es lo que hace accionable el hallazgo.
- Sí: Usa `risk` solo para lo que requiere atención, no para cualquier dato negativo.
- No: No mezcles varios hallazgos en una tarjeta; una tarjeta, un insight.
- No: No uses la tarjeta para contenido que no generó la IA: la identidad de IA marca procedencia.

Relacionados: ai-panel, card, badge

## Ejemplos

### Tipos

El icono, la etiqueta y el color del encabezado cambian por tipo.

```tsx
<AIInsightCard type="insight" title="Los sábados se llenan antes de las 11" confidence="high" />
<AIInsightCard type="risk" title="18 clientes frecuentes se pasaron de su fecha" confidence="medium" />
<AIInsightCard type="recommendation" title="Abre una silla más el viernes por la tarde" confidence="medium" />
<AIInsightCard type="opportunity" title="12 clientes compran cera cada visita" confidence="low" />
```

### Con evidencia, impacto y acción

Evidencia e impacto se muestran en dos columnas; `actionLabel` añade el pie con la flecha.

```tsx
<AIInsightCard
  type="risk"
  confidence="high"
  title="18 clientes frecuentes se pasaron de su fecha"
  description="Suelen volver cada 3 a 4 semanas y ya llevan más de 35 días sin cita."
  evidence="Ritmo de las últimas 6 visitas"
  impact="Unos $1.260.000 al mes"
  actionLabel="Preparar mensajes"
  onAction={() => {}}
/>
```
