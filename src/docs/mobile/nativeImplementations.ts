/**
 * Las piezas que ya tienen versión en la app nativa (apps/mobile/src/vaho). La ficha de la doc lo lee
 * para su pestaña «Móvil»; `nativeImplementations.test.ts` comprueba que cada archivo existe y que
 * la pieza está en la matriz. Se suma una línea al terminar cada pieza nativa.
 */
export type NativeStatus = "stable" | "beta";

export interface NativeImplementation {
  /** El import en la app. */
  importPath: string;
  /** Relativa a la raíz del repo. */
  sourcePath: string;
  status: NativeStatus;
  /** En qué se diferencia de la web, en una o dos frases. */
  notes?: string;
  /** Si tiene demo en la app de piezas (`apps/mobile/src/app/piezas/[id].tsx`). */
  demo?: boolean;
}

export const NATIVE_IMPLEMENTATIONS: Readonly<Record<string, NativeImplementation>> = {
  button: {
    importPath: 'import { Button } from "~/vaho/primitives"',
    sourcePath: "apps/mobile/src/vaho/primitives/Button.tsx",
    status: "beta",
    demo: true,
    notes: "Mismas variantes y tamaños; `onPress` en vez de `onClick`. `default` mide 44 (iOS) o 48 (Android); los compactos completan el blanco con hitSlop. Nuevas: `loading` + `loadingLabel`, `haptic`, `fullWidth`.",
  },
  text: {
    importPath: 'import { Text } from "~/vaho/typography"',
    sourcePath: "apps/mobile/src/vaho/typography/Text.tsx",
    status: "beta",
    demo: true,
    notes: "La misma API; el cuerpo es de 17 como en iOS y crece con la letra del sistema. A letra grande, lo truncado pasa a dos líneas.",
  },
  heading: {
    importPath: 'import { Heading } from "~/vaho/typography"',
    sourcePath: "apps/mobile/src/vaho/typography/Heading.tsx",
    status: "beta",
    demo: true,
    notes: "Cada nivel tiene un tope de letra grande que imita a Apple: los títulos crecen menos que el cuerpo.",
  },
  badge: {
    importPath: 'import { Badge } from "~/vaho/data-display"',
    sourcePath: "apps/mobile/src/vaho/data-display/Badge.tsx",
    status: "beta",
    demo: true,
    notes: "Las mismas diez variantes que la web, con los colores de estado del tema. No se pulsa: para filtrar, Chip.",
  },
  card: {
    importPath: 'import { Card } from "~/vaho/data-display"',
    sourcePath: "apps/mobile/src/vaho/data-display/Card.tsx",
    status: "beta",
    demo: true,
    notes: "Con `onPress` la tarjeta entera es el botón (cambia el fondo al tocar, sin escala).",
  },
  separator: {
    importPath: 'import { Separator } from "~/vaho/data-display"',
    sourcePath: "apps/mobile/src/vaho/data-display/Card.tsx",
    status: "beta",
  },
  avatar: {
    importPath: 'import { Avatar } from "~/vaho/data-display"',
    sourcePath: "apps/mobile/src/vaho/data-display/Avatar.tsx",
    status: "beta",
    demo: true,
    notes: "Foto o iniciales si no carga; el nombre siempre llega al lector de pantalla.",
  },
  "thema-toaster": {
    importPath: 'import { toast } from "~/vaho/feedback"',
    sourcePath: "apps/mobile/src/vaho/feedback/toast.ts",
    status: "beta",
    demo: true,
    notes: "sonner-native arriba en el centro. `toast.success` vibra el resultado y lo anuncia al lector; en Android dura 6 s.",
  },
  chip: {
    importPath: 'import { Chip } from "~/vaho/data-display"',
    sourcePath: "apps/mobile/src/vaho/data-display/Chip.tsx",
    status: "beta",
    demo: true,
    notes: "32 de alto con zona de toque de 44/48; vibra «selección» al cambiar.",
  },
  alert: {
    importPath: 'import { Alert } from "~/vaho/feedback"',
    sourcePath: "apps/mobile/src/vaho/feedback/Alert.tsx",
    status: "beta",
    demo: true,
    notes: "El aviso que se queda. Una acción como mucho, debajo del texto.",
  },
  "empty-state": {
    importPath: 'import { EmptyState } from "~/vaho/feedback"',
    sourcePath: "apps/mobile/src/vaho/feedback/EmptyState.tsx",
    status: "beta",
    demo: true,
    notes: "Icono, título, una frase y una acción.",
  },
  skeleton: {
    importPath: 'import { Skeleton } from "~/vaho/feedback"',
    sourcePath: "apps/mobile/src/vaho/feedback/Skeleton.tsx",
    status: "beta",
    demo: true,
    notes: "Late con Reanimated en el hilo de la UI; quieto con «Reducir movimiento». `SkeletonRow` para listas.",
  },
  progress: {
    importPath: 'import { Progress } from "~/vaho/feedback"',
    sourcePath: "apps/mobile/src/vaho/feedback/Progress.tsx",
    status: "beta",
    demo: true,
    notes: "El lector lo lee como barra de progreso con su porcentaje.",
  },
  "status-badge": {
    importPath: 'import { StatusBadge } from "~/vaho/data-display"',
    sourcePath: "apps/mobile/src/vaho/data-display/StatusBadge.tsx",
    status: "beta",
    demo: true,
    notes: "El mismo vocabulario por módulo. El `hint` no es tooltip: se toca y sale en un aviso del sistema; el lector lo lee como pista.",
  },
  tag: {
    importPath: 'import { Tag } from "~/vaho/data-display"',
    sourcePath: "apps/mobile/src/vaho/data-display/Tag.tsx",
    status: "beta",
    demo: true,
    notes: "La equis de quitar mide 20 pero su zona de toque llega a 44/48.",
  },
  "icon-tile": {
    importPath: 'import { IconTile } from "~/vaho/data-display"',
    sourcePath: "apps/mobile/src/vaho/data-display/IconTile.tsx",
    status: "beta",
    demo: true,
    notes: "`ai` pinta el degradado de la IA con react-native-svg; `src` pone la foto encima del icono.",
  },
  "section-header": {
    importPath: 'import { SectionHeader } from "~/vaho/data-display"',
    sourcePath: "apps/mobile/src/vaho/data-display/SectionHeader.tsx",
    status: "beta",
    demo: true,
    notes: "Sin la raya de abajo de la web; la acción es un enlace corto («Ver todo»).",
  },
  "progress-ring": {
    importPath: 'import { ProgressRing } from "~/vaho/data-display"',
    sourcePath: "apps/mobile/src/vaho/data-display/ProgressRing.tsx",
    status: "beta",
    demo: true,
    notes: "El mismo anillo, en SVG nativo, con `pending` tenue.",
  },
  accordion: {
    importPath: 'import { Accordion } from "~/vaho/data-display"',
    sourcePath: "apps/mobile/src/vaho/data-display/Collapsible.tsx",
    status: "beta",
    demo: true,
    notes: "`single` por defecto: abrir uno cierra el otro. Fundido corto con Reanimated; quieto con «Reducir movimiento».",
  },
  collapsible: {
    importPath: 'import { Collapsible } from "~/vaho/data-display"',
    sourcePath: "apps/mobile/src/vaho/data-display/Collapsible.tsx",
    status: "beta",
    demo: true,
    notes: "La fila entera es el blanco táctil; `summary` se ve a la derecha mientras está cerrado.",
  },
  "segmented-control": {
    importPath: 'import { SegmentedControl } from "~/vaho/selection"',
    sourcePath: "apps/mobile/src/vaho/selection/SegmentedControl.tsx",
    status: "beta",
    demo: true,
    notes: "El del sistema: `Picker` segmentado de SwiftUI en iOS y los botones segmentados de Material 3 en Android, con el color del tema. En la web se dibuja con la pista `tab-track`. Como mucho cinco opciones.",
  },
  "thema-tabs": {
    importPath: 'import { ThemaTabs } from "~/vaho/navigation"',
    sourcePath: "apps/mobile/src/vaho/navigation/ThemaTabs.tsx",
    status: "beta",
    demo: true,
    notes: "Hasta cinco pestañas (tres con letra grande) es el control segmentado; con más, o con `badge`, una tira que se desliza con raya abajo. `badge` es un punto.",
  },
  tabs: {
    importPath: 'import { ThemaTabs } from "~/vaho/navigation"',
    sourcePath: "apps/mobile/src/vaho/navigation/ThemaTabs.tsx",
    status: "beta",
    demo: true,
    notes: "En el teléfono no hay pieza aparte: es ThemaTabs. `orientation=\"vertical\"` no existe.",
  },
  "dropdown-menu": {
    importPath: 'import { Menu } from "~/vaho/overlays"',
    sourcePath: "apps/mobile/src/vaho/overlays/Menu.tsx",
    status: "beta",
    demo: true,
    notes: "iOS: el menú del sistema anclado al «⋯» (`Menu.ios.tsx`). Android y web: el mismo «⋯» abre la hoja de acciones; un submenú abre una segunda hoja. Sin atajos ni `align`/`side`.",
  },
  popover: {
    importPath: 'import { sheetScreenOptions } from "~/vaho/overlays"',
    sourcePath: "apps/mobile/src/vaho/overlays/sheet.ts",
    status: "beta",
    notes: "En el teléfono no hay globo (Apple lo pide así): el contenido va en una ruta con `sheetScreenOptions({ detents: [\"fitToContents\"] })` y un título. El globo anclado queda para iPad.",
  },
  "module-shell": {
    importPath: 'import { ModuleScreen } from "~/vaho/navigation"',
    sourcePath: "apps/mobile/src/vaho/navigation/ModuleScreen.tsx",
    status: "beta",
    demo: true,
    notes: "El título va en la cabecera del sistema y las migas las hace «Atrás». Arriba a la derecha, una acción y el «⋯». Con `forbidden`, el motivo y nada más.",
  },
  "page-header": {
    importPath: 'import { ModuleScreen } from "~/vaho/navigation"',
    sourcePath: "apps/mobile/src/vaho/navigation/ModuleScreen.tsx",
    status: "beta",
    demo: true,
    notes: "No hay pieza aparte: es ModuleScreen sin pestañas. Lo que en la web dice un tooltip, aquí se escribe.",
  },
  "keyboard-footer": {
    importPath: 'import { KeyboardFooter } from "~/vaho/overlays"',
    sourcePath: "apps/mobile/src/vaho/overlays/KeyboardFooter.tsx",
    status: "beta",
    demo: true,
    notes: "Sigue al teclado cuadro a cuadro con `KeyboardStickyView` de react-native-keyboard-controller, que viene en Expo Go desde el SDK 58. Pide `KeyboardProvider` en la raíz.",
  },
  field: {
    importPath: 'import { Field, FormFocusScope } from "~/vaho/forms"',
    sourcePath: "apps/mobile/src/vaho/forms/Field.tsx",
    status: "beta",
    demo: true,
    notes: "El nombre y el error los lleva el control, no la etiqueta: no suenan dos veces. Dentro de `FormFocusScope`, el retorno dice «Siguiente» y `useFocusFirstError` lleva el foco al primer error al enviar.",
  },
  input: {
    importPath: 'import { Input } from "~/vaho/forms"',
    sourcePath: "apps/mobile/src/vaho/forms/Input.tsx",
    status: "beta",
    demo: true,
    notes: "Mide 44 pt (48 dp en Android) con letra de 17. `inputMode` elige el teclado y el autocompletar; `clearable` y `secure` son solo de móvil.",
  },
  textarea: {
    importPath: 'import { Textarea } from "~/vaho/forms"',
    sourcePath: "apps/mobile/src/vaho/forms/Textarea.tsx",
    status: "beta",
    demo: true,
    notes: "Crece de `minRows` a `maxRows` y luego desplaza. El contador sale cuando faltan 20 caracteres y se anuncia una sola vez.",
  },
  label: {
    importPath: 'import { Label } from "~/vaho/forms"',
    sourcePath: "apps/mobile/src/vaho/forms/Field.tsx",
    status: "beta",
    demo: true,
    notes: "Solo para un control fuera de `Field`: el control la nombra con `aria-labelledby`.",
  },
  switch: {
    importPath: 'import { Switch } from "~/vaho/selection"',
    sourcePath: "apps/mobile/src/vaho/selection/Switch.tsx",
    status: "beta",
    demo: true,
    notes: "El interruptor del sistema (UISwitch, Material) con el primario del tema. Es el de React Native, no el de Expo UI: el mismo control sin un `Host` por fila. `pending` lo bloquea mientras guarda.",
  },
  checkbox: {
    importPath: 'import { Checkbox } from "~/vaho/selection"',
    sourcePath: "apps/mobile/src/vaho/selection/Checkbox.tsx",
    status: "beta",
    demo: true,
    notes: "Propia en las dos: iOS no tiene casilla. Con `label`, toda la fila es el blanco táctil.",
  },
  "radio-group": {
    importPath: 'import { RadioGroup } from "~/vaho/selection"',
    sourcePath: "apps/mobile/src/vaho/selection/RadioGroup.tsx",
    status: "beta",
    demo: true,
    notes: "Se pasan `options`, no hijos, y va siempre en vertical. Cada opción es una fila de 44 pt que dice «2 de 4».",
  },
  "selectable-row": {
    importPath: 'import { SelectableRow } from "~/vaho/selection"',
    sourcePath: "apps/mobile/src/vaho/selection/SelectableRow.tsx",
    status: "beta",
    demo: true,
    notes: "Fila de 56 con la marca a la derecha y háptico de selección. Será la base de la pantalla de selección y de `list-item`.",
  },
  "select-mark": {
    importPath: 'import { SelectMark } from "~/vaho/selection"',
    sourcePath: "apps/mobile/src/vaho/selection/SelectMark.tsx",
    status: "beta",
    demo: true,
    notes: "La marca de casilla y radio de Vaho en móvil; solo dibuja.",
  },
  "account-menu": {
    importPath: 'import { router } from "expo-router"; router.push("/cuenta")',
    sourcePath: "apps/mobile/src/app/cuenta.tsx",
    status: "beta",
    notes: "Una hoja (media y completa), no un menú: la persona, la sucursal, el rol y «Cerrar sesión» con confirmación. Cambiar de sucursal o de rol vuelve a montar la app. Se abre desde «Más».",
  },
  spinner: {
    importPath: 'import { Spinner } from "~/vaho/primitives"',
    sourcePath: "apps/mobile/src/vaho/primitives/Spinner.tsx",
    status: "beta",
    demo: true,
    notes: "El indicador del sistema; solo `small` y `large`.",
  },
  "thema-mobile-tab-bar": {
    importPath: 'import { mobileTabsFor } from "@/features/access/mobileTabs"',
    sourcePath: "apps/mobile/src/app/(tabs)/_layout.tsx",
    status: "beta",
    notes: "Las pestañas del sistema (UITabBar, Material). Cada rol tiene las suyas, como máximo cinco con «Más» al final; se calculan al entrar y cambiar de rol vuelve a montar la app.",
  },
  "screen-header": {
    importPath: 'import { screenHeaderOptions } from "~/vaho/navigation"',
    sourcePath: "apps/mobile/src/vaho/navigation/screenHeader.ts",
    status: "beta",
    notes: "La cabecera del sistema: título grande que se pliega en iOS, barra pequeña de Material en Android. Vaho pone color y letra.",
  },
  "bottom-sheet": {
    importPath: 'import { sheetScreenOptions } from "~/vaho/overlays"',
    sourcePath: "apps/mobile/src/vaho/overlays/sheet.ts",
    status: "beta",
    notes: "Una ruta con la hoja del sistema (formSheet): alturas, asa y deslizar para cerrar. Falta probarla en un teléfono (Más › Prueba de la hoja).",
  },
  "action-sheet": {
    importPath: 'import { useActionSheet } from "~/vaho/overlays"',
    sourcePath: "apps/mobile/src/vaho/overlays/ActionSheetProvider.tsx",
    status: "beta",
    demo: true,
    notes: "iOS: la hoja de acciones del sistema. Android: la hoja inferior de Material (Compose). Se pide con show({ title, options }).",
  },
  "confirm-dialog": {
    importPath: 'import { confirm } from "~/vaho/overlays"',
    sourcePath: "apps/mobile/src/vaho/overlays/confirm.ts",
    status: "beta",
    demo: true,
    notes: "La alerta del sistema; devuelve si la persona confirmó. El botón dice el verbo, nunca «Aceptar».",
  },
  "alert-dialog": {
    importPath: 'import { confirm } from "~/vaho/overlays"',
    sourcePath: "apps/mobile/src/vaho/overlays/confirm.ts",
    status: "beta",
    notes: "Es la misma alerta del sistema que confirm-dialog.",
  },
  "thema-icon": {
    importPath: 'import { ThemaIcon } from "~/vaho/icons/ThemaIcon"',
    sourcePath: "apps/mobile/src/vaho/icons/ThemaIcon.tsx",
    status: "beta",
    notes: "El mismo registro concepto → icono y las mismas tallas que en web; el color sale del tema nativo. «sparkles» aún no es el orbe de Clipper.",
  },
};
