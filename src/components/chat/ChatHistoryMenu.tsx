import * as React from "react";
import { usePublishScreenMenu, type RailActionSpec } from "@/components/action-rail";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useT } from "@/i18n";
import { ThemaIcon } from "@/icons/ThemaIcon";
import { ChatHistoryList } from "./ChatHistoryList";
import { useChatActions, useChatState } from "./useChat";

/**
 * El historial del chat en pantalla chica: no ocupa ancho al lado del hilo. «Nuevo chat» e «Historial» van en el «⋯»
 * de la cabecera, como las acciones de cualquier pantalla, y el historial se abre en una hoja.
 */
export function ChatHistoryMenu() {
  const t = useT();
  const { activeId } = useChatState();
  const chat = useChatActions();
  const [open, setOpen] = React.useState(false);

  const actions: readonly RailActionSpec[] = [
    { id: "chat-new", label: t("chat.newConversation"), icon: <ThemaIcon name="plus" decorative />, scope: ["screen"], onSelect: chat.newConversation },
    { id: "chat-history", label: t("chat.history"), icon: <ThemaIcon name="clock" decorative />, scope: ["screen"], onSelect: () => setOpen(true) },
  ];
  usePublishScreenMenu(actions, true, true);

  const closeAnd = (run: () => void) => {
    setOpen(false);
    run();
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent side="bottom" className="max-h-[85dvh] gap-0">
        <SheetHeader>
          <SheetTitle>{t("chat.history")}</SheetTitle>
          <SheetDescription className="sr-only">{t("chat.historyExpand")}</SheetDescription>
        </SheetHeader>
        <div className="min-h-0 overflow-y-auto px-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
          <ChatHistoryList activeId={activeId} onSelect={(id) => closeAnd(() => chat.setActive(id))} onNew={() => closeAnd(chat.newConversation)} onRemove={chat.remove} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
