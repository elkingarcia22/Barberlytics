import { View } from "react-native";

import { KeyboardFooter, Menu, useActionSheet, type MenuItem } from "~/vaho/overlays";
import { Button, type ButtonProps } from "~/vaho/primitives";
import { LARGE_TEXT_SCALE, useFontScale } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

/**
 * ActionFooter: el pie fijo de un panel o una ficha (ola G). La primera acción es la salida recomendada,
 * a lo ancho; cabe una más y el resto va en el «⋯». Con letra grande se apilan. Sube con el teclado.
 */
export interface FooterAction {
  id: string;
  label: string;
  tone?: "danger";
  onSelect?: () => void;
  /** Antes de hacerla hay que elegir cómo: las variantes salen en la hoja de acciones. */
  options?: readonly { id: string; label: string; onSelect: () => void }[];
  /** Nunca a la vista: siempre en el «⋯». */
  menuOnly?: boolean;
  disabled?: boolean;
  /** Mientras dura: gira y dice `loadingLabel`. */
  loading?: boolean;
  loadingLabel?: string;
  testID?: string;
}

export interface ActionFooterProps {
  actions: readonly FooterAction[];
  /** Algo está en curso: nada responde. */
  busy?: boolean;
  moreLabel?: string;
}

/** Cuáles se ven y cuáles van al «⋯». Lo destructivo solo se ve si es lo principal. */
export function footerTiers(actions: readonly FooterAction[]): { primary?: FooterAction; secondary?: FooterAction; rest: readonly FooterAction[] } {
  const [primary, ...others] = actions;
  const secondary = others.find((action) => !action.menuOnly && action.tone !== "danger");
  const rest = others.filter((action) => action !== secondary);
  return { primary, secondary, rest: [...rest.filter((action) => action.tone !== "danger"), ...rest.filter((action) => action.tone === "danger")] };
}

export function ActionFooter({ actions, busy = false, moreLabel }: ActionFooterProps) {
  const { show } = useActionSheet();
  const stacked = useFontScale() >= LARGE_TEXT_SCALE;
  const { primary, secondary, rest } = footerTiers(actions);
  if (!primary) return null;

  const press = (action: FooterAction) => {
    if (!action.options) return action.onSelect?.();
    show({ title: action.label, options: action.options.map((option) => ({ label: option.label, onPress: option.onSelect })) });
  };
  const button = (action: FooterAction, variant: ButtonProps["variant"], className?: string) => (
    <Button testID={action.testID} variant={action.tone === "danger" ? "destructive" : variant} disabled={busy || action.disabled} loading={action.loading} loadingLabel={action.loadingLabel} onPress={() => press(action)} className={className} fullWidth={stacked}>
      {action.label}
    </Button>
  );
  const items: MenuItem[] = rest.map((action) => ({
    id: action.id,
    label: action.label,
    destructive: action.tone === "danger",
    disabled: busy || action.disabled,
    children: action.options?.map((option) => ({ id: `${action.id}/${option.id}`, label: option.label })),
  }));
  const select = (id: string) => {
    const [actionId, optionId] = id.split("/");
    const action = rest.find((candidate) => candidate.id === actionId);
    if (optionId) action?.options?.find((option) => option.id === optionId)?.onSelect();
    else action?.onSelect?.();
  };
  return (
    <KeyboardFooter>
      <View className={cn("gap-2", !stacked && "flex-row items-center")}>
        {button(primary, "default", stacked ? undefined : "flex-1")}
        {secondary ? button(secondary, "outline") : null}
        {items.length > 0 ? <Menu items={items} onSelect={select} accessibilityLabel={moreLabel} /> : null}
      </View>
    </KeyboardFooter>
  );
}
