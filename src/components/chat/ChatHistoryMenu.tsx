import * as React from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useT } from "@/i18n";
import { ThemaIcon } from "@/icons/ThemaIcon";
import { ChatHistoryList } from "./ChatHistoryList";
import { useChatActions, useChatState } from "./useChat";

/**
 * El historial del chat en pantalla chica: no ocupa ancho al lado del hilo. «Historial» y «Nuevo chat» van a la vista,
 * encima de la conversación, y el historial se abre en una hoja.
 */
export function ChatHistoryMenu() {
  const t = useT();
  const { activeId } = useChatState();
  const chat = useChatActions();
  const [open, setOpen] = React.useState(false);

  const closeAnd = (run: () => void) => {
    setOpen(false);
    run();
  };

  return (
    <div className="relative flex shrink-0 justify-end gap-2 px-4 pt-3 sm:px-6">
      <Button variant="outline" size="icon" className="size-11 [&_svg]:size-5" aria-label={t("chat.history")} onClick={() => setOpen(true)}>
        <ThemaIcon name="clock" decorative />
      </Button>
      <Button variant="outline" className="h-11 px-4 [&_svg]:size-4" onClick={chat.newConversation}>
        <ThemaIcon name="plus" decorative /> {t("chat.newConversation")}
      </Button>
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
    </div>
  );
}
