import { format } from "date-fns";

import type { Move } from "@/features/customers2/followUpCaseModel";
import { PAUSE_DAYS, pauseUntil } from "@/features/customers2/followUpModel";
import type { CaseMode } from "@/features/customers2/followUpResultsModel";
import type { QueueItem } from "@/features/customers2/followUpTypes";
import { newAppointment } from "~/agenda/agendaRoutes";
import { openCustomer } from "~/customers/customerRoutes";
import { shortDay } from "~/customers/customerText";
import { useUpdateFollowUp } from "~/data/followUps";
import { t } from "~/i18n";
import { useSession } from "~/session/SessionProvider";
import type { FooterAction } from "~/vaho/blocks";
import { useOnline } from "~/vaho/device/network";
import { toast, toastError } from "~/vaho/feedback";
import { confirm } from "~/vaho/overlays";

import { useFollowUpRoutes } from "./followUpRoutes";
import type { ContactChannel } from "./followUpText";

const CAN_DISCARD: ReadonlySet<CaseMode> = new Set(["todo", "paused", "waiting", "notReturned"]);

interface CaseActionsInput {
  clientId: string;
  name: string;
  /** Sin permiso para ver el celular, o sin él, no se llama: solo se anota. */
  phone: string | null;
  mode: CaseMode;
  item: QueueItem | null;
  moves: readonly Move[];
  replyChannel: ContactChannel;
}

/** Lo que se puede hacer con un caso: lo recomendado a lo ancho, lo siguiente al lado y el resto en «Más acciones». */
export function useCaseActions({ clientId, name, phone, mode, item, moves, replyChannel }: CaseActionsInput): { actions: readonly FooterAction[]; busy: boolean } {
  const { access } = useSession();
  const { callAndLog, logContact, reviewMessages } = useFollowUpRoutes();
  const update = useUpdateFollowUp();
  const isOffline = useOnline() === false;

  const run = async (patch: Parameters<typeof update.mutateAsync>[0]["patch"], done: () => void) => {
    try {
      await update.mutateAsync({ clientId, patch });
      done();
    } catch (error) {
      toastError(error);
    }
  };
  const reopen = () => run({ discarded: false }, () => toast.success(t("book.case.reopened"), { description: name }));
  const pause = (days: number) => {
    const until = pauseUntil(days);
    return run({ pausedUntil: until }, () => toast.success(t("book.fu.pause.done"), { description: t("book.fu.pause.doneHint", { name, date: shortDay(until) }) }));
  };
  const discard = async () => {
    const accepted = await confirm({ title: t("book.fu.discard.titleOne", { name }), message: t("book.fu.discard.hintOne"), confirmLabel: t("book.fu.action.discard"), destructive: true });
    if (!accepted) return;
    await run({ discarded: true }, () => toast.success(t("book.fu.discard.done"), { description: t("book.fu.discard.doneHint", { name }), action: { label: t("book.fu.discard.undo"), onClick: () => void reopen() } }));
  };
  const book = () => {
    const offer = item?.offer ? new Date(item.offer.start) : null;
    newAppointment({ clientId, ...(offer && item?.offer ? { date: format(offer, "yyyy-MM-dd"), time: format(offer, "HH:mm"), barberId: item.offer.barberId } : {}) });
  };

  const discardAction: FooterAction = { id: "discard", label: t("book.fu.action.discard"), tone: "danger", menuOnly: true, disabled: isOffline, onSelect: () => void discard() };
  const profileAction: FooterAction = { id: "profile", label: t("book.case.openProfile"), menuOnly: true, onSelect: () => openCustomer(access, clientId) };

  const suggested = moves.flatMap((move): FooterAction[] => {
    switch (move.id) {
      case "write":
        return [{ id: "write", label: t("book.case.write"), disabled: isOffline, onSelect: () => reviewMessages(clientId) }];
      case "logCall": {
        const log: FooterAction = { id: "logCall", label: t("book.fu.action.call"), disabled: isOffline, onSelect: () => logContact(clientId, "call") };
        // En el teléfono, llamar es marcar: anotar queda para quien ya habló con él.
        return phone ? [{ id: "call", label: "Llamar", onSelect: () => callAndLog(clientId, phone) }, { ...log, menuOnly: true }] : [log];
      }
      case "reply":
        return [{ id: "reply", label: t("book.res.action.reply"), disabled: isOffline, onSelect: () => logContact(clientId, replyChannel) }];
      case "book":
        return [{ id: "book", label: t("book.fu.action.book"), onSelect: book }];
      case "pause":
        return [
          {
            id: "pause",
            label: t("book.case.move.pause"),
            disabled: isOffline,
            options: [
              { id: "week", label: t("book.fu.pause.week"), onSelect: () => void pause(PAUSE_DAYS.week) },
              { id: "month", label: t("book.fu.pause.month"), onSelect: () => void pause(PAUSE_DAYS.month) },
            ],
          },
        ];
      case "resume":
        return [{ id: "resume", label: t("book.fu.pause.resume"), disabled: isOffline, onSelect: () => void run({ pausedUntil: null }, () => toast.success(t("book.fu.pause.resumed"), { description: name })) }];
      case "reopen":
        return [{ id: "reopen", label: t("book.case.reopen"), disabled: isOffline, onSelect: () => void reopen() }];
      case "discard":
        return [{ ...discardAction, menuOnly: false }];
      case "profile":
        return [{ ...profileAction, menuOnly: false }];
    }
  });
  const has = (id: string) => suggested.some((action) => action.id === id);
  // Lo que pide agendar va primero aunque su seguimiento sea una llamada: ya dijo que sí.
  const ordered = item?.task === "reschedule" ? [...suggested].sort((a, b) => Number(b.id === "book") - Number(a.id === "book")) : suggested;
  return {
    actions: [...ordered, ...(has("profile") ? [] : [mode === "none" ? { ...profileAction, menuOnly: false } : profileAction]), ...(CAN_DISCARD.has(mode) && !has("discard") ? [discardAction] : [])],
    busy: update.isPending,
  };
}
