import * as React from "react";
import { useAppT } from "@/app/i18n";
import { Spinner } from "@/components/feedback/Spinner";
import { ModalShell, } from "@/components/overlays";
import { useCompactViewport } from "@/components/action-rail";
import { AgendaWindow, PanelSubpage } from "./compact/AgendaWindow";
import { Field, NumberField } from "@/components/forms";
import { SegmentedControl } from "@/components/selection/SegmentedControl";
import { Heading, Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { ThemaIcon } from "@/icons";
import { appointmentStart, type ModelContext } from "./calendarModel";
import { useOpenKey } from "./calendarFormat";
import { STATUS_KEYS, type Appointment } from "./types";
import { CheckoutBill } from "./checkout/CheckoutBills";
import { OrderCard } from "./checkout/OrderCard";
import { SplitPage } from "./checkout/SplitPage";
import { CardProcessing } from "./checkout/CardProcessing";
import { PayMethods } from "./checkout/PaySection";
import { PanelQuestion } from "./appointmentPanel/bookingStyle";
import type { SendTarget } from "./appointmentPanel/sendTarget";
import { TRACK } from "./appointmentPanel/panelLogic";
import { Stepper } from "@/components/navigation";
import { formatClock } from "@/components/scheduling";
import { useCheckout, type CheckoutController } from "./checkout/useCheckout";
import { WRAP_BUTTON } from "./compact/wrapButton";
import { useCurrencyInput } from "@/features/branches";
import { PanelFooter } from "@/components/overlays";
import { PanelCard } from "@/components/panel";

/**
 * Cobrar, con la cara del panel de la cita: el avance de la cita arriba y una
 * tarjeta teñida con «Cobrar US$ …», y dentro lo que se cobra en una línea
 * (se abre con «Editar») con «Agregar» para lo ocasional, «¿Cómo paga?» (un
 * selector y, debajo, lo de la forma elegida), «Tu orden» y un solo botón
 * principal, que se queda pegado abajo cuando no cabe. La propina se pregunta
 * al pulsar «Cobrar», en su ventana, como en la reserva.
 */

export interface CheckoutDrawerProps {
  appointment: Appointment | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Salir sin cobrar. Sin esto, cierra. */
  onBack?: () => void;
  ctx: ModelContext;
  onPaid: (appointment: Appointment) => void;
  /** Las otras citas sin cobrar de su visita: salen marcadas para cobrarlas juntas. */
  companions?: readonly Appointment[];
  /** Otras citas del día sin cobrar que se pueden sumar a este cobro. */
  candidates?: readonly Appointment[];
}

const NO_TIP = "none";

export function CheckoutDrawer(props: CheckoutDrawerProps) {
  const key = `${useOpenKey(props.open)}-${props.appointment?.id ?? ""}`;
  if (!props.appointment) return null;
  return <CheckoutPanel key={key} {...props} appointment={props.appointment} />;
}

function CheckoutPanel({ appointment: opened, open, onOpenChange, onBack, ctx, onPaid, companions, candidates }: CheckoutDrawerProps & { appointment: Appointment }) {
  const t = useAppT();
  const checkout = useCheckout({
    appointment: opened,
    companions,
    candidates,
    ctx,
    onPaid,
    onClose: () => onOpenChange(false),
  });
  const { appointment } = checkout;
  const compact = useCompactViewport();
  const [splitOpen, setSplitOpen] = React.useState(false);
  const [tipOpen, setTipOpen] = React.useState(false);
  // Con propinas en Configuración se preguntan al cobrar; si no, se cobra directo.
  const charge = () => (checkout.tipOptions.length > 0 ? setTipOpen(true) : void checkout.pay(NO_TIP));
  const canContact = ctx.access?.canContact ?? true;
  const target: SendTarget | null = checkout.client
    ? {
        appointmentId: appointment.id,
        email: canContact ? (checkout.client.email ?? "") : "",
        phone: canContact ? checkout.client.phone.replace(/[^\d+]/g, "") : "",
      }
    : null;

  return (
    <AgendaWindow
      as="form"
      pageBack
      confirmDiscard={checkout.dirty}
      pending={checkout.paying}
      open={open}
      onOpenChange={(next) => (!next && onBack ? onBack() : onOpenChange(next))}
      size="lg"
      title={checkout.together.length > 0 ? t("calendar.checkout.titleVisit") : t("calendar.checkout.title")}
      description={checkout.client ? `${checkout.client.name} · ${checkout.barber?.name ?? ""}` : undefined}
    >
      {splitOpen ? (
        <PanelSubpage title={t("calendar.checkout.split.title")} onBack={() => setSplitOpen(false)}>
          <SplitPage checkout={checkout} ctx={ctx} onDone={() => setSplitOpen(false)} />
        </PanelSubpage>
      ) : (
      <div className="flex flex-col gap-5" data-testid="checkout-drawer">
        {/* En pantalla chica el avance se resume en una línea que diría «Cobrada» antes de cobrar. */}
        {!compact && <CheckoutStepper appointment={appointment} ctx={ctx} />}
        {checkout.charging ? (
          <CardProcessing checkout={checkout} charging={checkout.charging} ctx={ctx} />
        ) : (
        <PanelCard tone="warning" className="gap-5" testId="checkout-card">
          <div className="flex flex-col gap-1">
            <Heading level={2}>
              {t("calendar.checkout.heading", {
                total: ctx.formatMoney(checkout.total),
              })}
            </Heading>
            <Text tone="secondary">{t("calendar.checkout.lead")}</Text>
          </div>
          <CheckoutBill checkout={checkout} appointment={appointment} ctx={ctx} onSplit={() => setSplitOpen(true)} />

          <PanelQuestion title={t("calendar.checkout.howPays")}>
            <PayMethods checkout={checkout} ctx={ctx} target={target} />
          </PanelQuestion>
          <OrderCard checkout={checkout} ctx={ctx} appointment={appointment} />
          <PanelFooter>
            <div data-testid="checkout-pay-bar">
              <Button className={`w-full ${WRAP_BUTTON}`} size="lg" onClick={charge} disabled={!checkout.ready || checkout.paying} data-testid="checkout-pay">
                {checkout.paying ? <Spinner size="sm" tone="inverse" /> : <ThemaIcon name="lock" />}
                {checkout.payChoice === "link"
                  ? t("calendar.checkout.link.paid", {
                      total: ctx.formatMoney(checkout.total),
                    })
                  : t("calendar.checkout.payAmount", {
                      total: ctx.formatMoney(checkout.total),
                    })}
              </Button>
            </div>
          </PanelFooter>
        </PanelCard>
        )}
      </div>
      )}
      {/* Se monta al abrir: así sale marcada la propina de Configuración, que llega después. */}
      <TipModal key={tipOpen ? "open" : "closed"} open={tipOpen} onOpenChange={setTipOpen} checkout={checkout} ctx={ctx} />
    </AgendaWindow>
  );
}

/** El avance de la cita, como en su panel: el cobro es el último paso. */
function CheckoutStepper({ appointment, ctx }: { appointment: Appointment; ctx: ModelContext }) {
  const t = useAppT();
  return (
    <Stepper
      size="sm"
      aria-label={t("calendar.detail.track")}
      current={TRACK.length - 1}
      steps={TRACK.map((status) => ({
        id: status,
        label: t(status === "scheduled" ? "calendar.detail.trackScheduled" : STATUS_KEYS[status]),
        description: status === "scheduled" ? formatClock(appointmentStart(appointment), ctx.intl) : undefined,
      }))}
    />
  );
}

/** La propina para el barbero, al pulsar «Cobrar» (como en la reserva): al elegirla se cobra. */
function TipModal({ open, onOpenChange, checkout, ctx }: { open: boolean; onOpenChange: (open: boolean) => void; checkout: CheckoutController; ctx: ModelContext }) {
  const { symbol: currencySymbol } = useCurrencyInput();
  const { t } = checkout;
  const { tabs, firstTab, selected } = checkout.tips;
  const [choice, setChoice] = React.useState(selected ?? NO_TIP);
  const [tab, setTab] = React.useState<string>(firstTab);
  const [custom, setCustom] = React.useState<number | null>(null);
  const tip = checkout.tipOf(choice, custom);
  const options = [
    { value: NO_TIP, label: t("calendar.checkout.noTip") },
    ...checkout.tipOptions.filter((option) => option.type === tab).map((option) => ({
      value: option.id,
      label: option.type === "percent" ? `${option.value}% · ${ctx.formatMoney(checkout.tipOf(option.id))}` : ctx.formatMoney(option.value),
    })),
    { value: "custom", label: t("calendar.checkout.customTip") },
  ];
  return (
    <ModalShell
      open={open}
      onOpenChange={onOpenChange}
      size="md"
      title={t("calendar.checkout.tipFor", {
        name: checkout.barber?.name.split(" ")[0] ?? "",
      })}
      description={t("calendar.checkout.tipAsk")}
      actions={
        <Button
          type="button"
          size="lg"
          className={`w-full ${WRAP_BUTTON}`}
          disabled={checkout.paying}
          onClick={() => {
            onOpenChange(false);
            void checkout.pay(choice, custom);
          }}
          data-testid="checkout-tip-pay"
        >
          {checkout.paying ? <Spinner size="sm" tone="inverse" /> : <ThemaIcon name="lock" />}
          {tip > 0
            ? t("calendar.checkout.tipAndPay", {
                total: ctx.formatMoney(checkout.totalWithTip(tip)),
              })
            : t("calendar.checkout.tipSkipPay", {
                total: ctx.formatMoney(checkout.total),
              })}
        </Button>
      }
    >
      <div className="flex flex-col gap-3">
        {tabs.length > 1 && (
          <SegmentedControl
            ariaLabel={t("calendar.checkout.tipKind")}
            value={tab}
            onChange={(next) => {
              setTab(next);
              // Lo marcado se queda atrás con su pestaña: no se cobra una propina que no se ve.
              if (choice !== "custom") setChoice(next === firstTab && selected ? selected : NO_TIP);
            }}
            options={tabs.map((kind) => ({ value: kind, label: t(kind === "percent" ? "cfg.percent" : "cfg.fixedAmount") }))}
          />
        )}
        <div role="radiogroup" aria-label={t("calendar.checkout.tip")} className="flex flex-wrap gap-2">
          {options.map((option) => {
            const selected = choice === option.value;
            return (
              <Button key={option.value} type="button" role="radio" aria-checked={selected} variant={selected ? "default" : "outline"} className="min-w-[5rem] rounded-full tabular-nums" onClick={() => setChoice(option.value)}>
                {option.label}
              </Button>
            );
          })}
        </div>
        {choice === "custom" && (
          <Field label={t("calendar.checkout.tip")}>
            <NumberField value={custom} onValueChange={setCustom} min={0} step={1} prefix={currencySymbol} size="sm" autoFocus />
          </Field>
        )}
      </div>
    </ModalShell>
  );
}
