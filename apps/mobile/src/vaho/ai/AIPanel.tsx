import * as React from "react";
import { AccessibilityInfo, View } from "react-native";

import { Alert, EmptyState, Skeleton } from "~/vaho/feedback";
import { Button } from "~/vaho/primitives";
import { Heading, Text } from "~/vaho/typography";

import { ClipperOrb } from "./ClipperOrb";

/**
 * AIPanel: los hallazgos de Clipper, uno debajo de otro (ola H). Carga con la forma de las tarjetas y,
 * si falla, lo dice y deja reintentar. Al llegar, el lector oye cuántos hay.
 */
export interface AIPanelProps {
  title?: string;
  description?: string;
  children?: React.ReactNode;
  /** Botones `sm` de la cabecera. */
  actions?: React.ReactNode;
  footer?: React.ReactNode;
  loading?: boolean;
  empty?: boolean;
  emptyState?: React.ReactNode;
  /** Qué falló, en palabras de la persona. */
  error?: string;
  onRetry?: () => void;
}

const LOADING_CARDS = [0, 1];

function LoadingCards() {
  return (
    <View accessible accessibilityLabel="Cargando los hallazgos" aria-busy className="gap-3">
      {LOADING_CARDS.map((card) => (
        <View key={card} className="gap-3 rounded-xl border border-border/60 bg-card p-4">
          <Skeleton width="40%" height={16} />
          <Skeleton width="85%" height={20} />
          <Skeleton height={14} />
        </View>
      ))}
    </View>
  );
}

export function AIPanel({ title = "Lo que encontró Clipper", description, children, actions, footer, loading = false, empty = false, emptyState, error, onRetry }: AIPanelProps) {
  const count = React.Children.toArray(children).length;
  const wasLoading = React.useRef(loading);
  React.useEffect(() => {
    if (wasLoading.current && !loading) {
      AccessibilityInfo.announceForAccessibility(error ?? (empty || count === 0 ? "No hay hallazgos" : count === 1 ? "1 hallazgo" : `${count} hallazgos`));
    }
    wasLoading.current = loading;
  }, [loading, error, empty, count]);

  return (
    <View className="gap-4 self-stretch rounded-2xl border border-ai-border bg-ai-bg p-4">
      <View className="flex-row flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <View className="shrink grow gap-1">
          <View className="flex-row items-center gap-2">
            <ClipperOrb size={20} />
            <Heading level={4} className="shrink">
              {title}
            </Heading>
          </View>
          {description ? <Text variant="muted">{description}</Text> : null}
        </View>
        {actions ? <View className="flex-row flex-wrap items-center gap-2">{actions}</View> : null}
      </View>
      {loading ? (
        <LoadingCards />
      ) : error ? (
        <Alert
          tone="negative"
          title={error}
          action={
            onRetry ? (
              <Button size="sm" variant="outline" onPress={onRetry}>
                Intentar de nuevo
              </Button>
            ) : undefined
          }
        />
      ) : empty || count === 0 ? (
        (emptyState ?? <EmptyState title="Nada por ahora" description="Cuando Clipper encuentre algo que valga la pena, lo verás aquí." />)
      ) : (
        <View className="gap-3">{children}</View>
      )}
      {footer ? <View className="border-t border-border/60 pt-3">{footer}</View> : null}
    </View>
  );
}
