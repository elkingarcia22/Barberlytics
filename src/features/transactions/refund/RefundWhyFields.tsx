import { useAppT } from "@/app/i18n";
import { Field } from "@/components/forms";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { QueryBoundary } from "@/lib/query";
import type { RefundWhy } from "./useRefundWhy";

/** El motivo, de una lista (o con palabras propias), y quién devuelve. */
export function RefundWhyFields({ why }: { why: RefundWhy }) {
  const t = useAppT();
  return (
    <QueryBoundary query={why.query} skeleton="list">
      {({ reasons, givers }) => (
        <div className="flex flex-col gap-5">
          <Field label={t("calendar.refund.why")} required>
            <Select value={why.reasonId} onValueChange={why.setReasonId}>
              <SelectTrigger className="w-full" aria-label={t("calendar.refund.why")} data-testid="refund-reason">
                <SelectValue placeholder={t("calendar.refund.whyPlaceholder")} />
              </SelectTrigger>
              <SelectContent>
                {reasons.map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {why.nameOf(item)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          {why.ownWords && (
            <Field label={t("calendar.refund.words")} required>
              <Input value={why.words} onChange={(event) => why.setWords(event.target.value)} placeholder={t("calendar.refund.wordsPlaceholder")} autoComplete="off" data-testid="refund-words" />
            </Field>
          )}
          <Field label={t("calendar.refund.giver")} required>
            <Select value={why.giverId} onValueChange={why.setGiverId}>
              <SelectTrigger className="w-full" aria-label={t("calendar.refund.giver")} data-testid="refund-giver">
                <SelectValue placeholder={t("calendar.refund.giverPlaceholder")} />
              </SelectTrigger>
              <SelectContent>
                {givers.map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </div>
      )}
    </QueryBoundary>
  );
}
