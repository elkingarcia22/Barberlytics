/**
 * La API del control segmentado, igual en las tres versiones (iOS, Android, web). Sale de la web
 * (`SegmentedControl` de selection) sin lo que el sistema no tiene: variantes, tamaños e iconos
 * mezclados con texto. Como mucho cinco opciones (Apple); con más, ThemaTabs pasa a pestañas.
 */
export interface SegmentedOption {
  value: string;
  label: string;
  /** Un número al lado («Hoy 4»). En iOS va en el mismo texto. */
  count?: number;
  disabled?: boolean;
}

export interface SegmentedControlProps {
  options: readonly SegmentedOption[];
  value: string;
  onChange: (value: string) => void;
  /** Lo que lee el lector si no hay texto que lo nombre («Vista»). */
  accessibilityLabel?: string;
  disabled?: boolean;
}

export const MAX_SEGMENTS = 5;

/** El texto de un segmento con su número, para los sistemas que solo pintan texto. */
export function segmentText(option: SegmentedOption): string {
  return option.count === undefined ? option.label : `${option.label} ${option.count}`;
}
