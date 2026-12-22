import type { ChatMessage } from "@/lib/chat/types";
import { haptic } from "~/vaho/haptics/haptics";
import { useMenuSheet, type MenuItem } from "~/vaho/overlays";
import { VahoPressable } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";

import { copyMessage } from "./copyMessage";
import { useReadAloud } from "./useReadAloud";

/** Lo que escribió la persona: burbuja a la derecha, hasta el 80 %. Mantener pulsado da sus acciones. */
export function ChatUserMessage({ message, onEdit }: { message: ChatMessage; onEdit?: () => void }) {
  const { reading, toggle } = useReadAloud();
  const items: readonly MenuItem[] = [
    { id: "copy", label: "Copiar" },
    ...(onEdit ? [{ id: "edit", label: "Editar" }] : []),
    { id: "read", label: reading ? "Dejar de leer" : "Leer en voz alta" },
  ];
  const run = (id: string) => {
    if (id === "copy") void copyMessage(message.text);
    else if (id === "edit") onEdit?.();
    else toggle(message.text);
  };
  const open = useMenuSheet(run);
  return (
    <VahoPressable
      accessibilityLabel={`Tú: ${message.text}`}
      accessibilityHint="Mantén pulsado para copiar o editar"
      accessibilityActions={items.map((item) => ({ name: item.id, label: item.label }))}
      onAccessibilityAction={(event) => run(event.nativeEvent.actionName)}
      onLongPress={() => {
        haptic("selection");
        open(items);
      }}
      className="max-w-[80%] self-end rounded-2xl rounded-br-md bg-primary/10 px-4 py-2.5"
      pressedClassName="active:bg-primary/15"
    >
      <Text>{message.text}</Text>
    </VahoPressable>
  );
}
