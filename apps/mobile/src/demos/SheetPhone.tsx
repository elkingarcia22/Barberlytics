import * as React from "react";

import { Avatar } from "~/vaho/data-display";
import { toast } from "~/vaho/feedback";
import { ListItem, ListSection } from "~/vaho/lists";
import type { MenuItem } from "~/vaho/overlays";
import { ActionSheetPanel } from "~/vaho/overlays/ActionSheetPanel";

import { PhoneFrame } from "./PhoneFrame";
import { ClosedPhone } from "./PhoneSheet";
import { say } from "./samples";

interface SheetPhoneProps {
  title: string;
  items: readonly MenuItem[];
  /** Lo que hay en la pantalla detrás de la hoja. Sin él, la fila de una cita. */
  children?: React.ReactNode;
}

/**
 * Un teléfono con la hoja ya arriba, para las muestras de la doc. Al elegir o cancelar baja y se puede volver a abrir;
 * no avisa de que hay algo abierto, así que se queda dentro de su tarjeta.
 */
export function SheetPhone({ title, items, children }: SheetPhoneProps) {
  const [isOpen, setIsOpen] = React.useState(true);
  const [parent, setParent] = React.useState<MenuItem | null>(null);
  const [picked, setPicked] = React.useState(() => items.find((item) => item.checked)?.id);
  const close = () => setIsOpen(false);
  const open = (from: MenuItem | null) => {
    setParent(from);
    setIsOpen(true);
  };
  // La hoja se cierra antes de avisar qué se eligió: la que abre otra la vuelve a subir con lo suyo.
  const choose = (item: MenuItem) => {
    if (item.children?.length) return open(item);
    if (picked !== undefined && !parent) setPicked(item.id);
    toast(`Elegiste «${item.label}»`);
  };
  const options = (parent?.children ?? items).map((item) => ({
    label: item.label,
    checked: picked !== undefined && !parent ? item.id === picked : item.checked,
    opens: Boolean(item.children?.length),
    destructive: item.destructive,
    disabled: item.disabled,
    onPress: () => choose(item),
  }));
  const behind = children ?? (
    <ListSection>
      <ListItem leading={<Avatar name="Andrés Gómez" />} title="Andrés Gómez" description="Corte y barba · 10:30" separator={false} onPress={isOpen ? undefined : say("Abre la cita de Andrés")} />
    </ListSection>
  );
  if (!isOpen) return <ClosedPhone behind={behind} onOpen={() => open(null)} />;
  return (
    <PhoneFrame behind={behind}>
      <ActionSheetPanel request={{ title: parent?.label ?? title, options }} onClose={close} />
    </PhoneFrame>
  );
}
