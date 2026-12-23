import * as React from "react";
import { Eye } from "@/icons/glyphs/Eye";
import { useAppT } from "@/app/i18n";
import { DrawerShell } from "@/components/overlays";
import { Button } from "@/components/ui/button";
import { MAX_MESSAGE_LENGTH, MESSAGE_FIELDS, baseSenderOf, playOf, type FollowUpReason } from "@/features/customers/engine";
import { messageTemplateOf } from "./followUpModel";
import type { FollowUpRulesInput } from "./followUpTypes";

/**
 * El mensaje del motivo: un solo texto que se edita como se quiera. Lo único fijo son los campos entre llaves
 * ({nombre}, {oferta}…): van como fichas que no se cambian por dentro y que se toman de cada cliente y de lo que lleva
 * el motivo (con {oferta}, el descuento o el regalo de hoy).
 */
export function FollowUpMessageCard({ rules, reason, onMessage }: { rules: FollowUpRulesInput; reason: FollowUpReason; onMessage: (message: string | null) => void }) {
  const t = useAppT();
  const play = playOf(rules, reason);
  const sender = baseSenderOf(rules, reason);
  const custom = play?.message ?? null;
  const template = messageTemplateOf(t, sender, reason, play);
  return (
    <div className="flex min-w-0 flex-col gap-2" data-testid="follow-up-rules-preview">
      <TokenTextEditor
        value={template}
        label={t("book.fu.rulesModal.message.label")}
        // Si vuelve a ser el de siempre, no se guarda como propio; vacío tampoco.
        onChange={(next) => onMessage(next.trim() === "" || next === messageTemplateOf(t, sender, reason, play ? { ...play, message: null } : null) ? null : next)}
        testId="follow-up-message-text"
      />
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
        <p className="min-w-0 flex-1 text-xs text-text-muted">{t("book.fu.rulesModal.message.hint")}</p>
        {custom !== null && (
          <Button type="button" size="sm" variant="link" className="h-auto px-0 text-xs" onClick={() => onMessage(null)} data-testid="follow-up-message-reset">
            {t("book.fu.rulesModal.message.reset")}
          </Button>
        )}
      </div>
    </div>
  );
}

const TOKEN = /\{(\w+)\}/g;

/** El texto como nodos: el texto, tal cual; cada campo, una ficha que no se edita por dentro. */
function renderTokens(host: HTMLElement, value: string) {
  host.replaceChildren();
  let last = 0;
  for (const match of value.matchAll(TOKEN)) {
    if (!(MESSAGE_FIELDS as readonly string[]).includes(match[1])) continue;
    if (match.index > last) host.append(document.createTextNode(value.slice(last, match.index)));
    const chip = document.createElement("span");
    chip.contentEditable = "false";
    chip.dataset.token = match[1];
    chip.className = "mx-0.5 inline-block rounded-md bg-primary/15 px-1.5 text-primary";
    chip.textContent = match[0];
    host.append(chip);
    last = match.index + match[0].length;
  }
  if (last < value.length) host.append(document.createTextNode(value.slice(last)));
}

/** De vuelta a texto: las fichas, como su campo entre llaves; los saltos de línea, como «\n». */
function readTokens(node: Node): string {
  let out = "";
  node.childNodes.forEach((child) => {
    if (child.nodeType === Node.TEXT_NODE) out += child.textContent ?? "";
    else if (child instanceof HTMLElement && child.dataset.token) out += `{${child.dataset.token}}`;
    else if (child instanceof HTMLBRElement) out += "\n";
    else out += (out && !out.endsWith("\n") ? "\n" : "") + readTokens(child);
  });
  return out;
}

/**
 * Un cuadro de texto donde los campos van como fichas fijas: se escribe alrededor, se puede borrar una ficha entera,
 * pero no cambiarla por dentro. Solo se rehace el contenido cuando el valor cambia desde fuera (para no saltar el cursor).
 */
function TokenTextEditor({ value, label, onChange, testId }: { value: string; label: string; onChange: (value: string) => void; testId: string }) {
  const ref = React.useRef<HTMLDivElement>(null);
  React.useLayoutEffect(() => {
    const host = ref.current;
    if (host && readTokens(host) !== value) renderTokens(host, value);
  }, [value]);
  return (
    <div
      ref={ref}
      role="textbox"
      aria-multiline="true"
      aria-label={label}
      contentEditable
      suppressContentEditableWarning
      onInput={(event) => onChange(readTokens(event.currentTarget).slice(0, MAX_MESSAGE_LENGTH))}
      onKeyDown={(event) => {
        // Un salto de línea es texto, no un bloque nuevo.
        if (event.key === "Enter") {
          event.preventDefault();
          document.execCommand("insertText", false, "\n");
        }
      }}
      onPaste={(event) => {
        event.preventDefault();
        document.execCommand("insertText", false, event.clipboardData.getData("text/plain"));
      }}
      className="min-h-20 whitespace-pre-wrap break-words rounded-md border border-input bg-background px-3 py-2 text-sm leading-relaxed text-text-primary shadow-sm outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
      data-testid={testId}
    />
  );
}

/**
 * Dónde se ve el mensaje: si el motivo solo manda el mensaje (o pregunta qué pasó), a la vista, porque es lo único que
 * lleva; si lleva algo más (un descuento, un regalo, saldo), un botón que lo abre en un panel lateral para verlo y
 * editarlo sin alargar la página.
 */
export function FollowUpMessageSection({ rules, reason, onMessage }: { rules: FollowUpRulesInput; reason: FollowUpReason; onMessage: (message: string | null) => void }) {
  const t = useAppT();
  const [open, setOpen] = React.useState(false);
  const action = playOf(rules, reason)?.action;
  const messageOnly = action === "reminder" || action === "askWhy";
  if (messageOnly) return <FollowUpMessageCard rules={rules} reason={reason} onMessage={onMessage} />;
  return (
    <>
      <Button type="button" variant="outline" size="sm" className="self-start" onClick={() => setOpen(true)} data-testid="follow-up-message-open">
        <Eye /> {t("book.fu.rulesModal.message.open")}
      </Button>
      <DrawerShell compactAs="page" open={open} onOpenChange={setOpen} title={t("book.fu.rulesModal.message.title")} description={t("book.fu.rulesPage.previewHint")}>
        <FollowUpMessageCard rules={rules} reason={reason} onMessage={onMessage} />
      </DrawerShell>
    </>
  );
}
