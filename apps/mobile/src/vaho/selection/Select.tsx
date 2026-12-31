import * as React from "react";

import { useActionSheet } from "~/vaho/overlays/ActionSheetProvider";
import { DEFAULT_SELECT_PLACEHOLDER, useSelectModel, type SelectProps } from "./Select.shared";
import { SelectTrigger } from "./SelectTrigger";

/** Android y web: la hoja de acciones hace de menú, con la marca en la elegida. */
export function Select<T extends string = string>(props: SelectProps<T>) {
  const { show } = useActionSheet();
  const { selected, title, choose, openScreen, asMenu } = useSelectModel(props);

  const openMenu = () =>
    show({
      title,
      options: props.options.map((o) => ({
        label: o.label,
        checked: o.value === props.value,
        disabled: o.disabled,
        onPress: () => choose(o.value),
      })),
    });

  return (
    <SelectTrigger
      valueLabel={selected?.label}
      placeholder={props.placeholder ?? DEFAULT_SELECT_PLACEHOLDER}
      onPress={asMenu ? openMenu : openScreen}
      disabled={props.disabled}
      readOnly={props.readOnly}
      invalid={props["aria-invalid"]}
      aria-label={props["aria-label"]}
      className={props.className}
    />
  );
}
