import { Plus } from "@/icons/glyphs/Plus";
import { X } from "@/icons/glyphs/X";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { MAX_CONDITIONS, isSubgroup, rulesOf, takesValue, type ConditionGroup, type ConditionOperator, type ConditionRule, type ConditionSubgroup } from "@/lib/conditions";
import { MultiSelect } from "@/components/forms/MultiSelect";
import { NumberField } from "@/components/forms/NumberField";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { newRule, operatorsOf, type ConditionField } from "./conditionFields";

export interface ConditionBuilderProps {
  /** Los datos por los que se puede filtrar, en el orden en que se ofrecen. */
  fields: readonly ConditionField[];
  /** El filtro, con lo que esté a medio llenar. Es JSON: se guarda tal cual con `compactConditions`. */
  value: ConditionGroup;
  onChange: (value: ConditionGroup) => void;
  /** Deja armar grupos («y (esto o aquello)»). */
  allowGroups?: boolean;
  /** Cuántas condiciones caben, contando las de los grupos. */
  maxRules?: number;
  disabled?: boolean;
  className?: string;
  "data-testid"?: string;
}

type Match = ConditionGroup["match"];
const replaceAt = <T,>(items: readonly T[], index: number, next: T | null): T[] => (next === null ? items.filter((_, i) => i !== index) : items.map((item, i) => (i === index ? next : item)));

/**
 * Armar un filtro con condiciones: un dato, una comparación y un valor por fila; todas o alguna; y grupos para mezclar
 * «y» con «o». No filtra: entrega el JSON, y `matchesConditions` dice quién cumple, igual en la lista y en el servidor.
 */
export function ConditionBuilder({ fields, value, onChange, allowGroups = true, maxRules = MAX_CONDITIONS, disabled = false, className, "data-testid": testId }: ConditionBuilderProps) {
  const { t } = useLocale();
  const full = disabled || fields.length === 0 || rulesOf(value).length >= maxRules;
  const setItem = (index: number, next: ConditionRule | ConditionSubgroup | null) => onChange({ ...value, items: replaceAt(value.items, index, next) });
  const add = (item: ConditionRule | ConditionSubgroup) => onChange({ ...value, items: [...value.items, item] });

  return (
    <div className={cn("space-y-3", className)} data-testid={testId}>
      {value.items.length > 1 && <MatchSelect value={value.match} onChange={(match) => onChange({ ...value, match })} disabled={disabled} />}
      {value.items.length === 0 ? (
        <Text variant="muted">{t("conditions.empty")}</Text>
      ) : (
        <ul className="space-y-3">
          {value.items.map((item, index) => (
            <li key={index} className="flex items-start gap-2">
              <Connector index={index} match={value.match} />
              {isSubgroup(item) ? (
                <Subgroup group={item} fields={fields} full={full} disabled={disabled} onChange={(next) => setItem(index, next)} />
              ) : (
                <RuleRow rule={item} fields={fields} position={index + 1} disabled={disabled} onChange={(next) => setItem(index, next)} />
              )}
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" size="sm" disabled={full} onClick={() => add(newRule(fields[0]))}>
          <Plus /> {t("conditions.add")}
        </Button>
        {allowGroups && value.items.length > 0 && (
          <Button type="button" variant="ghost" size="sm" disabled={full} onClick={() => add({ match: value.match === "all" ? "any" : "all", items: [newRule(fields[0])] })}>
            <Plus /> {t("conditions.addGroup")}
          </Button>
        )}
      </div>
    </div>
  );
}

/** El «y» o el «o» que une una fila con la anterior. La primera deja el hueco para que todas arranquen parejas. */
function Connector({ index, match }: { index: number; match: Match }) {
  const { t } = useLocale();
  return (
    <span className="flex h-9 w-4 shrink-0 items-center justify-center text-xs font-medium text-text-muted" aria-hidden={index === 0 || undefined}>
      {index > 0 && t(match === "all" ? "conditions.and" : "conditions.or")}
    </span>
  );
}

function MatchSelect({ value, onChange, disabled }: { value: Match; onChange: (value: Match) => void; disabled: boolean }) {
  const { t } = useLocale();
  return (
    <Select value={value} onValueChange={(next) => onChange(next as Match)} disabled={disabled}>
      <SelectTrigger className="h-9 w-auto min-w-36 gap-2" aria-label={t("conditions.match")}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">{t("conditions.matchAll")}</SelectItem>
        <SelectItem value="any">{t("conditions.matchAny")}</SelectItem>
      </SelectContent>
    </Select>
  );
}

/** Un grupo: se distingue por la raya de la izquierda, no por otra caja. */
function Subgroup({ group, fields, full, disabled, onChange }: { group: ConditionSubgroup; fields: readonly ConditionField[]; full: boolean; disabled: boolean; onChange: (next: ConditionSubgroup | null) => void }) {
  const { t } = useLocale();
  const setRule = (index: number, next: ConditionRule | null) => {
    const items = replaceAt(group.items, index, next);
    onChange(items.length > 0 ? { ...group, items } : null);
  };
  return (
    <div role="group" aria-label={t("conditions.group")} className="min-w-0 flex-1 space-y-3 border-l-2 border-primary/30 pl-3">
      <div className="flex items-center justify-between gap-2">
        <MatchSelect value={group.match} onChange={(match) => onChange({ ...group, match })} disabled={disabled} />
        <Button type="button" variant="ghost" size="icon-sm" disabled={disabled} aria-label={t("conditions.removeGroup")} onClick={() => onChange(null)}>
          <X />
        </Button>
      </div>
      <ul className="space-y-3">
        {group.items.map((rule, index) => (
          <li key={index} className="flex items-start gap-2">
            <Connector index={index} match={group.match} />
            <RuleRow rule={rule} fields={fields} position={index + 1} disabled={disabled} onChange={(next) => setRule(index, next)} />
          </li>
        ))}
      </ul>
      <Button type="button" variant="ghost" size="sm" disabled={full} onClick={() => onChange({ ...group, items: [...group.items, newRule(fields[0])] })}>
        <Plus /> {t("conditions.add")}
      </Button>
    </div>
  );
}

function RuleRow({ rule, fields, position, disabled, onChange }: { rule: ConditionRule; fields: readonly ConditionField[]; position: number; disabled: boolean; onChange: (next: ConditionRule | null) => void }) {
  const { t } = useLocale();
  const field = fields.find((item) => item.id === rule.field);
  const pickField = (id: string) => {
    const next = fields.find((item) => item.id === id);
    if (next && next.id !== rule.field) onChange(newRule(next));
  };
  const pickOperator = (operator: ConditionOperator) => onChange({ ...rule, operator, value: takesValue(operator) ? rule.value : null });
  return (
    <div role="group" aria-label={t("conditions.row", { n: position })} className="flex min-w-0 flex-1 items-start gap-1">
      <div className="flex min-w-0 flex-1 flex-wrap gap-2">
        <Select value={field ? rule.field : ""} onValueChange={pickField} disabled={disabled}>
          <SelectTrigger className="h-9 w-auto min-w-0 flex-1 basis-36" aria-label={t("conditions.field")}>
            {/* Un campo que quien mira no tiene se ve por su nombre guardado, no en blanco. */}
            <SelectValue placeholder={rule.field} />
          </SelectTrigger>
          <SelectContent>
            {fields.map((item) => (
              <SelectItem key={item.id} value={item.id}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={rule.operator} onValueChange={(next) => pickOperator(next as ConditionOperator)} disabled={disabled || !field}>
          <SelectTrigger className="h-9 w-auto min-w-0 flex-1 basis-36" aria-label={t("conditions.operator")}>
            <SelectValue placeholder={t(`conditions.op.${rule.operator}`)} />
          </SelectTrigger>
          <SelectContent>
            {(field ? operatorsOf(field) : [rule.operator]).map((operator) => (
              <SelectItem key={operator} value={operator}>
                {t(`conditions.op.${operator}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {field && takesValue(rule.operator) && (
          <div className="min-w-0 flex-[2] basis-44">
            <ValueField field={field} rule={rule} disabled={disabled} onChange={(value) => onChange({ ...rule, value })} />
          </div>
        )}
      </div>
      <Button type="button" variant="ghost" size="icon-sm" disabled={disabled} aria-label={t("conditions.remove", { n: position })} onClick={() => onChange(null)}>
        <X />
      </Button>
    </div>
  );
}

function ValueField({ field, rule, disabled, onChange }: { field: ConditionField; rule: ConditionRule; disabled: boolean; onChange: (value: ConditionRule["value"]) => void }) {
  const { t } = useLocale();
  const label = t("conditions.value");
  if (field.type === "number") {
    return <NumberField value={typeof rule.value === "number" ? rule.value : null} onValueChange={onChange} min={field.min ?? 0} max={field.max} step={field.step} suffix={field.suffix} stepper="none" disabled={disabled} aria-label={label} className="h-9" />;
  }
  if (field.type === "text") {
    return <Input value={typeof rule.value === "string" ? rule.value : ""} onChange={(event) => onChange(event.target.value)} disabled={disabled} aria-label={label} className="h-9" />;
  }
  return (
    <MultiSelect
      options={(field.options ?? []).map((option) => ({ ...option }))}
      value={Array.isArray(rule.value) ? [...(rule.value as readonly string[])] : []}
      onValueChange={onChange}
      placeholder={t("conditions.pick")}
      searchPlaceholder={t("conditions.search")}
      emptyMessage={t("conditions.noResults")}
      disabled={disabled}
      ariaLabel={label}
      className="min-h-9 px-3 py-1"
    />
  );
}
