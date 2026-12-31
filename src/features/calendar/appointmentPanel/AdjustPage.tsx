import * as React from "react";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { isApiError } from "@/lib/api";
import { toastError } from "@/lib/query";
import { Field, NumberField } from "@/components/forms";
import { Spinner } from "@/components/feedback/Spinner";
import { PanelFooter } from "@/components/overlays";
import { Button } from "@/components/ui/button";
import { useCurrencyInput } from "@/features/branches";
import { servicesOf, type ModelContext } from "../calendarModel";
import { WRAP_BUTTON } from "../compact/wrapButton";
import { useUpdateAppointment } from "../queries";
import { DURATION_LIMITS, isValidDuration } from "./adjustRules";
import { PanelQuestion } from "./bookingStyle";
import type { AppointmentModel } from "./useAppointmentModel";

/**
 * Precio y duración de la cita, como una página del panel: un precio por
 * servicio (el acordado; con el de lista debajo si es otro) y cuánto dura. El
 * precio lo cambia quien puede tocar precios; la duración, quien puede mover la
 * cita. Lo que el rol no cambia no se enseña.
 */
export function AdjustPage({ model, ctx, canPrice, canDuration, onDone }: { model: AppointmentModel; ctx: ModelContext; canPrice: boolean; canDuration: boolean; onDone: () => void }) {
  const t = useAppT();
  const { symbol, decimals } = useCurrencyInput();
  const update = useUpdateAppointment();
  const { appointment, services } = model;
  const listed = servicesOf(ctx.catalog, { serviceIds: appointment.serviceIds, barberId: appointment.barberId });
  const [prices, setPrices] = React.useState<(number | null)[]>(() => services.map((service) => service.price));
  const [duration, setDuration] = React.useState<number | null>(appointment.durationMin);
  const [errors, setErrors] = React.useState<{ price?: string; duration?: string }>({});

  const pricesChanged = canPrice && prices.some((price, index) => price !== services[index]?.price);
  const durationChanged = canDuration && duration !== appointment.durationMin;

  const submit = () => {
    const next = {
      price: pricesChanged && prices.some((price) => price === null || price < 0) ? t("calendar.panel.adjust.priceError") : undefined,
      duration: durationChanged && !isValidDuration(duration) ? t("calendar.panel.adjust.durationError") : undefined,
    };
    setErrors(next);
    if (next.price || next.duration) return;
    update.mutate(
      {
        id: appointment.id,
        patch: {
          // El que queda igual al de lista no se guarda como acordado: si la lista cambia, lo sigue.
          ...(pricesChanged ? { servicePrices: prices.map((price, index) => (price === listed[index]?.price ? null : price)) } : {}),
          ...(durationChanged && duration !== null ? { durationMin: duration } : {}),
        },
      },
      {
        onSuccess: () => {
          toast.success(t("calendar.panel.adjust.done"));
          onDone();
        },
        onError: (error) => {
          const fields = isApiError(error) ? error.fieldErrors : undefined;
          const price = fields?.servicePrices?.[0];
          const minutes = fields?.durationMin?.[0] ?? fields?.start?.[0];
          if (price || minutes) setErrors({ price, duration: minutes });
          else toastError(error);
        },
      }
    );
  };

  return (
    <div className="flex flex-col gap-6" data-testid="panel-adjust">
      {canPrice && (
        <PanelQuestion title={t("calendar.panel.adjust.price")}>
          <div className="flex flex-col gap-4">
            {services.map((service, index) => {
              const list = listed[index]?.price ?? service.price;
              const value = prices[index] ?? null;
              return (
                <Field key={`${service.id}-${index}`} label={service.name} description={value !== list ? t("calendar.panel.adjust.listPrice", { price: ctx.formatMoney(list) }) : undefined} error={value === null || value < 0 ? errors.price : undefined}>
                  <NumberField
                    value={value}
                    onValueChange={(next) => setPrices((current) => current.map((price, at) => (at === index ? next : price)))}
                    min={0}
                    precision={decimals}
                    prefix={symbol}
                    aria-label={t("calendar.panel.adjust.priceOf", { name: service.name })}
                    data-testid="panel-adjust-price"
                  />
                </Field>
              );
            })}
          </div>
        </PanelQuestion>
      )}
      {canDuration && (
        <Field label={t("calendar.panel.adjust.duration")} description={t("calendar.panel.adjust.durationHint")} error={errors.duration}>
          <NumberField value={duration} onValueChange={setDuration} min={DURATION_LIMITS.min} max={DURATION_LIMITS.max} step={5} precision={0} suffix={t("calendar.panel.adjust.durationUnit")} aria-invalid={!!errors.duration} data-testid="panel-adjust-duration" />
        </Field>
      )}
      <PanelFooter>
        <Button type="button" size="lg" className={`w-full ${WRAP_BUTTON}`} onClick={submit} disabled={update.isPending || (!pricesChanged && !durationChanged)} data-testid="panel-adjust-submit">
          {update.isPending && <Spinner size="sm" tone="inverse" />}
          {t("calendar.panel.adjust.save")}
        </Button>
      </PanelFooter>
    </div>
  );
}
