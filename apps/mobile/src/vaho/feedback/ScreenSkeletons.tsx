import * as React from "react";
import { AccessibilityInfo, ScrollView, View } from "react-native";

import { cn } from "~/vaho/utils";

import { Skeleton, SkeletonRow } from "./Skeleton";

/**
 * Siluetas de trozos de pantalla (ola B), con la forma del teléfono: la tarjeta de «Por atender», la fila
 * de chips y una hoja con pestañas. Las formas no se leen; la región dice «Cargando» una vez.
 */
export function LoadingRegion({ label = "Cargando", children, className, testID }: { label?: string; children: React.ReactNode; className?: string; testID?: string }) {
  React.useEffect(() => AccessibilityInfo.announceForAccessibility(label), [label]);
  return (
    <View testID={testID} accessible role="progressbar" aria-busy accessibilityLabel={label} className={className}>
      {children}
    </View>
  );
}

export function SkeletonAttentionCenter() {
  return (
    <LoadingRegion className="min-h-16 flex-row items-center gap-3 rounded-2xl border border-border/60 bg-card py-3 pl-5 pr-4">
      <Skeleton circle height={40} />
      <View className="flex-1 gap-2">
        <Skeleton width="55%" />
        <Skeleton width="80%" height={12} />
      </View>
    </LoadingRegion>
  );
}

/** Anchos de los chips: distintos, como los de verdad. */
const CHIP_WIDTHS = [72, 104, 88, 120, 80] as const;

/** Los filtros van en una fila que se desliza, nunca apilados. */
export function SkeletonFilterRow({ count = CHIP_WIDTHS.length }: { count?: number }) {
  return (
    <ScrollView horizontal scrollEnabled={false} showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      {Array.from({ length: count }, (_, index) => (
        <Skeleton key={index} width={CHIP_WIDTHS[index % CHIP_WIDTHS.length]} height={32} className="rounded-full" />
      ))}
    </ScrollView>
  );
}

export interface SkeletonTabbedDrawerProps {
  tabs?: number;
  /** `list`: las reglas de unos ajustes. `form`: campos con su nombre. */
  body?: "list" | "form";
  rows?: number;
  testID?: string;
}

export function SkeletonTabbedDrawer({ tabs = 2, body = "list", rows = 6, testID }: SkeletonTabbedDrawerProps) {
  return (
    <LoadingRegion testID={testID} className="gap-4">
      {/* Las pestañas son un segmentado a lo ancho: una sola barra partida. */}
      <View className="flex-row gap-1">
        {Array.from({ length: tabs }, (_, index) => (
          <View key={index} className="flex-1">
            <Skeleton height={36} className="rounded-lg" />
          </View>
        ))}
      </View>
      <View className={cn(body === "form" && "gap-4")}>
        {Array.from({ length: rows }, (_, index) =>
          body === "form" ? (
            <View key={index} className="gap-2">
              <Skeleton width="35%" height={12} />
              <Skeleton height={44} className="rounded-xl" />
            </View>
          ) : (
            <SkeletonRow key={index} />
          ),
        )}
      </View>
    </LoadingRegion>
  );
}
