import { useT } from "@/i18n";
import { AlertTriangle } from "@/icons/glyphs/AlertTriangle";
import { Lightbulb } from "@/icons/glyphs/Lightbulb";
import { Target } from "@/icons/glyphs/Target";
import { ArrowRight } from "@/icons/glyphs/ArrowRight";
import { ClipperIcon } from "@/components/ai-interaction";
import { cn } from "@/lib/utils"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

export type AIInsightType = "insight" | "risk" | "recommendation" | "opportunity"
export type AIConfidence = "low" | "medium" | "high"

export type AIInsightCardProps = {
  title: string
  description?: string
  type?: AIInsightType
  /** De qué trata, en una o dos palabras: «Retención». Va en la esquina, junto a la confianza. */
  category?: string
  /** Cuánto fiarse de la sugerencia. `null` la oculta: una regla calculada no es una predicción. */
  confidence?: AIConfidence | null
  evidence?: string
  impact?: string
  actionLabel?: string
  onAction?: () => void
  className?: string
}

const typeConfig = {
  insight: {
    icon: ClipperIcon,
    labelKey: "ai.insight",
    className: "border-primary/20 bg-primary/5 text-primary",
    iconColor: "text-primary"
  },
  risk: {
    icon: AlertTriangle,
    labelKey: "ai.risk",
    className: "border-destructive/20 bg-destructive/5 text-destructive",
    iconColor: "text-destructive"
  },
  recommendation: {
    icon: Lightbulb,
    labelKey: "ai.recommendation",
    className: "border-warning/20 bg-warning/5 text-warning",
    iconColor: "text-warning"
  },
  opportunity: {
    icon: Target,
    labelKey: "ai.opportunity",
    className: "border-status-positive/20 bg-status-positive/5 text-status-positive",
    iconColor: "text-status-positive"
  }
} as const

const confidenceConfig = {
  low: { labelKey: "ai.confidenceLow", className: "bg-muted text-muted-foreground" },
  medium: { labelKey: "ai.confidenceMedium", className: "bg-primary/10 text-primary" },
  high: { labelKey: "ai.confidenceHigh", className: "bg-status-positive/10 text-status-positive" }
} as const

export function AIInsightCard({
  title,
  description,
  type = "insight",
  category,
  confidence = null,
  evidence,
  impact,
  actionLabel,
  onAction,
  className,
}: AIInsightCardProps) {
  const t = useT();
  const config = typeConfig[type]
  const Icon = config.icon
  const confidenceData = confidence ? confidenceConfig[confidence] : null

  return (
    <Card className={cn("overflow-hidden border-border/60 shadow-card transition hover:shadow-drawer", className)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 bg-muted/30">
        <div className="flex items-center gap-2">
          <div className={cn("p-1.5 rounded-md", config.className)}>
            <Icon className={cn("h-4 w-4", config.iconColor)} />
          </div>
          <span className="text-label font-semibold uppercase tracking-wider text-muted-foreground">
            {t(config.labelKey)}
          </span>
        </div>
        {(category || confidenceData) && (
          <div className="flex shrink-0 items-center gap-2">
            {category && <Badge variant="neutral">{category}</Badge>}
            {confidenceData && (
              <Badge variant="outline" className={cn("text-micro font-bold h-5 px-1.5 border-none", confidenceData.className)}>
                {t(confidenceData.labelKey)}
              </Badge>
            )}
          </div>
        )}
      </CardHeader>
      <CardContent className="pt-4 space-y-3">
        <CardTitle className="text-base font-semibold leading-snug">
          {title}
        </CardTitle>
        
        {description && (
          <p className="text-sm text-muted-foreground leading-relaxed">
            {description}
          </p>
        )}

        {(evidence || impact) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {evidence && (
              <div className="space-y-1">
                <span className="text-caption font-bold text-muted-foreground uppercase">{t("ai.evidence")}</span>
                <p className="text-xs font-medium">{evidence}</p>
              </div>
            )}
            {impact && (
              <div className="space-y-1">
                <span className="text-caption font-bold text-muted-foreground uppercase">{t("ai.impact")}</span>
                <p className="text-xs font-medium">{impact}</p>
              </div>
            )}
          </div>
        )}
      </CardContent>
      {actionLabel && (
        <CardFooter className="pt-2 bg-muted/30">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={onAction}
            className="w-full justify-between text-xs font-semibold hover:bg-primary/5 hover:text-primary transition-colors h-9"
          >
            {actionLabel}
            <ArrowRight className="h-3.5 w-3.5 ml-2" />
          </Button>
        </CardFooter>
      )}
    </Card>
  )
}
