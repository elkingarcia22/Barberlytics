import { router, Stack, useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { customerPermissions } from "@/features/customers/customerPermissions";
import type { BookDetail, BookVisit } from "@/features/customers2/types";
import { describeError, isApiError } from "@/lib/api/errors";
import { useCanSeeCustomer, useCustomerBook, useCustomerFile } from "~/data/customers";
import { t } from "~/i18n";
import { useSession } from "~/session/SessionProvider";
import { ActionFooter } from "~/vaho/blocks";
import { Avatar } from "~/vaho/data-display";
import { EmptyState } from "~/vaho/feedback";
import { InfoCardSkeleton } from "~/vaho/layout";
import { goBack, ThemaTabs } from "~/vaho/navigation";
import { RecordScreen } from "~/vaho/overlays";
import { Button } from "~/vaho/primitives";

import { CustomerProfileTab } from "./CustomerProfileTab";
import { CustomerSummaryTab } from "./CustomerSummaryTab";
import { rowText } from "./customerText";
import { CustomerVisitsTab } from "./CustomerVisitsTab";
import { useListOrder } from "./listOrder";
import { useCustomerActions } from "./useCustomerActions";

const TABS = [
  { id: "resumen", label: t("customers.tab.overview") },
  { id: "visitas", label: t("book.profile.visits") },
  { id: "datos", label: "Datos" },
];
const NOT_FOUND = 404;

function CustomerProblem({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const isMissing = !error || (isApiError(error) && error.status === NOT_FOUND);
  const { title, description } = isMissing ? { title: t("book.profile.notFound"), description: t("book.profile.notFoundHint") } : describeError(error);
  return (
    <View className="flex-1 justify-center bg-background">
      <Stack.Screen options={{ title: "" }} />
      <EmptyState
        icon={isMissing ? "users" : "warning"}
        title={title}
        description={description}
        action={
          <Button variant="outline" onPress={isMissing ? goBack : onRetry}>
            {isMissing ? "Volver" : "Intentar de nuevo"}
          </Button>
        }
      />
    </View>
  );
}

/** La ficha del cliente: qué toca con él, sus visitas y sus datos. Las flechas recorren la lista que se veía. */
export function CustomerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { access, branches } = useSession();
  const ids = useListOrder();
  const [tab, setTab] = React.useState("resumen");
  const canSee = useCanSeeCustomer();
  const book = useCustomerBook(id);
  const file = useCustomerFile(id);
  const row = book.data?.item;
  const { actions, busy } = useCustomerActions(row);
  const { showContact, showMoney, memberId } = customerPermissions(access);

  if (book.error && !book.data) return <CustomerProblem error={book.error} onRetry={() => void book.refetch()} />;
  if (row && !canSee(row)) return <CustomerProblem error={null} onRetry={() => undefined} />;

  const nameOf = (barberId: string | null) => book.data?.barbers.find((barber) => barber.id === barberId)?.name ?? null;
  // El barbero ve lo que cobró él, no lo que cobraron los demás.
  const canSeeTotal = (visit: BookVisit) => showMoney && (!access.isBarber || visit.barberId === memberId);
  const paidOf = ({ item, visits }: BookDetail) => {
    if (!showMoney) return null;
    if (!access.isBarber) return { total: item.ltv, hint: "Todo lo que ha pagado" };
    return { total: visits.reduce((sum, visit) => (visit.status === "completed" && canSeeTotal(visit) ? sum + visit.total : sum), 0), hint: "Lo que ha pagado contigo" };
  };
  const branch = branches.find((item) => item.id === row?.branchId);

  return (
    <RecordScreen
      ids={ids}
      openId={id}
      onOpenChange={(next) => router.setParams({ id: next })}
      title={row?.name ?? t("book.profile.loading")}
      titleLeading={<Avatar name={row?.name ?? ""} src={row?.avatarUrl} size="lg" />}
      description={row ? rowText(row) : undefined}
      prevLabel={t("book.profile.prev")}
      nextLabel={t("book.profile.next")}
      footer={row ? <ActionFooter actions={actions} busy={busy} /> : undefined}
    >
      <ThemaTabs tabs={TABS} activeTabId={tab} onTabChange={setTab} accessibilityLabel="Ficha del cliente" />
      {!book.data ? (
        <InfoCardSkeleton rows={4} />
      ) : tab === "resumen" ? (
        <CustomerSummaryTab book={book.data} file={file.data} nameOf={nameOf} paid={paidOf(book.data)} showHealth={showContact} currency={branch?.currency} />
      ) : tab === "visitas" ? (
        <CustomerVisitsTab key={id} visits={book.data.visits} nameOf={nameOf} canSeeTotal={canSeeTotal} currency={branch?.currency} />
      ) : file.data ? (
        <CustomerProfileTab file={file.data} branchName={branch?.name} showContact={showContact} />
      ) : file.error ? (
        <EmptyState
          icon="warning"
          title={describeError(file.error).title}
          description={describeError(file.error).description}
          action={
            <Button variant="outline" onPress={() => void file.refetch()}>
              Intentar de nuevo
            </Button>
          }
        />
      ) : (
        <InfoCardSkeleton rows={4} />
      )}
    </RecordScreen>
  );
}
