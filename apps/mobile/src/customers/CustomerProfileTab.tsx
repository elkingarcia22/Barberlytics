import { format, parseISO } from "date-fns";
import { DATE_FNS, DATE_PATTERNS } from "~/vaho/date/dateText";
import * as React from "react";
import { View } from "react-native";

import { maskPhone, SOURCE_KEYS } from "@/features/customers/customerLabels";
import { daysToBirthday } from "@/features/customers/groupFilter";
import type { CustomerDetail } from "@/features/customers/types";
import { t } from "~/i18n";
import { Tag } from "~/vaho/data-display";
import { InfoCard } from "~/vaho/layout";
import { Text } from "~/vaho/typography";

import { DataLine } from "./DataLine";
import { NOTE_KIND_LABEL, shortDay, visitsText } from "./customerText";

const NOT_SET = t("customers.overview.notSet");

function birthdayDetail(birthDate: string): string | undefined {
  const days = daysToBirthday(birthDate, new Date());
  if (days === null) return undefined;
  return days === 0 ? t("customers.overview.birthdayToday") : t("customers.overview.birthdayIn", { count: days });
}

/** Sus datos y lo que el equipo anotó. Sin permiso de contacto, el celular sale a medias y lo de salud no sale. */
export function CustomerProfileTab({ file, branchName, showContact }: { file: CustomerDetail; branchName: string | undefined; showContact: boolean }) {
  const notes = showContact ? file.notes : file.notes.filter((note) => note.kind === "note");
  const address = [file.address, file.city, file.state].filter(Boolean).join(", ");

  return (
    <View className="gap-4">
      <InfoCard title={t("customers.overview.contact")}>
        <View>
          <DataLine label={t("customers.form.phone")} icon="phone" value={showContact ? file.phone : maskPhone(file.phone)} />
          {showContact ? <DataLine label={t("customers.form.email")} icon="mail" value={file.email} empty={NOT_SET} /> : null}
          {showContact ? <DataLine label={t("customers.form.address")} icon="home" value={address} empty={NOT_SET} /> : null}
          <DataLine
            label={t("customers.overview.birthday")}
            icon="calendar"
            value={file.birthDate ? format(parseISO(file.birthDate), DATE_PATTERNS.dayLong, DATE_FNS) : ""}
            empty={NOT_SET}
            detail={file.birthDate ? birthdayDetail(file.birthDate) : undefined}
          />
          <DataLine label="Cómo llegó" icon="compass" value={file.source ? t(SOURCE_KEYS[file.source]) : ""} empty={NOT_SET} detail={`Cliente desde ${shortDay(file.createdAt)}`} />
          {branchName ? <DataLine label={t("book.v2.person.originBranch")} icon="building" value={branchName} /> : null}
        </View>
      </InfoCard>

      {file.tags.length > 0 ? (
        <InfoCard title="Etiquetas">
          <View className="flex-row flex-wrap gap-2">
            {file.tags.map((tag) => (
              <Tag key={tag} label={tag} />
            ))}
          </View>
        </InfoCard>
      ) : null}

      <InfoCard title={t("customers.overview.notes")} description={t("customers.overview.notesHint")}>
        {notes.length > 0 ? (
          <View>
            {notes.map((note) => (
              <DataLine key={note.id} label={NOTE_KIND_LABEL[note.kind]} value={note.text} />
            ))}
          </View>
        ) : (
          <Text variant="muted">Todavía no hay notas.</Text>
        )}
      </InfoCard>

      {file.guests.length > 0 ? (
        <InfoCard title={t("customers.tab.guests")} description="Vienen con este cliente.">
          <View>
            {file.guests.map((guest) => (
              <DataLine key={guest.id} label={guest.relation || "Invitado"} value={guest.name} detail={visitsText(guest.visits)} />
            ))}
          </View>
        </InfoCard>
      ) : null}
    </View>
  );
}
