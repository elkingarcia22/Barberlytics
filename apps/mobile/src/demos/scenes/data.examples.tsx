import { isSameDay } from "date-fns";
import * as React from "react";
import { View } from "react-native";

import { formatPeriodLabel, periodRange, shiftPeriod, type PeriodGranularity } from "@/components/date/periodRange";
import type { ShiftDay, ShiftRow } from "@/components/scheduling/scheduleTypes";
import { iconRegistry } from "@/icons/iconRegistry";
import type { IconName } from "@/icons/iconTypes";
import { createDemoBackend } from "@/lib/chat/demoBackend";
import { createChatStore } from "@/lib/chat/store";
import { AiGeneratedBadge, AiSparkGlyph, ClipperOrb } from "~/vaho/ai";
import { MetricRow } from "~/vaho/blocks";
import { ChartLegend, MetricCard, SegmentDonut, SparklineChart, useChartColors } from "~/vaho/charts";
import { ChatProvider, ChatVoiceMode } from "~/vaho/chat";
import { Avatar, Badge, Card, Chip, IconTile, SectionHeader, StatusBadge, Tag, type StatusVocabulary } from "~/vaho/data-display";
import { PeriodStepper } from "~/vaho/date";
import { clampDay, isDayAllowed } from "~/vaho/date/dateLimits";
import { longDate, shortDate, shortRange, shortWeekday } from "~/vaho/date/dateText";
import { toast } from "~/vaho/feedback";
import { Textarea } from "~/vaho/forms";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { ListItem, ListSection } from "~/vaho/lists";
import { Menu, useActionSheet } from "~/vaho/overlays";
import { Button } from "~/vaho/primitives";
import { ShiftWeekCompact } from "~/vaho/scheduling";
import { SearchField } from "~/vaho/search";
import { SegmentedControl } from "~/vaho/selection";
import { Text } from "~/vaho/typography";
import { ActionTile } from "~/vaho/utility";

import { defineScenes } from "./types";

/** La foto de un servicio, dentro del archivo: una muestra no depende de la red. */
const SERVICE_PHOTO =
  "data:image/jpeg;base64,/9j/wAARCABgAGADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9sAQwAHBwcHBwcMBwcMEQwMDBEXERERERceFxcXFxceJB4eHh4eHiQkJCQkJCQkKysrKysrMjIyMjI4ODg4ODg4ODg4/9sAQwEJCQkODQ4ZDQ0ZOyghKDs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7/90ABAAG/9oADAMBAAIRAxEAPwDIuvEGl6eN2mwFjEwGWYkc+wOP1NYep+Kb25cJLMdobAUHsR09P0rkNYlnt3KSEK0mHwvbPTPb34rKj3zTbc5O04J9SPWgC/c6rMxPl8bu568cUlo7sXkdTLtXcRz0HXpW3p/hOe4x9uJiHlF1wQcgVp6FFpyBLW5RnkK5XYcFgxPDcHIxxigCDTNLl1O1+0xSIkaKxJY4xt5P6Vfs7hHQRR3dpB8hXIU5JP8AF8wODUcNzLbTPCmmmWNHYL90kLngfdrTF1ppAe70OYDuREhH/oC/zoAS6gaFFn+2JcM3H7pxnp3AUcfjXOQa9r7zNplncvFbj5dpbCAd66bTPENhpF5d3VjGtuSQkYRRwFHXknk98Gqdpo1xqe/VJ8bLgPIJN4JQDOSydeeg6UASaDKv/CT2gYgNtfIHqRUfxFk26zAU+95Q/mawLa9vbXUodRjtwXizgHvxjtUPiHUNQ1q9S5njELBNoA6YHPegDHklw4d1LEDjJ7/jXufhLTmuPC8upIxgVizBFAwQv1Hc14Xb6ddXNwltCS0khAUDuTxX1TLZrovhE2CnmKAKT6nv+ZoA/9Dxu8gnvGt535e4JI9OOMfhXWaXpV5E6siW7StGSu5TtIVT19xj061zUl7Fg2LSsGB2q4QDGMgjg96jfUxbny/tUhJXbuUcryRjk+lAHc61qUtpp8T2pLXPkKmFGcbic9OnHNcPF4g1i1lSS2aSF1ULkIueDnrtHGelRRajEvK6hPGf+uf+BrTj1WVsBdZX6SxN/gaAMqS+u/PdpnlDEliNmOTz0DcVpWurzrHKRLIFVeQdwBzx3JzWklxI/W70m4HpIu0/qg/nWXrrbYFKx2sWc5+yyb1PuRuOP0oA5gzyMxYHknNek6U7W2mRCL53u5sHA5KRDOMf7xH5V5jGMuB7163phhhv9Nil+VI4WkPOOZCQP0AoA0rT7QZVkaKEkf3jt/nWnc2cE5DsiKx4IQhgPxroXs4pRvhiRwR/Ey/41Se1uYztWCNFyM7SM4/CgDItIY7S7juYlCtGeCAM10/iu6uZ/Ds4jdmLqBgdeSKzfJJyU5Iz1rUJL6YQeooA/9HyzwxZ2uoySXN8iMUZQu84BJySTzyABW9Npvh7y2xDA7jONrMPp0NcNaymzt0E6sElyykDrjj9K1YNY0+I85H1WgCpNpW++8uO3IhK4DLnrjr19az7rTJIwZkicR4Gcg8H8a7a38TaenRk/Ef41u23irTTgGKJ/pigDxxUUnHOfSrywW5QKXYM3Ygdfzr2afUfD+o25Wa1QHHGQGH5/eH4GvFr6SM3LrHH5SgnC5Jx+J5oA2joX2eyTUluVcs21UA5yeOea9N0bT3vtYvfLBItkjgGAD90AH+RryvQoJJNRt0bIjeRCR6hTnNeteEp2s2lS7E0ctxIZSUI79M5BoA7i30+VE2zSyKB6Ko/pVaexhEgbzZGHfJx/ICtvyYJcM1xcAHtlf6LWZeWFi55eR/992/kDigCn5JLh0YY9RzVragtnXgnuKRFhEflQbQF6AcVUm3r+8HQcEUAf//S8n8T27YtbeJcC2tlyPryf8a4zPvXoPiKZn1i5hX/AFaFUwP9lQMVlJNGPlESfivNAHJZo611cxSXC+Uo/wB1cGoxbQjkx0AYMckkQzGxX6GtC1Qzt9qnboOvt6mtFoLcqRsA96fZK4nWMtvjPBQgYI9DQB0/h77E6+dKVWSJtqsxIBGO/BFelacqSYaJ49w6ctj9FxXNalaRTWoso0CmNsKycbOmeAO9aekeHJsLLb3QAP3g3HPrigDuCuqGMFI7ccdSz/8AxIrOuLfVNv7ySBOf4VZv5sK044bm2jEby+YB39ay71psE7toHrQBUj0tlkWeaZ5GXkAAKufoOf1qw8W4k9M9a5+TWktjt88Z9Ac/pXQ2V1Ld26TSJ5bN2Ydff8aAP//T4HSoo9U1q5up8GMysVDdMk4H5CtjUbO1js5nREGI3OR9K5nREnSFmiGcHk+9S6rcSjTJpM46KMe5waAPPVmmJ++35mrwuJ1tm+ds7gOp9DUMX2XeN4fGOcY61pxyWcsE1pbREs6ghnI4II6fhQBQSe6Yffc/ia9Bgl06OziZ4gZdq7slhz61xMenXUjRQ7wcnG0HJXnngV6rPo+hmCI215NC6oFZGjZs47gkjr6UAZdvqVtHJ5nkk56kSMCa7fRdS0O5fy5EuFY9hOwrlDodhNbMsUkjS9nICnPbIB6fnVyy0Agjy2bevP5UAejDTtHuASFn6/xTOf8A2ao20bQQCGgQnHV8t/Mmm2lrKkCyPkcc81BcSsDjmgBotrS2P+jRxr/uAD+VPgkJJjPUGsaaRs5NU11OWzcyg7gOzUAf/9Tg9AmItnWIbVLkD3AA6/WofE8wTSzCoH3l5xW7LqNoJCwjGM5J4rhPEerQ3WLWAfdO5j79hQByy1r6RFLLclYAC5U4zxWMDWzpRC3Kuj7G6Z9M0Ab9vpuqWzb4YwD7EGtiAa2CPNgLD6jP86pC51eJipJDL15pzalrES7mlYg9R1xQB1Ful/IgdLaYj/Z2n/2auisBrIOY7C6fHHCj8utee2PiXVLTo3yt6gYP6V6V4c8YX+0+RsYnqGU8fkRQBfa61uNCn9lTnH99kXH6ms138RzsRHp8ae7yj+ldyuqTXQBmjQZ67T/jVD7Xbwsyy5z6jmgDhp9M8RTH99LBCPRAWP64pkXh6LeGvpZJz6H5V/If4111zcWcgykgz6Hj+dVGQooOelAH/9k=";

// StatusBadge

function CampaignStatuses() {
  const CAMPAIGN_STATUS = {
    draft: { variant: "outline", label: "Borrador" },
    live: { variant: "info", label: "En marcha", icon: "refresh", hint: "Sigue enviando mensajes hasta el 30 de diciembre." },
    done: { variant: "positive", label: "Terminada", icon: "success" },
  } as const satisfies StatusVocabulary<"draft" | "live" | "done">;

  return (
    <View className="flex-row flex-wrap gap-2">
      <StatusBadge vocabulary={CAMPAIGN_STATUS} status="draft" />
      <StatusBadge vocabulary={CAMPAIGN_STATUS} status="live" />
      <StatusBadge vocabulary={CAMPAIGN_STATUS} status="done" />
    </View>
  );
}

function AppointmentList() {
  const STATUS = {
    unconfirmed: { variant: "warning", label: "Sin confirmar" },
    confirmed: { variant: "info", label: "Confirmada" },
    paid: { variant: "positive", label: "Cobrada" },
  } as const satisfies StatusVocabulary<"unconfirmed" | "confirmed" | "paid">;
  type Status = keyof typeof STATUS;

  const sheet = useActionSheet();
  const [appointments, setAppointments] = React.useState<readonly { id: string; client: string; time: string; status: Status }[]>([
    { id: "1", client: "Carlos Pérez", time: "9:00 a. m.", status: "paid" },
    { id: "2", client: "Andrés Gómez", time: "10:30 a. m.", status: "confirmed" },
    { id: "3", client: "Felipe Cano", time: "11:15 a. m.", status: "unconfirmed" },
  ]);
  const changeStatus = (id: string, status: Status) => setAppointments((all) => all.map((item) => (item.id === id ? { ...item, status } : item)));

  return (
    <ListSection title="Citas de hoy">
      {appointments.map(({ id, client, time, status }) => (
        <ListItem
          key={id}
          title={client}
          description={time}
          badge={<StatusBadge vocabulary={STATUS} status={status} />}
          accessibilityLabel={`${client}, ${time}, ${STATUS[status].label}`}
          onPress={() =>
            sheet.show({
              title: `Cita de ${client}`,
              options: [
                { label: "Confirmar", onPress: () => changeStatus(id, "confirmed") },
                { label: "Marcar como cobrada", onPress: () => changeStatus(id, "paid") },
              ],
            })
          }
        />
      ))}
    </ListSection>
  );
}

// Fechas

function PeriodLabels() {
  const [granularity, setGranularity] = React.useState<PeriodGranularity>("month");
  const [date, setDate] = React.useState(new Date(2026, 11, 9));
  const { from, to } = periodRange(date, granularity);

  return (
    <View className="gap-4">
      <SegmentedControl
        accessibilityLabel="Agrupar por"
        options={[
          { value: "month", label: "Mes" },
          { value: "week", label: "Semana" },
        ]}
        value={granularity}
        onChange={(value) => setGranularity(value as PeriodGranularity)}
      />
      <PeriodStepper
        label={formatPeriodLabel(date, granularity, "es-CO")}
        caption={shortRange(from, to)}
        onStep={(direction) => setDate(shiftPeriod(date, granularity, direction))}
        previousLabel="Periodo anterior"
        nextLabel="Periodo siguiente"
      />
    </View>
  );
}

function BookableDays() {
  const firstDay = new Date(2026, 11, 9);
  const lastDay = new Date(2026, 11, 12);
  const [day, setDay] = React.useState(firstDay);
  const allowed = isDayAllowed(day, firstDay, lastDay); // Los dos límites cuentan; la hora, no.
  const nearest = clampDay(day, firstDay, lastDay); // El día permitido más cercano.

  return (
    <View className="gap-4">
      <PeriodStepper label={longDate(day)} onStep={(direction) => setDay(shiftPeriod(day, "day", direction))} previousLabel="Día anterior" nextLabel="Día siguiente" />
      <View className="items-center gap-3">
        <Badge variant={allowed ? "positive" : "warning"} className="self-center">{allowed ? "Se puede reservar" : "Fuera de las fechas"}</Badge>
        <Text size="sm" tone="muted">
          {`Fechas abiertas: ${shortRange(firstDay, lastDay)}`}
        </Text>
        {isSameDay(day, nearest) ? null : (
          <Button size="sm" variant="outline" onPress={() => setDay(nearest)}>
            {`Ir al ${shortDate(nearest)}`}
          </Button>
        )}
      </View>
    </View>
  );
}

// PeriodStepper

function AgendaDay() {
  const today = new Date(2026, 11, 9);
  const [day, setDay] = React.useState(today);
  const weekday = shortWeekday(day);

  return (
    <PeriodStepper
      label={`${weekday.charAt(0).toUpperCase()}${weekday.slice(1)} ${shortDate(day, today)}`}
      onStep={(direction) => setDay(shiftPeriod(day, "day", direction))}
      previousLabel="Día anterior"
      nextLabel="Día siguiente"
      today={isSameDay(day, today) ? undefined : { label: "Hoy", onSelect: () => setDay(today) }}
      picker={{ selected: day, onSelect: setDay, ariaLabel: "Ir a una fecha" }}
    />
  );
}

function RescheduleDay() {
  const [day, setDay] = React.useState(new Date(2026, 11, 11));

  return (
    <View className="gap-4">
      <PeriodStepper
        caption="Nueva fecha"
        label={formatPeriodLabel(day, "day", "es-CO")}
        onStep={(direction) => setDay(shiftPeriod(day, "day", direction))}
        previousLabel="Día anterior"
        nextLabel="Día siguiente"
      />
      <Button fullWidth onPress={() => toast.success(`Cita movida al ${longDate(day)}`)}>
        Reagendar
      </Button>
    </View>
  );
}

// ShiftWeekCompact

function TeamWeek() {
  const days = [14, 15, 16, 17, 18, 19, 20].map((day) => new Date(2026, 11, day));
  const weekOf = (start: string, end: string, dayOff: number): ShiftDay[] => days.map((date, index) => ({ date, range: index === dayOff ? null : { start, end } }));

  const sheet = useActionSheet();
  const [rows, setRows] = React.useState<readonly ShiftRow[]>([
    { id: "emilio", name: "Emilio Rojas", days: weekOf("09:00", "18:00", 6) },
    { id: "andres", name: "Andrés Beltrán", days: weekOf("11:00", "20:00", 2) },
    { id: "daniela", name: "Daniela Osorio", days: weekOf("10:00", "19:00", 6) },
  ]);

  const changeShift = (rowId: string, date: Date, range: ShiftDay["range"]) =>
    setRows((all) =>
      all.map((row) => (row.id === rowId ? { ...row, days: row.days.map((day) => (isSameDay(day.date, date) ? { ...day, range, overridden: true } : day)) } : row)),
    );

  return (
    <ShiftWeekCompact
      days={days}
      rows={rows}
      today={days[2]}
      onSelect={(row, { date }) =>
        sheet.show({
          title: row.name,
          message: longDate(date),
          options: [
            { label: "Todo el día, 9:00 a 6:00", onPress: () => changeShift(row.id, date, { start: "09:00", end: "18:00" }) },
            { label: "Solo la tarde, 2:00 a 8:00", onPress: () => changeShift(row.id, date, { start: "14:00", end: "20:00" }) },
            { label: "No trabaja", destructive: true, onPress: () => changeShift(row.id, date, null) },
          ],
        })
      }
    />
  );
}

// MetricCard

function WeekMetrics() {
  const trend = (values: readonly number[]) => values.map((value, index) => ({ label: `Semana ${index + 1}`, value }));

  return (
    <MetricRow
      label="Cómo va la semana"
      items={[
        {
          label: "Ventas",
          value: "US$ 5.470",
          delta: 12,
          deltaLabel: "+12 %",
          caption: "frente a la semana pasada",
          chartPlacement: "bottom",
          chart: <SparklineChart data={trend([4100, 4350, 4200, 4700, 4880, 5470])} height={44} />,
        },
        {
          label: "Citas",
          value: 165,
          delta: 8,
          deltaLabel: "+8 %",
          chartPlacement: "bottom",
          chart: <SparklineChart data={trend([140, 148, 144, 151, 153, 165])} height={44} />,
        },
        {
          label: "No vino",
          value: 9,
          delta: 3,
          deltaLabel: "+3",
          deltaTone: "negative",
          chartPlacement: "bottom",
          chart: <SparklineChart data={trend([5, 4, 6, 5, 6, 9])} height={44} />,
        },
      ]}
    />
  );
}

function RetentionMetric() {
  const PERIODS = {
    month: { label: "Este mes", value: "63 %", delta: 2, trend: [58, 60, 59, 61, 63], barbers: { Mateo: "71 %", Daniela: "64 %", Emilio: "52 %" } },
    quarter: { label: "Últimos tres meses", value: "60 %", delta: -2, trend: [62, 61, 61, 59, 60], barbers: { Mateo: "68 %", Daniela: "61 %", Emilio: "50 %" } },
  } as const;
  type Period = keyof typeof PERIODS;

  const [period, setPeriod] = React.useState<Period>("month");
  const [open, setOpen] = React.useState(false);
  const { label, value, delta, trend, barbers } = PERIODS[period];

  return (
    <View className="gap-3">
      <SectionHeader
        title="Clientela"
        description={label}
        action={
          <Menu
            accessibilityLabel="Cambiar el periodo"
            title="Periodo"
            items={[
              { id: "month", label: PERIODS.month.label, checked: period === "month" },
              { id: "quarter", label: PERIODS.quarter.label, checked: period === "quarter" },
            ]}
            onSelect={(id) => setPeriod(id as Period)}
          />
        }
      />
      <MetricCard
        label="Clientes que vuelven"
        value={value}
        delta={delta}
        deltaLabel={`${delta > 0 ? "+" : ""}${delta} puntos`}
        caption="Corte al 9 de diciembre"
        chartPlacement="bottom"
        chart={<SparklineChart data={trend.map((point, index) => ({ label: `Corte ${index + 1}`, value: point }))} height={44} />}
        onOpen={() => setOpen(!open)}
      />
      {open ? (
        <ListSection title="Por barbero">
          {Object.entries(barbers).map(([name, share]) => (
            <ListItem key={name} leading={<Avatar name={name} />} title={name} meta={share} />
          ))}
        </ListSection>
      ) : null}
    </View>
  );
}

// ChartLegend

function ClienteleDetail() {
  const { gold, tones } = useChartColors();
  const parts = [
    { id: "ok", label: "Al día", value: 142, color: gold[1], clients: ["Carlos Pérez", "Mateo Vargas"] },
    { id: "due", label: "Le toca", value: 48, color: gold[0], clients: ["Andrés Gómez", "Samuel Ruiz"] },
    { id: "late", label: "En riesgo", value: 53, color: tones.negative, clients: ["Felipe Cano", "Julián Mora"] },
  ];
  const [focus, setFocus] = React.useState<string | null>(null);
  const [openId, setOpenId] = React.useState<string | null>(null);
  const focused = parts.find((part) => part.id === focus);
  const opened = parts.find((part) => part.id === openId);

  return (
    <View className="gap-4">
      <View className="items-center">
        <SegmentDonut segments={parts} focusId={focus} onFocusChange={setFocus}>
          <Text size="xl" weight="bold" tabular>
            {focused?.value ?? 243}
          </Text>
          <Text variant="caption">{focused?.label ?? "clientes"}</Text>
        </SegmentDonut>
      </View>
      <ChartLegend items={parts.map((part) => ({ ...part, value: String(part.value) }))} focusId={focus} onFocusChange={setFocus} onSelect={setOpenId} />
      {opened ? (
        <ListSection title={opened.label}>
          {opened.clients.map((name) => (
            <ListItem key={name} leading={<Avatar name={name} />} title={name} />
          ))}
        </ListSection>
      ) : null}
    </View>
  );
}

function ReviewFilter() {
  const { tones } = useChartColors();
  const reviews = [
    { id: "1", client: "Carlos Pérez", text: "El mejor fade de la ciudad.", kind: "good" },
    { id: "2", client: "Samuel Ruiz", text: "Me atendieron a la hora.", kind: "good" },
    { id: "3", client: "Julián Mora", text: "Esperé media hora.", kind: "bad" },
  ];
  const [active, setActive] = React.useState<string | null>(null);

  return (
    <View className="gap-4">
      <ChartLegend
        accessibilityLabel="Filtrar los comentarios"
        items={[
          { id: "good", label: "Gusta", value: "2", color: tones.brand },
          { id: "bad", label: "Molesta", value: "1", color: tones.negative },
        ]}
        selectedId={active}
        onSelect={(id) => setActive(active === id ? null : id)}
      />
      <ListSection title="Comentarios">
        {reviews
          .filter(({ kind }) => !active || kind === active)
          .map(({ id, client, text }) => (
            <ListItem key={id} title={client} description={text} />
          ))}
      </ListSection>
    </View>
  );
}

function ReadOnlyLegend() {
  const { tones } = useChartColors();

  return (
    <ChartLegend
      items={[
        { id: "good", label: "Gusta", color: tones.brand },
        { id: "bad", label: "Molesta", color: tones.negative },
      ]}
    />
  );
}

// Chip

function BarberFilter() {
  const appointments = [
    { client: "Carlos Pérez", barber: "Mateo", time: "9:00 a. m." },
    { client: "Andrés Gómez", barber: "Daniela", time: "10:30 a. m." },
    { client: "Felipe Cano", barber: "Emilio", time: "11:15 a. m." },
  ];
  const [selected, setSelected] = React.useState<readonly string[]>(["Mateo"]);
  const toggle = (barber: string) => setSelected((all) => (all.includes(barber) ? all.filter((name) => name !== barber) : [...all, barber]));
  const shown = appointments.filter(({ barber }) => selected.length === 0 || selected.includes(barber));

  return (
    <View className="gap-4">
      <View className="flex-row flex-wrap gap-2">
        {["Mateo", "Daniela", "Emilio"].map((barber) => (
          <Chip key={barber} selected={selected.includes(barber)} onPress={() => toggle(barber)}>
            {barber}
          </Chip>
        ))}
      </View>
      <ListSection title="Citas de hoy">
        {shown.map(({ client, barber, time }) => (
          <ListItem key={client} title={client} description={`Con ${barber}`} meta={time} />
        ))}
      </ListSection>
    </View>
  );
}

function ClientTags() {
  const [tags, setTags] = React.useState<readonly string[]>(["Frecuente", "Prefiere tijera", "Viene en familia"]);

  return (
    <View className="flex-row flex-wrap gap-2">
      {tags.map((tag) => (
        <Tag key={tag} label={tag} onRemove={() => setTags((all) => all.filter((item) => item !== tag))} />
      ))}
      {tags.length === 0 ? <Text tone="muted">Sin etiquetas</Text> : null}
    </View>
  );
}

function CountedChips() {
  const [selected, setSelected] = React.useState<string | null>("pending");
  const toggle = (id: string) => setSelected(selected === id ? null : id);

  return (
    <View className="flex-row flex-wrap gap-2">
      <Chip count={8} selected={selected === "pending"} onPress={() => toggle("pending")}>
        Pendientes
      </Chip>
      <Chip count={3} icon={<ClipperOrb size={16} />} selected={selected === "suggested"} onPress={() => toggle("suggested")}>
        Sugerencias
      </Chip>
    </View>
  );
}

// IA

function ClientSummary() {
  const [working, setWorking] = React.useState(true);
  React.useEffect(() => {
    if (!working) return;
    const timer = setTimeout(() => setWorking(false), 6000); // Aquí va tu petición.
    return () => clearTimeout(timer);
  }, [working]);

  if (working) {
    return (
      <View className="items-center gap-6 py-10" accessibilityLiveRegion="polite">
        <AiSparkGlyph size={64} />
        <Text weight="semibold">Preparando el resumen</Text>
      </View>
    );
  }
  return (
    <Card>
      <Text>Viene cada tres semanas con Mateo. Pide corte y barba.</Text>
      <Button variant="outline" onPress={() => setWorking(true)}>
        Volver a preparar
      </Button>
    </Card>
  );
}

function AskByVoice() {
  const [store] = React.useState(() => createChatStore({ persistence: null }));
  const [backend] = React.useState(() => createDemoBackend()); // Aquí va tu servidor.
  const [open, setOpen] = React.useState(false);
  const [question, setQuestion] = React.useState("");

  return (
    <ChatProvider store={store} backend={backend} userName="Camilo">
      {open ? (
        <ChatVoiceMode
          onClose={() => setOpen(false)}
          onWrite={(text) => {
            if (text) setQuestion(text);
            setOpen(false);
          }}
        />
      ) : (
        <View className="flex-1 justify-center gap-3 bg-background p-page">
          <Textarea value={question} onChangeText={setQuestion} placeholder="Pregúntale a Clipper" accessibilityLabel="Tu pregunta" />
          <Button onPress={() => setOpen(true)}>
            <ThemaIcon name="mic" size="sm" tone="inverse" />
            <Text>Hablar con Clipper</Text>
          </Button>
        </View>
      )}
    </ChatProvider>
  );
}

// Iconos

function HomeShortcuts() {
  return (
    <View className="gap-3">
      <ActionTile leading={<IconTile icon="calendarAdd" tone="primary" size="lg" />} title="Nueva cita" description="Elige cliente, servicio y hora" onPress={() => toast("Abre la cita nueva")} />
      <ActionTile leading={<IconTile icon="cashRegister" tone="positive" size="lg" />} title="Cobrar" description="Tienes 2 citas por cobrar" onPress={() => toast("Abre la caja")} />
      <ActionTile leading={<IconTile icon="userAdd" tone="info" size="lg" />} title="Agregar cliente" description="Con su nombre y su celular" onPress={() => toast("Abre el cliente nuevo")} />
    </View>
  );
}

function IconCatalog() {
  const names = Object.keys(iconRegistry) as IconName[];
  const [query, setQuery] = React.useState("");
  const shown = names.filter((name) => name.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 12);

  return (
    <View className="gap-4">
      <SearchField value={query} onChangeText={setQuery} placeholder="Buscar un icono" />
      <View className="flex-row flex-wrap gap-y-4">
        {shown.map((name) => (
          <View key={name} className="w-1/3 items-center gap-1.5">
            <ThemaIcon name={name} />
            <Text variant="caption">{name}</Text>
          </View>
        ))}
      </View>
      {shown.length === 0 ? <Text tone="muted">No hay iconos con ese nombre.</Text> : null}
    </View>
  );
}

/** «Código › Ejemplos»: usos enteros, para copiar y partir de ahí. */
export const DATA_EXAMPLES = defineScenes({
  "status-badge": {
    ejemplos: {
      all: {
        render: () => (
          <View className="flex-row flex-wrap gap-2">
            <StatusBadge status="active" />
            <StatusBadge status="completed" />
            <StatusBadge status="pending" />
            <StatusBadge status="warning" />
            <StatusBadge status="error" />
            <StatusBadge status="info" />
            <StatusBadge status="inactive" />
            <StatusBadge status="neutral" />
          </View>
        ),
      },
      "custom-label": {
        render: () => (
          <View className="flex-row flex-wrap gap-2">
            <StatusBadge status="active" label="En silla" />
            <StatusBadge status="pending" label="Sin confirmar" />
            <StatusBadge status="error" label="No vino" />
            <StatusBadge status="completed" label="Cobrada" />
          </View>
        ),
      },
      vocabulary: {
        note: "Cada módulo declara los suyos una vez: valor, color y, si hace falta, icono, nombre y explicación. «En marcha» se toca y la explica en un aviso.",
        render: () => <CampaignStatuses />,
      },
      "in-table": { label: "En una lista", note: "El uso habitual: el estado a la derecha de cada fila. Toca una cita para cambiarlo.", render: () => <AppointmentList /> },
    },
  },
  "date-utils": {
    ejemplos: {
      periods: {
        label: "Meses y semanas",
        note: "formatPeriodLabel escribe el periodo, shiftPeriod pasa al siguiente y periodRange da sus días.",
        render: () => <PeriodLabels />,
      },
      comparison: {
        label: "Rango y límites de día",
        note: "isDayAllowed dice si el día entra, con los dos límites incluidos y sin mirar la hora. clampDay da el más cercano.",
        render: () => <BookableDays />,
      },
    },
  },
  "period-stepper": {
    ejemplos: {
      toolbar: { label: "Arriba de una pantalla", note: "Toca la fecha para abrir el calendario. «Hoy» aparece al mirar otro día.", render: () => <AgendaDay /> },
      spread: { label: "En una hoja", render: () => <RescheduleDay /> },
      touch: { skip: "En la app siempre mide 44 puntos: no hay otro tamaño que elegir." },
    },
  },
  "shift-week-compact": {
    ejemplos: {
      week: { note: "Toca a una persona para cambiar su turno de ese día.", render: () => <TeamWeek /> },
    },
  },
  "metric-card": {
    ejemplos: {
      "dashboard-row": { note: "MetricRow las pone de dos en dos; si son impares, la primera ocupa la fila entera. El color de la variación dice si es bueno.", render: () => <WeekMetrics /> },
      plain: {
        label: "Sin gráfica",
        note: "Sin datos de antes, la tarjeta sigue funcionando: bastan la cifra, la variación y el pie.",
        render: () => (
          <MetricRow
            label="Metas del mes"
            items={[
              { label: "Metas activas", value: 14, caption: "En 5 barberos" },
              { label: "Cumplimiento", value: "72 %", delta: 0, deltaLabel: "Sin cambio", caption: "frente a noviembre" },
            ]}
          />
        ),
      },
      "with-actions": {
        label: "Con menú y detalle",
        note: "El menú va en la cabecera de la sección y la fecha de corte, en el pie. La tarjeta entera abre el detalle.",
        render: () => <RetentionMetric />,
      },
    },
  },
  "chart-legend": {
    ejemplos: {
      detail: { note: "En columna, debajo de la gráfica. El primer toque destaca la parte; el segundo abre su detalle.", render: () => <ClienteleDetail /> },
      filter: { note: "Con selectedId cada parte se enciende y se apaga de un toque.", render: () => <ReviewFilter /> },
      static: { render: () => <ReadOnlyLegend /> },
    },
  },
  chip: {
    ejemplos: {
      tones: {
        note: "En la app el chip es un filtro y no lleva tonos. El significado lo pone Tag; lo de Clipper lleva su orbe.",
        render: () => (
          <View className="flex-row flex-wrap items-center gap-2">
            <Tag label="Corte clásico" />
            <Tag label="Volvió a tiempo" tone="success" />
            <Tag label="No vino" tone="danger" />
            <Tag label="Lleva 45 días" tone="warning" />
            <Tag label="Primera visita" tone="info" />
            <Chip icon={<ClipperOrb size={16} />}>Sugerido por Clipper</Chip>
          </View>
        ),
      },
      selectable: { note: "Se pueden elegir varios. El elegido se rellena y el lector dice que está marcado.", render: () => <BarberFilter /> },
      removable: { label: "Etiquetas que se quitan", note: "Con Tag y onRemove. Para quitar filtros puestos, usa FilterChips.", render: () => <ClientTags /> },
      "count-size": { label: "Con contador", note: "count dice cuántos hay detrás. El chip tiene una sola medida.", render: () => <CountedChips /> },
    },
  },
  "ai-generated-badge": {
    ejemplos: {
      "in-label": {
        note: "Va junto al rótulo, no junto al título: es un dato sobre el texto. Al tocarlo, un aviso dice quién lo escribió.",
        render: () => (
          <Card>
            <View className="flex-row items-center gap-2">
              <Text variant="eyebrow">Objetivo 1</Text>
              <AiGeneratedBadge note="Lo escribió Clipper con las ventas de noviembre." />
            </View>
            <Text>Lograr que 10 clientes más vuelvan antes de 30 días.</Text>
          </Card>
        ),
      },
      multiple: {
        label: "Varias en la misma pantalla",
        note: "Cada texto de Clipper lleva la suya. El que escribió una persona, no.",
        render: () => (
          <View className="gap-3">
            <Card>
              <View className="flex-row items-center gap-2">
                <Text variant="eyebrow">Mensaje 1</Text>
                <AiGeneratedBadge />
              </View>
              <Text>Hola, Andrés. Hace rato no te vemos por la silla.</Text>
            </Card>
            <Card>
              <View className="flex-row items-center gap-2">
                <Text variant="eyebrow">Mensaje 2</Text>
                <AiGeneratedBadge />
              </View>
              <Text>Hola, Felipe. Mateo tiene un hueco el sábado a las 10.</Text>
            </Card>
            <Card>
              <Text variant="eyebrow">Mensaje 3</Text>
              <Text>Samuel, te guardé tu hora de siempre.</Text>
            </Card>
          </View>
        ),
      },
    },
  },
  "ai-spark-glyph": {
    ejemplos: {
      halo: { note: "Desde 32 ya trae el halo: no hay que pintarlo aparte. Va con un texto que dice qué hace.", render: () => <ClientSummary /> },
    },
  },
  "chat-voice-mode": {
    ejemplos: {
      voice: {
        full: true,
        note: "Pide permiso de micrófono la primera vez. Si no puede escuchar, lo dice y deja escribir. En la app es una ruta a pantalla completa.",
        render: () => <AskByVoice />,
      },
    },
  },
  "icon-tile": {
    ejemplos: {
      tones: {
        note: "Seis tonos con significado y `ai`, que usa el degradado de la IA con el icono en blanco.",
        render: () => (
          <View className="flex-row flex-wrap gap-3">
            <IconTile icon="scissors" tone="primary" />
            <IconTile icon="settings" tone="neutral" />
            <IconTile icon="success" tone="positive" />
            <IconTile icon="error" tone="negative" />
            <IconTile icon="warning" tone="warning" />
            <IconTile icon="info" tone="info" />
            <IconTile icon="sparkles" tone="ai" />
          </View>
        ),
      },
      photo: {
        render: () => (
          <ListSection title="Servicios">
            <ListItem leading={<IconTile icon="scissors" tone="neutral" size="lg" src={SERVICE_PHOTO} />} title="Corte clásico" description="Con foto" />
            <ListItem leading={<IconTile icon="mustache" tone="neutral" size="lg" src={null} />} title="Arreglo de barba" description="Sin foto" />
            <ListItem leading={<IconTile icon="grooming" tone="neutral" size="lg" src="/foto-borrada.jpg" />} title="Corte y barba" description="La foto no carga" />
          </ListSection>
        ),
      },
      shortcuts: { label: "Atajos del inicio", note: "Cada atajo es un ActionTile con una baldosa `lg` del tono de su tema. Se toca entero.", render: () => <HomeShortcuts /> },
    },
  },
  "thema-icon": {
    ejemplos: {
      tones: {
        render: () => (
          <View className="flex-row flex-wrap items-center gap-4">
            <ThemaIcon name="success" tone="positive" />
            <ThemaIcon name="error" tone="negative" />
            <ThemaIcon name="warning" tone="warning" />
            <ThemaIcon name="info" tone="info" />
            <ThemaIcon name="bolt" tone="primary" />
            <ThemaIcon name="settings" tone="muted" />
            <View className="rounded-lg bg-primary p-2">
              <ThemaIcon name="scissors" tone="inverse" />
            </View>
          </View>
        ),
      },
      accessibility: {
        note: "Sin `label` el icono es decorativo y el lector lo salta. Si es la única señal, pasa un `label` y lo dice.",
        render: () => (
          <View className="items-start gap-4">
            {/* Decorativo: el texto del botón ya lo dice. */}
            <Button variant="outline" onPress={() => toast.success("Lista exportada")}>
              <ThemaIcon name="download" size="sm" />
              <Text>Exportar</Text>
            </Button>
            {/* Con significado: el icono es la única señal. */}
            <View className="flex-row items-center gap-2">
              <ThemaIcon name="success" tone="positive" size="sm" label="Encuesta publicada" />
              <Text>Cómo te fue en tu cita</Text>
            </View>
          </View>
        ),
      },
      fallback: {
        note: "Un nombre que no está en el registro sale como un triángulo de alerta, no como un hueco. TypeScript avisa antes de compilar.",
        hug: true,
        render: () => (
          <View>
            {/* @ts-expect-error: «patineta» no existe en IconName */}
            <ThemaIcon name="patineta" tone="warning" />
          </View>
        ),
      },
      catalog: { label: "Buscar en el catálogo", note: "Los nombres salen de iconRegistry, el mismo registro de la web. Enseña los primeros doce que coinciden.", render: () => <IconCatalog /> },
    },
  },
});
