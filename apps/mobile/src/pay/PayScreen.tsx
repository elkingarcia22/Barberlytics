import { parseISO } from "date-fns";
import * as React from "react";
import { View } from "react-native";

import { shiftPayCycle, type PayCycleSettings } from "@/features/payroll/payCycle";
import { RULE_KEYS, type PayrollLine, type PayrollMember } from "@/features/payroll/types";
import { openAppointment } from "~/agenda/agendaRoutes";
import { clock, dayText } from "~/agenda/agendaText";
import { useNow } from "~/agenda/useNow";
import { dayKey } from "~/data/calendar";
import { useMyDisputes, useMyGoal, useMyPay, usePayCycle } from "~/data/payroll";
import { t } from "~/i18n";
import { LoadFailure } from "~/register/LoadFailure";
import type { RailAction } from "~/vaho/actions";
import { PeriodStepper } from "~/vaho/date";
import { shortRange } from "~/vaho/date/dateText";
import { OfflineBanner } from "~/vaho/device";
import { useOnline } from "~/vaho/device/network";
import { EmptyState } from "~/vaho/feedback";
import { InfoCardSkeleton } from "~/vaho/layout";
import { ListItem, ListSection, NavRow } from "~/vaho/lists";
import { ModuleScreen } from "~/vaho/navigation";
import { Button } from "~/vaho/primitives";

import { BalanceCard, DisputeList, MemberGoalCard, MovesCard, ProfitCard } from "./PayCards";
import { periodAt } from "./payModel";
import { openStatement, reportPay } from "./payRoutes";
import { usePayAccess } from "./usePayAccess";

const LINES_SHOWN = 8;

/** Lo que lleva ganado el barbero en su ciclo de pago o, si renta su silla, cómo va con la barbería. */
export function PayScreen() {
  const { forbidden, isDemo, isRent } = usePayAccess();
  const title = isRent ? "Mi negocio" : "Mi pago";
  const cycle = usePayCycle();
  if (forbidden) return <ModuleScreen title={title} forbidden={forbidden} />;
  if (cycle.data) return <PayHome title={title} settings={cycle.data} />;
  return (
    <ModuleScreen title={title}>
      {isDemo ? null : cycle.error ? <LoadFailure error={cycle.error} onRetry={() => void cycle.refetch()} /> : <InfoCardSkeleton rows={5} />}
    </ModuleScreen>
  );
}

function PayHome({ title, settings }: { title: string; settings: PayCycleSettings }) {
  const { isRent, canReport } = usePayAccess();
  const now = useNow();
  const [day, setDay] = React.useState(() => new Date());
  const { from, to, isCurrent } = periodAt(day, settings, now);
  const period = { from: dayKey(from), to: dayKey(to) };
  const pay = useMyPay(period);
  const goal = useMyGoal();
  const disputes = useMyDisputes();
  const isOffline = useOnline() === false;
  const member = pay.data?.members[0];

  const step = (direction: 1 | -1) => setDay(shiftPayCycle(day, settings, direction).from);
  const actions: RailAction[] = [
    ...(canReport && member ? [{ id: "report", label: t("payroll.dispute.cta"), icon: "feedback" as const, scope: ["screen" as const], blockedReason: isOffline ? "Sin conexión. Avisar necesita internet." : null, onSelect: () => reportPay(period.from, period.to) }] : []),
    { id: "refresh", label: "Actualizar", icon: "refresh", scope: ["screen"], onSelect: () => void Promise.all([pay.refetch(), goal.refetch(), disputes.refetch()]) },
  ];

  return (
    <ModuleScreen title={title} actions={actions}>
      <OfflineBanner lastSync={pay.dataUpdatedAt ? new Date(pay.dataUpdatedAt) : undefined} />
      <View className="gap-section">
        <PeriodStepper
          label={shortRange(from, to, now) ?? ""}
          caption={isCurrent ? "Este ciclo de pago" : undefined}
          onStep={step}
          previousLabel="Ciclo anterior"
          nextLabel="Ciclo siguiente"
          nextDisabled={isCurrent}
          today={isCurrent ? undefined : { label: "Este ciclo", onSelect: () => setDay(new Date()) }}
        />
        {!pay.data ? (
          pay.error ? <LoadFailure error={pay.error} onRetry={() => void pay.refetch()} /> : <InfoCardSkeleton rows={5} />
        ) : !member ? (
          <EmptyState icon="wallet" title={t("payroll.mine.emptyTitle")} description={t("payroll.mine.empty")} />
        ) : (
          <>
            <BalanceCard member={member} run={pay.data.run ?? null} />
            {isRent ? <ProfitCard member={member} /> : null}
            {isRent ? (
              <ListSection>
                <NavRow title={t("payroll.mine.tab.statement")} description="La renta, ciclo por ciclo" onPress={openStatement} />
              </ListSection>
            ) : null}
            <MovesCard member={member} />
            {/* La meta es del ciclo en curso: en uno anterior no dice nada. */}
            {isCurrent && goal.data ? <MemberGoalCard data={goal.data} /> : null}
            <DisputeList items={disputes.data?.items ?? []} />
            <Lines key={period.from} member={member} now={now} />
          </>
        )}
      </View>
    </ModuleScreen>
  );
}

const lineText = (line: PayrollLine, now: Date): string => {
  const date = parseISO(line.date);
  const rule = `${t(RULE_KEYS[line.rule])}${line.rate === null ? "" : ` ${line.rate} %`}`;
  return `${dayText(date, now)}, ${clock(date)} · ${line.service} · ${rule}`;
};

/** Servicio por servicio, del más reciente al más antiguo: lo que ganó o, con renta, lo que vendió. */
function Lines({ member, now }: { member: PayrollMember; now: Date }) {
  const { formatMoney, isRent } = usePayAccess();
  const [showsAll, setShowsAll] = React.useState(false);
  if (member.lines.length === 0) return <EmptyState icon="scissors" title="Aún no hay servicios cobrados" description="Cada cita que se cobra en este ciclo aparece aquí." />;
  const lines = [...member.lines].sort((a, b) => b.date.localeCompare(a.date));
  const visible = showsAll ? lines : lines.slice(0, LINES_SHOWN);
  return (
    <View className="gap-2">
      <ListSection records title={t(isRent ? "payroll.mine.rentLinesTitle" : "payroll.mine.linesTitle")} footer={isRent ? "La cifra es lo que pagó el cliente por el servicio." : "La cifra es tu comisión. La propina va aparte."}>
        {visible.map((line) => (
          <ListItem key={line.appointmentId} title={line.client} description={lineText(line, now)} descriptionLines={2} meta={formatMoney(isRent ? line.sale : line.commission)} accessory="chevron" onPress={() => openAppointment(line.appointmentId, line.date.slice(0, 10))} />
        ))}
      </ListSection>
      {lines.length > visible.length ? (
        <Button variant="ghost" className="self-start" onPress={() => setShowsAll(true)}>
          {`Ver los ${lines.length}`}
        </Button>
      ) : null}
    </View>
  );
}
