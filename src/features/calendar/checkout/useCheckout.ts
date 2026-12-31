import * as React from "react";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { useSettingsList, useSettingsSection } from "@/features/settings/settingsQueries";
import { useBranchCountry } from "@/features/branches";
import { transferAppsFor, type TransferVia } from "@/features/payments/transferApps";
import { cardFeeSchema, deviceSchema, tipsSchema } from "@/features/settings/settingsTypes";
import { findBarber, findClient, newLinkId, servicesOf, type ModelContext } from "../calendarModel";
import { FALLBACK_TIPS, appointmentBill, changeDue, discountAmount, sumBills, surchargeAmount, tipAmount, tipView, type TipChoice } from "../checkoutMath";
import { useCheckoutAppointment, useCheckoutVisit, useSplitBill, useUpdateAppointment } from "../queries";
import { PAYMENT_METHOD_KEYS, type Appointment, type CheckoutInput, type CheckoutWallet, type PaymentMethod, type PaymentPart, type ProductLine, type SplitBillInput } from "../types";
import { useCustomerRelationship } from "@/features/customers/relationship";
import { calendarApi } from "../api";
import { allocateParts, paymentOf } from "./allocate";
import { couponDiscount, type Coupon } from "@/features/marketing/coupons";
import { cents, equalLines, giftOf, linesTotal, mixedLines, paymentOfLines, type PayLine, type PayLinkRef, type PayMode } from "./payLines";
import { cardProblemOf, useDeviceStatus, type CardProblem } from "./payments";
import { toastError } from "@/lib/query";

/**
 * El estado del cobro de la caja, sin interfaz: la cuenta (citas que se
 * cobran juntas, servicios con su precio, productos, la tarjeta de regalo que
 * se vende y el descuento) y el pago (propina, la tarjeta de regalo del
 * cliente y cómo paga: efectivo, tarjeta con su datáfono, link, mixto o en
 * partes). Calcula lo que se cobra igual que el servidor y cierra cada cita
 * con lo suyo.
 */

/** Cómo paga: efectivo, tarjeta, link, tarjeta de regalo, mixto (dos formas) o en partes. */
export type PayChoice = PayMode;
export type DiscountType = "percent" | "amount";

export interface GiftSaleDraft {
  amount: number | null;
  recipientName: string;
  recipientContact: string;
}

const NO_APPOINTMENTS: readonly Appointment[] = [];
const PART_COUNT = 2;

type BillDraft = Required<Pick<SplitBillInput, "serviceIds" | "products" | "servicePrices" | "productPrices">>;

export interface UseCheckoutOptions {
  appointment: Appointment;
  /** Las demás citas sin cobrar de su visita (enlazadas): salen marcadas. */
  companions?: readonly Appointment[];
  /** Otras citas del día sin cobrar que se pueden sumar al cobro. */
  candidates?: readonly Appointment[];
  ctx: ModelContext;
  onPaid: (appointment: Appointment) => void;
  onClose: () => void;
}

export function useCheckout({ appointment: opened, companions: offered = NO_APPOINTMENTS, candidates = NO_APPOINTMENTS, ctx, onPaid, onClose }: UseCheckoutOptions) {
  const t = useAppT();
  /** La cita que se cobra: al separar la cuenta o cambiar de barbero, como quedó en el servidor. */
  const [appointment, setAppointment] = React.useState(opened);
  /** Las cuentas que salieron de esta: se ofrecen enseguida, sin esperar a que la agenda se recargue. */
  const [splitOff, setSplitOff] = React.useState<readonly Appointment[]>([]);
  const companions = [...offered, ...splitOff.filter((item) => !offered.some((other) => other.id === item.id))];
  const splitBill = useSplitBill();
  const checkout = useCheckoutAppointment();
  const checkoutVisit = useCheckoutVisit();
  // Transferencia: por dónde llega (las del país de la sede) y la referencia del comprobante.
  const transferApps = transferAppsFor(useBranchCountry());
  const [transferVia, setTransferVia] = React.useState<TransferVia>(transferApps[0]);
  const [transferReference, setTransferReference] = React.useState("");
  const update = useUpdateAppointment();
  const tipSettings = useSettingsSection("tips", tipsSchema, appointment.branchId);
  const cardFee = useSettingsSection("cardFee", cardFeeSchema, appointment.branchId);
  const devicesQuery = useSettingsList("devices", deviceSchema);
  // Los de la sucursal de la cita y los que sirven en todas.
  const registered = (devicesQuery.data?.items ?? []).filter((device) => device.branchId === null || device.branchId === appointment.branchId);

  // La cuenta.
  const [serviceIds, setServiceIds] = React.useState<string[]>(appointment.serviceIds);
  const [servicePrices, setServicePrices] = React.useState<(number | null)[]>(() => appointment.serviceIds.map((_, index) => appointment.servicePrices?.[index] ?? null));
  const [products, setProducts] = React.useState<ProductLine[]>(appointment.products);
  const [productPrices, setProductPrices] = React.useState<Record<string, number>>(appointment.productPrices ?? {});
  const [extraIds, setExtraIds] = React.useState<readonly string[]>([]);
  const [companionIds, setCompanionIds] = React.useState<readonly string[]>(() => offered.map((item) => item.id));
  /** Las citas sumadas al cobro quedan enlazadas con esta (una sola visita). */
  const [linkExtras, setLinkExtras] = React.useState(true);
  const [discountType, setDiscountType] = React.useState<DiscountType>("percent");
  const [discountValue, setDiscountValue] = React.useState<number | null>(null);
  const [discountReason, setDiscountReason] = React.useState("");
  // Un cupón de la barbería en vez del descuento a mano (Configuración › Cupones): el servidor lo valida al aplicarlo.
  const [coupon, setCoupon] = React.useState<Coupon | null>(null);
  const [couponOpen, setCouponOpen] = React.useState(false);
  const [giftSale, setGiftSale] = React.useState<GiftSaleDraft | null>(null);

  // El pago.
  const tipOptions: readonly TipChoice[] = tipSettings.data?.options.length ? tipSettings.data.options : FALLBACK_TIPS;
  const tips = tipView(tipOptions, tipSettings.data);
  const [tipChoice, setTipChoice] = React.useState<string>("none");
  const [customTip, setCustomTip] = React.useState<number | null>(null);
  const [payChoice, setPayChoice] = React.useState<PayChoice>("cash");
  const [received, setReceived] = React.useState<number | null>(null);
  /** El datáfono elegido a mano; sin elegir, el primero en línea. */
  const [pickedDevice, setPickedDevice] = React.useState<string | null>(null);
  /** La tarjeta va en camino: cuánto y por cuál datáfono. */
  const [charging, setCharging] = React.useState<{ amount: number; devices: string } | null>(null);
  /** El último intento con tarjeta no pasó. */
  const [cardProblem, setCardProblem] = React.useState<CardProblem | null>(null);
  /** Mixto y en partes: cada línea con su forma de pago. */
  const [draftLines, setLines] = React.useState<PayLine[]>([]);
  /** «Personalizado» en partes: los montos los pone quien cobra. */
  const [customParts, setCustomParts] = React.useState(false);
  /** Con la tarjeta de regalo: con qué se paga lo que no cubre. */
  const [giftRest, setGiftRest] = React.useState<"cash" | "card">("cash");
  const [gift, setGift] = React.useState<{ code: string; balance: number } | null>(null);
  const [sentLink, setSentLink] = React.useState<PayLinkRef | null>(null);
  const [checkingGift, setCheckingGift] = React.useState(false);
  /**
   * Lo que tiene a su favor (Clientes › Fidelidad): la cortesía de su membresía, una sesión de un paquete y su saldo.
   * Va primero y lo que no cubre se paga con la forma elegida.
   */
  const relationship = useCustomerRelationship(appointment.clientId ?? "");
  const [useCourtesy, setUseCourtesy] = React.useState(false);
  const [packageId, setPackageId] = React.useState<string | null>(null);
  const [creditWanted, setCreditWanted] = React.useState<number | null>(null);

  /* Con tarjeta se pregunta qué datáfonos están en línea: los apagados se ven, pero no se eligen. */
  const usesCard = payChoice === "card" || (payChoice === "gift" && giftRest === "card") || ((payChoice === "mixed" || payChoice === "parts") && draftLines.some((line) => line.method === "card"));
  const deviceStatus = useDeviceStatus(usesCard && registered.length > 0);
  const checkingDevices = deviceStatus.isFetching;
  const devices = registered.map((device) => ({ ...device, online: !checkingDevices && (deviceStatus.data?.items.some((item) => item.id === device.id && item.online) ?? false) }));
  const firstOnline = devices.find((device) => device.online)?.id;
  const deviceId = pickedDevice ?? firstOnline ?? null;
  const canCharge = (id: string | null | undefined): boolean => (!devicesQuery.isPending && registered.length === 0) || devices.some((device) => device.id === id && device.online);
  const lines = draftLines.map((line) => (line.method === "card" && !line.deviceId && firstOnline ? { ...line, deviceId: firstOnline } : line));

  const client = findClient(ctx.catalog, appointment.clientId);
  const barber = findBarber(ctx.catalog, appointment.barberId);
  const services = servicesOf(ctx.catalog, { serviceIds, barberId: appointment.barberId });
  const extras = candidates.filter((item) => extraIds.includes(item.id));
  const together = [...companions.filter((item) => companionIds.includes(item.id)), ...extras];
  const pricesChanged = servicePrices.some((price) => price !== null) || Object.keys(productPrices).length > 0;

  const hadPrices = Boolean(appointment.servicePrices?.some((price) => price !== null)) || Object.keys(appointment.productPrices ?? {}).length > 0;

  // El descuento va sobre la cita abierta, a precio ya ajustado (antes de impuestos).
  const billWith = (draft: BillDraft) => {
    const linePrices = { servicePrices: draft.servicePrices, productPrices: draft.productPrices };
    const listBill = appointmentBill(ctx.catalog, draft.serviceIds, draft.products, appointment.online, appointment.barberId, linePrices);
    const base = cents(listBill.subtotal - listBill.discount);
    const off = coupon ? couponDiscount(coupon, base) : discountAmount(discountValue ? { type: discountType, value: discountValue } : null, base);
    return { discount: off, bill: appointmentBill(ctx.catalog, draft.serviceIds, draft.products, appointment.online, appointment.barberId, { ...linePrices, checkoutDiscount: off }) };
  };
  const { discount, bill: ownBill } = billWith({ serviceIds, products, servicePrices, productPrices });
  const togetherBills = together.map((item) => appointmentBill(ctx.catalog, item.serviceIds, item.products, item.online, item.barberId, item));
  const bill = sumBills([ownBill, ...togetherBills]);

  /* Lo suyo: qué se puede usar en esta cuenta y cuánto cubre cada cosa (el precio de su servicio en la cuenta). */
  const priceOf = (serviceId: string): number => {
    const index = serviceIds.indexOf(serviceId);
    if (index < 0) return 0;
    const service = ctx.catalog.services.find((item) => item.id === serviceId);
    return servicePrices[index] ?? ctx.catalog.barbers.find((item) => item.id === appointment.barberId)?.prices?.[serviceId] ?? service?.price ?? 0;
  };
  const mine = relationship.data;
  const membership = mine?.membership ?? null;
  const courtesyFits = membership !== null && membership.available > 0 && membership.rewardServiceId !== undefined && serviceIds.includes(membership.rewardServiceId);
  const packages = (mine?.packages ?? []).filter((item) => item.remaining > 0 && item.serviceId !== undefined && serviceIds.includes(item.serviceId));
  const chosenPackage = packages.find((item) => item.id === packageId) ?? null;
  const credit = mine?.credit ?? 0;

  /** La propina de una opción (`none`, `custom` o el id de Configuración): se elige al pulsar «Cobrar». */
  const tipOf = (choice: string, custom: number | null = customTip): number => {
    const option = tipOptions.find((item) => item.id === choice);
    return choice === "custom" ? Math.max(0, custom ?? 0) : option ? tipAmount(option, bill.subtotal) : 0;
  };
  const giftSaleAmount = giftSale?.amount && giftSale.amount > 0 ? giftSale.amount : 0;
  const lined = payChoice === "mixed" || payChoice === "parts";
  /**
   * Lo que se cobra con una propina dada. La cuenta entera (`grand`) se reparte entre las formas de
   * pago; la tarjeta de regalo cubre de lo de esta cita, y el recargo va sobre lo que se pasa con tarjeta.
   */
  /** Lo que cubre lo suyo con una propina dada: primero la cortesía, luego el paquete y el saldo, sin pasarse de su cuenta. */
  const walletWith = (tipValue: number) => {
    const cap = cents(ownBill.due + tipValue);
    const courtesyAmount = useCourtesy && courtesyFits && membership ? cents(Math.min(membership.rewardValue, priceOf(membership.rewardServiceId!), cap)) : 0;
    const packageAmount = chosenPackage?.serviceId ? cents(Math.min(priceOf(chosenPackage.serviceId), cap - courtesyAmount)) : 0;
    const creditAmount = creditWanted ? cents(Math.min(creditWanted, credit, cap - courtesyAmount - packageAmount)) : 0;
    return { courtesyAmount, packageAmount, creditAmount, total: cents(courtesyAmount + packageAmount + creditAmount) };
  };
  const amountsWith = (tipValue: number) => {
    const walletUsed = walletWith(tipValue).total;
    const grand = cents(bill.due + tipValue + giftSaleAmount - walletUsed);
    const ownGrand = cents(ownBill.due + tipValue + giftSaleAmount - walletUsed);
    const shaped = payChoice === "mixed" ? mixedLines(lines, grand) : lines;
    const wantedGift = payChoice === "gift" ? grand : lined ? giftOf(shaped) : 0;
    const giftUsed = gift ? cents(Math.min(gift.balance, ownGrand, wantedGift)) : 0;
    const cardAmount = payChoice === "card" || (payChoice === "gift" && giftRest === "card") ? cents(grand - giftUsed) : payChoice === "mixed" ? cents(shaped.filter((line) => line.method === "card").reduce((sum, line) => sum + line.amount, 0)) : 0;
    // En mixto con varias citas las líneas se reparten entre ellas: ahí el recargo no se cobra.
    const fee = cardAmount > 0 && !(payChoice === "mixed" && together.length > 0) ? surchargeAmount(cardFee.data, "card", cardAmount) : 0;
    return { grand, giftApplied: giftUsed, walletApplied: walletUsed, lines: shaped, surcharge: fee, total: cents(grand - giftUsed + fee) };
  };
  const tip = tipOf(tipChoice);
  const { grand, giftApplied, walletApplied, lines: shownLines, surcharge, total } = amountsWith(tip);
  const wallet = walletWith(tip);
  const change = payChoice === "cash" ? changeDue(received, total) : null;
  const linesLeft = lined ? cents(grand - linesTotal(shownLines)) : 0;
  const giftLines = giftOf(shownLines);

  /* ---------------------------------------------------------------- la cuenta */

  const setServicePrice = (index: number, price: number | null) => setServicePrices((current) => current.map((value, i) => (i === index ? price : value)));
  const removeService = (index: number) => {
    setServiceIds((current) => current.filter((_, i) => i !== index));
    setServicePrices((current) => current.filter((_, i) => i !== index));
  };
  const addService = (id: string) => {
    setServiceIds((current) => [...current, id]);
    setServicePrices((current) => [...current, null]);
  };
  const addProduct = (productId: string) =>
    setProducts((current) => {
      const existing = current.find((line) => line.productId === productId);
      return existing ? current.map((line) => (line.productId === productId ? { ...line, qty: line.qty + 1 } : line)) : [...current, { productId, qty: 1 }];
    });
  const setProductQty = (productId: string, qty: number) => setProducts((current) => (qty <= 0 ? current.filter((line) => line.productId !== productId) : current.map((line) => (line.productId === productId ? { ...line, qty } : line))));
  const setProductPrice = (productId: string, price: number | null) =>
    setProductPrices((current) => {
      const rest = Object.fromEntries(Object.entries(current).filter(([id]) => id !== productId));
      return price === null ? rest : { ...rest, [productId]: price };
    });
  const toggleCompanion = (id: string) => setCompanionIds((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  const addExtra = (id: string) => setExtraIds((current) => (current.includes(id) ? current : [...current, id]));
  const removeExtra = (id: string) => setExtraIds((current) => current.filter((item) => item !== id));

  /* ---------------------------------------------- separar la cuenta y el barbero */

  /** Lo que se queda y lo que se va con lo marcado, y cuánto se cobraría en cada cuenta. */
  const splitPreview = (move: SplitBillInput["move"]) => {
    const movedQty = (productId: string): number => move.products.find((line) => line.productId === productId)?.qty ?? 0;
    const indexes = serviceIds.map((_, index) => index).filter((index) => !move.services.includes(index));
    const stay = { serviceIds: indexes.map((index) => serviceIds[index]), servicePrices: indexes.map((index) => servicePrices[index]), products: products.map((line) => ({ ...line, qty: line.qty - movedQty(line.productId) })).filter((line) => line.qty > 0), productPrices };
    const movedPrices = { servicePrices: move.services.map((index) => servicePrices[index]), productPrices };
    return { stay: billWith(stay).bill.due, moved: appointmentBill(ctx.catalog, move.services.map((index) => serviceIds[index]), move.products, null, appointment.barberId, movedPrices).due };
  };
  /** Pasa lo marcado a otra cuenta enlazada. Con otro barbero se siguen cobrando juntas; si solo se separa, la nueva queda aparte. */
  const separate = async (move: SplitBillInput["move"], barberId?: string): Promise<boolean> => {
    try {
      const { appointment: kept, created } = await splitBill.mutateAsync({ id: appointment.id, input: { serviceIds, products, ...(pricesChanged || hadPrices ? { servicePrices, productPrices } : {}), move, ...(barberId ? { barberId } : {}) } });
      setAppointment(kept);
      setServiceIds(kept.serviceIds);
      setServicePrices(kept.serviceIds.map((_, index) => kept.servicePrices?.[index] ?? null));
      setProducts(kept.products);
      setProductPrices(kept.productPrices ?? {});
      setSplitOff((current) => [...current, created]);
      if (barberId) setCompanionIds((current) => [...current, created.id]);
      return true;
    } catch (error) {
      toastError(error);
      return false;
    }
  };
  const separateBill = async (move: SplitBillInput["move"]): Promise<boolean> => {
    const done = await separate(move);
    if (done) toast.success(t("calendar.checkout.split.done"), { description: t("calendar.checkout.split.doneHint") });
    return done;
  };
  const barberChanged = (barberId: string) => toast.success(t("calendar.checkout.barber.done", { name: findBarber(ctx.catalog, barberId)?.name ?? "" }));
  /** Quién hizo un servicio. Una cita es de un solo barbero: si hay más servicios, ese pasa a una cita enlazada del otro. */
  const changeServiceBarber = async (index: number, barberId: string) => {
    if (barberId === appointment.barberId) return;
    if (serviceIds.length > 1) {
      if (await separate({ services: [index], products: [] }, barberId)) barberChanged(barberId);
      return;
    }
    if (await moveToBarber(appointment.id, barberId)) setAppointment((current) => ({ ...current, barberId }));
  };
  /** Pasa una cita entera a otro barbero. El servicio ya se hizo: no se revisa si el otro tenía la hora ocupada. */
  const moveToBarber = async (id: string, barberId: string): Promise<boolean> => {
    try {
      await update.mutateAsync({ id, patch: { barberId, force: true } });
      setSplitOff((current) => current.map((item) => (item.id === id ? { ...item, barberId } : item)));
      barberChanged(barberId);
      return true;
    } catch (error) {
      toastError(error);
      return false;
    }
  };

  /* ---------------------------------------------------------------- el pago */

  const choosePay = (next: PayChoice) => {
    setPayChoice(next);
    setSentLink(null);
    setCardProblem(null);
    // Mixto: efectivo y tarjeta para empezar (se cambian); la segunda se lleva lo que falta.
    if (next === "mixed") setLines([{ method: "cash", amount: 0 }, { method: "card", amount: grand }]);
    // En partes: dos iguales, efectivo y tarjeta, para empezar.
    if (next === "parts") {
      setCustomParts(false);
      setLines(equalLines(grand, PART_COUNT, (index) => (index === 0 ? { method: "cash" } : { method: "card" })));
    }
  };
  /** En partes: 2, 3 o 4 iguales, o `null` para ponerlos a mano (personalizado). */
  const setPartCount = (count: number | null) => {
    if (count === null) {
      setCustomParts(true);
      return;
    }
    setCustomParts(false);
    setLines((current) => equalLines(grand, count, (index) => ({ method: current[index]?.method ?? "card", ...(current[index]?.deviceId ? { deviceId: current[index].deviceId } : {}) })));
  };
  const updateLine = (index: number, patch: Partial<PayLine>) =>
    setLines((current) =>
      current.map((line, i) => {
        if (i !== index) return line;
        const next = { ...line, ...patch };
        // Cambiar de forma o de monto un link ya enviado obliga a mandarlo otra vez.
        return line.method === "link" && (patch.method !== undefined || patch.amount !== undefined) ? { ...next, sent: false, link: undefined, paid: false } : next;
      })
    );
  const addLine = () => setLines((current) => [...current, { method: "cash", amount: Math.max(0, cents(grand - linesTotal(current))) }]);
  const removeLine = (index: number) => setLines((current) => (current.length > 2 ? current.filter((_, i) => i !== index) : current));

  const applyGift = async (code: string) => {
    if (!code.trim()) return;
    setCheckingGift(true);
    try {
      setGift(await calendarApi.checkGiftCard(code.trim()));
    } catch (error) {
      toastError(error);
    } finally {
      setCheckingGift(false);
    }
  };

  /**
   * Si se puede cobrar ya: el link se manda primero; con tarjeta de regalo, aplicada y con saldo; en
   * partes, tienen que cuadrar y cada link estar enviado.
   */
  /** El enlace enviado vale mientras la cuenta siga siendo la misma: si cambia, hay que mandar otro. */
  const linkTotal = amountsWith(0).total;
  const link = sentLink && Math.abs(sentLink.amount - linkTotal) <= 0.01 ? sentLink : null;
  const cardOk = !usesCard || (payChoice === "card" || payChoice === "gift" ? canCharge(deviceId) || total <= 0.004 : shownLines.every((line) => line.method !== "card" || line.amount <= 0.004 || canCharge(line.deviceId)));
  const giftOk = !(payChoice === "gift" || giftLines > 0) || (gift !== null && giftLines <= gift.balance + 0.004);
  const linesOk = !lined || (Math.abs(linesLeft) <= 0.01 && shownLines.every((line) => line.method !== "link" || line.sent));
  const splitting = splitBill.isPending || update.isPending;
  const ready = services.length > 0 && !splitting && !(payChoice === "link" && !link) && cardOk && giftOk && linesOk && !(giftSale && (!giftSale.amount || giftSale.recipientName.trim().length < 2));

  /** Cobra con la propina elegida en la ventana de «Cobrar» (en partes, la propina se suma a la última). */
  const pay = async (tipChoiceNow: string = tipChoice, customNow: number | null = customTip) => {
    setTipChoice(tipChoiceNow);
    setCustomTip(customNow);
    const tip = tipOf(tipChoiceNow, customNow);
    const { giftApplied, walletApplied, lines: payLines, surcharge, total } = amountsWith(tip);
    const used = walletWith(tip);
    const walletInput: CheckoutWallet | null =
      walletApplied > 0
        ? {
            ...(used.creditAmount > 0 ? { credit: used.creditAmount } : {}),
            ...(used.packageAmount > 0 && chosenPackage ? { packageId: chosenPackage.id, packageAmount: used.packageAmount } : {}),
            ...(used.courtesyAmount > 0 ? { courtesyAmount: used.courtesyAmount } : {}),
          }
        : null;
    const ownDue = cents(ownBill.due + tip + giftSaleAmount - giftApplied - walletApplied);
    const dues = [ownDue, ...togetherBills.map((item) => item.due)];
    // Las líneas sin la tarjeta de regalo; en partes la propina (elegida al cobrar) va en la última.
    const paidLines = lined ? payLines.filter((line) => line.method !== "gift") : [];
    const withTip = payChoice === "parts" && paidLines.length > 0 ? paidLines.map((line, index) => (index === paidLines.length - 1 ? { ...line, amount: cents(line.amount + tip) } : line)) : paidLines;
    const asParts = withTip.map(({ method, amount, deviceId }) => ({ method: method as PaymentPart["method"], amount, ...(method === "card" && deviceId ? { deviceId } : {}) }));
    // Varias citas a la vez con líneas: se reparten en orden y cada una se cierra con lo suyo.
    const allocated = lined && together.length > 0 ? allocateParts(asParts, dues).map(paymentOf) : null;
    const simple = payChoice === "gift" ? giftRest : payChoice;
    const methodOf = (index: number): Pick<CheckoutInput, "method" | "parts" | "deviceId" | "split"> => {
      if (allocated) return allocated[index];
      if (lined) return paymentOfLines(withTip, surcharge);
      return { method: simple as PaymentMethod, ...(simple === "card" && deviceId ? { deviceId } : {}) };
    };
    // La transferencia (sola o en una parte) viaja con por dónde llegó y su referencia.
    const transfer = { via: transferVia, ...(transferReference.trim() ? { reference: transferReference.trim() } : {}) };
    const withTransfer = (input: Pick<CheckoutInput, "method" | "parts">) => (input.method === "transfer" || (input.parts ?? []).some((part) => part.method === "transfer") ? { transfer } : {});
    // Lo que pasa por el datáfono, para decirlo mientras contesta.
    const cardLines = lined ? withTip.filter((line) => line.method === "card" && line.amount > 0.004) : simple === "card" && total > 0.004 ? [{ amount: total, deviceId }] : [];
    const names = [...new Set(cardLines.map((line) => registered.find((device) => device.id === line.deviceId)?.name).filter((name) => name !== undefined))];
    setCardProblem(null);
    if (names.length > 0) setCharging({ amount: cents(cardLines.reduce((sum, line) => sum + line.amount, 0) + (lined ? surcharge : 0)), devices: names.join(", ") });
    try {
      const own: CheckoutInput = {
        serviceIds,
        products,
        tip,
        surcharge,
        ...methodOf(0),
        ...withTransfer(methodOf(0)),
        // Con un precio ya acordado en la cita se mandan siempre: volver al de lista también es un cambio.
        ...(pricesChanged || hadPrices ? { servicePrices, productPrices } : {}),
        ...(coupon ? { coupon: coupon.code } : discount > 0 && discountValue ? { discount: { type: discountType, value: discountValue, reason: discountReason.trim() || undefined } } : {}),
        ...(gift && giftApplied > 0 ? { giftCode: gift.code, giftAmount: giftApplied } : {}),
        ...(walletInput ? { wallet: walletInput } : {}),
        ...(giftSale && giftSaleAmount > 0 ? { giftSale: { amount: giftSaleAmount, recipientName: giftSale.recipientName.trim(), recipientContact: giftSale.recipientContact.trim() } } : {}),
      };
      // Una visita de varias citas se cobra en una sola operación: o todas o ninguna (no queda a medias).
      const [paid, ...others] =
        together.length === 0
          ? [await checkout.mutateAsync({ id: appointment.id, input: own })]
          : (await checkoutVisit.mutateAsync([{ id: appointment.id, input: own }, ...together.map((item, index) => ({ id: item.id, input: { serviceIds: item.serviceIds, products: item.products, tip: 0, surcharge: 0, ...methodOf(index + 1), ...withTransfer(methodOf(index + 1)) } }))])).items;
      // Las que se sumaron al cobro quedan enlazadas con esta, como una sola visita.
      if (linkExtras && extras.length > 0) {
        const linkId = appointment.linkId ?? newLinkId(appointment);
        await Promise.all([appointment, ...extras].filter((item) => item.linkId !== linkId).map((item) => update.mutateAsync({ id: item.id, patch: { linkId } })));
      }
      // Lo que cubrió lo suyo no se cobró con la forma elegida: va aparte en el aviso.
      const covered = [paid, ...others].reduce((sum, item) => sum + (item.payment?.wallet?.credit ?? 0) + (item.payment?.wallet?.package?.amount ?? 0) + (item.payment?.wallet?.courtesy?.amount ?? 0), 0);
      const charged = [paid, ...others].reduce((sum, item) => sum + (item.payment?.total ?? 0) - (item.payment?.prepaid ?? 0), 0) - covered;
      const methodLabel = payChoice === "parts" ? t("calendar.checkout.pay.partsDone") : payChoice === "gift" ? t("calendar.checkout.pay.gift") : t(PAYMENT_METHOD_KEYS[payChoice]);
      toast.success(others.length > 0 ? t("calendar.checkout.paidVisit", { count: others.length + 1 }) : t("calendar.checkout.paid"), {
        description: [t("calendar.checkout.paidHint", { total: ctx.formatMoney(charged || total), method: methodLabel }), ...(covered > 0 ? [t("calendar.checkout.wallet.paidHint", { amount: ctx.formatMoney(covered) })] : [])].join(" · "),
      });
      onClose();
      onPaid(paid);
    } catch (error) {
      const problem = cardProblemOf(error);
      if (!problem) return toastError(error);
      // No se cobró nada: se vuelve a la cuenta tal como estaba para reintentar o cambiar de forma.
      setCardProblem(problem);
      void deviceStatus.refetch();
    } finally {
      setCharging(null);
    }
  };

  const dirty =
    serviceIds.join() !== appointment.serviceIds.join() ||
    JSON.stringify(products) !== JSON.stringify(appointment.products) ||
    servicePrices.some((price, index) => price !== (appointment.servicePrices?.[index] ?? null)) ||
    JSON.stringify(productPrices) !== JSON.stringify(appointment.productPrices ?? {}) ||
    discountValue !== null || coupon !== null || giftSale !== null || extraIds.length > 0 || received !== null || lines.length > 0 || gift !== null || sentLink !== null;

  return {
    t,
    /** La cita como está ahora (cambia al separar la cuenta o el barbero). */
    appointment,
    /** Se está separando la cuenta o cambiando el barbero. */
    splitting,
    canSplit: serviceIds.length > 1,
    canChangeBarber: (ctx.access?.canForce ?? true) && ctx.catalog.barbers.length > 1,
    splitPreview,
    separateBill,
    changeServiceBarber,
    moveToBarber,
    /** Lo que vale esta cuenta, antes de descuentos e impuestos. */
    ownSubtotal: ownBill.subtotal,
    /** Lo que vale una de las citas que van juntas, antes de impuestos. */
    subtotalOf: (item: Appointment) => appointmentBill(ctx.catalog, item.serviceIds, item.products, item.online, item.barberId, item).subtotal,
    /** Hay algo escrito o elegido en la cuenta: cerrar lo perdería. */
    dirty,
    reservation: appointment.online?.reservation ?? "",
    client,
    barber,
    services,
    serviceIds,
    servicePrices,
    products,
    productPrices,
    companions,
    companionIds,
    candidates,
    extras,
    together,
    linkExtras,
    setLinkExtras,
    discountType,
    discountValue,
    discountReason,
    discount,
    coupon,
    couponOpen,
    /** Para probar un cupón: el cliente, la sede y los servicios de la cuenta. */
    couponScope: { clientId: appointment.clientId, branchId: appointment.branchId, serviceIds },
    /** Los cupones suyos (el descuento del seguimiento): se ofrecen sin escribir el código. */
    savedCoupons: mine?.coupons ?? [],
    giftSale,
    giftSaleAmount,
    tipOptions,
    tips,
    tipChoice,
    customTip,
    tip,
    tipOf,
    totalWithTip: (tipValue: number) => amountsWith(tipValue).total,
    payChoice,
    received,
    change,
    deviceId,
    devices,
    checkingDevices,
    recheckDevices: () => void deviceStatus.refetch(),
    charging,
    cardProblem,
    lines: shownLines,
    linesLeft,
    customParts,
    giftRest,
    grand,
    gift,
    giftApplied,
    // Lo suyo: qué hay para usar en esta cuenta, lo elegido y lo que cubre.
    walletOptions: { courtesy: courtesyFits && membership ? { reward: membership.reward, available: membership.available } : null, packages, credit },
    useCourtesy,
    setUseCourtesy,
    packageId: chosenPackage?.id ?? null,
    setPackageId,
    creditWanted,
    setCreditWanted,
    wallet,
    walletApplied,
    checkingGift,
    appointmentId: appointment.id,
    link,
    linkTotal,
    bill,
    surcharge,
    total,
    cardFeeName: cardFee.data?.name || null,
    ready,
    paying: checkout.isPending || checkoutVisit.isPending,
    transferApps,
    transferVia,
    setTransferVia,
    transferReference,
    setTransferReference,
    setServicePrice,
    removeService,
    addService,
    addProduct,
    setProductQty,
    setProductPrice,
    toggleCompanion,
    addExtra,
    removeExtra,
    setDiscountType,
    setDiscountValue,
    setDiscountReason,
    setCoupon,
    setCouponOpen,
    setGiftSale,
    setTipChoice,
    setCustomTip,
    choosePay,
    setReceived,
    setDeviceId: (id: string) => {
      setPickedDevice(id);
      setCardProblem(null);
    },
    setPartCount,
    updateLine,
    addLine,
    removeLine,
    setGiftRest,
    applyGift,
    removeGift: () => setGift(null),
    markLinkSent: setSentLink,
    pay,
  };
}

export type CheckoutController = ReturnType<typeof useCheckout>;
