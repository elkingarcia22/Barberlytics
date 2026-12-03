import type { FollowUpPlayInput, FollowUpRulesInput } from "./followUpTypes";

/**
 * Los ajustes por defecto de General y su relación con cada motivo. Cambiar uno en General lo cambia en los motivos
 * que tenían el de antes (los que no se tocaron); los que tienen el suyo se quedan con él y se cuentan, para poder
 * igualarlos con un toque.
 */

/** Lo que se ajusta por defecto: quién firma, si sale solo, si deja decir «aún no» y a los cuántos días se manda. */
export type DefaultField = "sender" | "auto" | "askContext" | "afterDays";
type DefaultValue<F extends DefaultField> = F extends "sender" ? FollowUpRulesInput["sender"] : F extends "afterDays" ? number : boolean;

const RHYTHM = ["late", "noSecond", "slipping", "lost"] as const;
/** Los momentos que mandan mensaje (falla seguido es una llamada). */
const MOMENTS = ["firstThanks", "birthday", "anniversary", "visitMilestone", "expiring"] as const;

/** «Dejar decir aún no» y «cuándo se manda» solo existen en los motivos de ritmo; firma y envío, en todos. */
const appliesToMoments = (field: DefaultField) => field === "sender" || field === "auto";

/** El valor por defecto de hoy. */
export function defaultOf<F extends DefaultField>(rules: FollowUpRulesInput, field: F): DefaultValue<F> {
  return (field === "sender" ? rules.sender : rules.defaults[field as Exclude<DefaultField, "sender">]) as DefaultValue<F>;
}

/** Lo que tiene un motivo en ese campo; la firma «como en general» de reglas viejas cuenta como la de General. */
function valueIn(rules: FollowUpRulesInput, play: FollowUpPlayInput, field: DefaultField): unknown {
  if (field === "sender") return play.sender === "inherit" ? rules.sender : play.sender;
  return play[field];
}

/** Las reglas de los motivos a los que aplica el campo. */
function playsFor(rules: FollowUpRulesInput, field: DefaultField): FollowUpPlayInput[] {
  const rhythm = RHYTHM.map((id) => rules.plays[id]);
  return appliesToMoments(field) ? [...rhythm, ...MOMENTS.map((id) => rules[id].play)] : rhythm;
}

/** Cuántos motivos tienen otro valor que el de General. */
export function differingCount(rules: FollowUpRulesInput, field: DefaultField): number {
  const value = defaultOf(rules, field);
  return playsFor(rules, field).filter((play) => valueIn(rules, play, field) !== value).length;
}

/** Las reglas con cada motivo (de los que aplica el campo) pasado por `update`. */
function mapPlays(rules: FollowUpRulesInput, field: DefaultField, update: (play: FollowUpPlayInput) => FollowUpPlayInput): FollowUpRulesInput {
  const plays = { late: update(rules.plays.late), noSecond: update(rules.plays.noSecond), slipping: update(rules.plays.slipping), lost: update(rules.plays.lost) };
  if (!appliesToMoments(field)) return { ...rules, plays };
  return {
    ...rules,
    plays,
    firstThanks: { ...rules.firstThanks, play: update(rules.firstThanks.play) },
    birthday: { ...rules.birthday, play: update(rules.birthday.play) },
    anniversary: { ...rules.anniversary, play: update(rules.anniversary.play) },
    visitMilestone: { ...rules.visitMilestone, play: update(rules.visitMilestone.play) },
    expiring: { ...rules.expiring, play: update(rules.expiring.play) },
  };
}

function withDefault<F extends DefaultField>(rules: FollowUpRulesInput, field: F, value: DefaultValue<F>): FollowUpRulesInput {
  return field === "sender" ? { ...rules, sender: value as FollowUpRulesInput["sender"] } : { ...rules, defaults: { ...rules.defaults, [field]: value } };
}

/** Cambia el valor por defecto y, con él, el de los motivos que tenían el de antes. Los que tienen el suyo no se tocan. */
export function setDefault<F extends DefaultField>(rules: FollowUpRulesInput, field: F, value: DefaultValue<F>): FollowUpRulesInput {
  const before = defaultOf(rules, field);
  const next = withDefault(rules, field, value);
  return mapPlays(next, field, (play) => (valueIn(rules, play, field) === before ? { ...play, [field]: value } : play));
}

/** Iguala todos los motivos al valor por defecto. */
export function alignAll(rules: FollowUpRulesInput, field: DefaultField): FollowUpRulesInput {
  const value = defaultOf(rules, field);
  return mapPlays(rules, field, (play) => ({ ...play, [field]: value }));
}
