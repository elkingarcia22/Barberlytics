import { MESSAGE_CHANNEL_KEYS, MESSAGE_KIND_KEYS, type MessageKind } from "@/features/calendar/messages";
import type { AppMessageKey } from "@/app/i18n";
import type { CustomerMessage } from "@/features/customers/relationship";
import type { ClientFollowUp } from "./followUpTypes";
import { ALL_TIME, inPeriod, type VisitPeriod } from "./visitStats";

/** Lo que se le escribió o se le llamó: sus avisos y su seguimiento en una sola lista, y sus filtros. */
export const CONTACT_CHANNEL_KEYS = { ...MESSAGE_CHANNEL_KEYS, call: "book.fu.channel.call" } as const satisfies Readonly<Record<string, AppMessageKey>>;
export type ContactChannel = keyof typeof CONTACT_CHANNEL_KEYS;

export const CONTACT_TYPE_KEYS = { ...MESSAGE_KIND_KEYS, followUp: "book.v2.loyalty.followUp" } as const satisfies Readonly<Record<string, AppMessageKey>>;
export type ContactType = MessageKind | "followUp";

type FollowUpContact = ClientFollowUp["contacts"][number];
interface ContactBase {
  id: string;
  at: string;
  channel: ContactChannel;
  type: ContactType;
}
export type ContactEntry = ContactBase & ({ source: "message"; message: CustomerMessage } | { source: "followUp"; contact: FollowUpContact });

export interface ContactFilters {
  channel: ContactChannel | null;
  type: ContactType | null;
  range: VisitPeriod;
}
export const NO_CONTACT_FILTERS: ContactFilters = { channel: null, type: null, range: ALL_TIME };

/** Del más nuevo al más viejo. */
export function contactLogOf(messages: readonly CustomerMessage[], contacts: readonly FollowUpContact[]): ContactEntry[] {
  return [
    ...messages.map((message): ContactEntry => ({ id: message.id, at: message.at, channel: message.channel, type: message.kind, source: "message", message })),
    ...contacts.map((contact): ContactEntry => ({ id: contact.id, at: contact.at, channel: contact.channel === "call" ? "call" : "whatsapp", type: "followUp", source: "followUp", contact })),
  ].sort((a, b) => b.at.localeCompare(a.at));
}

export function filterContacts(entries: readonly ContactEntry[], { channel, type, range }: ContactFilters): ContactEntry[] {
  return entries.filter((entry) => (channel === null || entry.channel === channel) && (type === null || entry.type === type) && inPeriod(new Date(entry.at), range));
}

/** Los tipos que tiene este cliente, en el orden en que aparecen: los demás no filtrarían nada. */
export const contactTypesOf = (entries: readonly ContactEntry[]): ContactType[] => [...new Set(entries.map((entry) => entry.type))];
