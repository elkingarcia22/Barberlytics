import { db } from "../db";
import type { MockClient, MockPayment } from "./seed";
import { relationshipOf } from "../customers/relationship";
import { loyaltyOf, redeemLoyalty } from "../booking/logic";
import { spendPackages } from "../booking/packages";

/**
 * Pagar en la caja con lo que el cliente tiene a su favor (Clientes › Fidelidad): su saldo, una sesión de un paquete del
 * servicio que se cobra o la cortesía de su membresía si el servicio de premio va en la cuenta. Se valida contra lo que
 * tiene de verdad y se gasta solo cuando el cobro ya cuadra (`spendWallet`).
 */

export interface UsedWallet {
  credit: number;
  package: { id: string; name: string; amount: number } | null;
  courtesy: { name: string; amount: number } | null;
}

const round2 = (value: number): number => Math.round(value * 100) / 100;
const asRecord = (value: unknown): Record<string, unknown> => (value && typeof value === "object" ? (value as Record<string, unknown>) : {});

export const walletTotal = (wallet: UsedWallet): number => round2(wallet.credit + (wallet.package?.amount ?? 0) + (wallet.courtesy?.amount ?? 0));

/** Lo pedido en `input.wallet`, contra lo que tiene y lo que lleva la cuenta. Un texto es el error a mostrar. */
export function parseWallet(input: unknown, client: MockClient | undefined, serviceIds: readonly string[], cap: number): UsedWallet | string {
  const raw = asRecord(input);
  const empty: UsedWallet = { credit: 0, package: null, courtesy: null };
  if (Object.keys(raw).length === 0) return empty;
  if (!client) return "Sin cliente no hay saldo ni paquetes que usar.";
  const mine = relationshipOf(client);

  const credit = round2(Math.max(0, Number(raw.credit) || 0));
  if (credit > mine.credit + 0.004) return "No le alcanza el saldo a favor.";

  let pkg: UsedWallet["package"] = null;
  if (typeof raw.packageId === "string" && raw.packageId) {
    const found = mine.packages.find((item) => item.id === raw.packageId);
    if (!found || found.remaining <= 0) return "Ese paquete ya no tiene sesiones.";
    if (!found.serviceId || !serviceIds.includes(found.serviceId)) return "El paquete es de un servicio que no va en esta cuenta.";
    pkg = { id: found.id, name: found.name, amount: round2(Math.max(0, Number(raw.packageAmount) || 0)) };
  }

  let courtesy: UsedWallet["courtesy"] = null;
  const courtesyAmount = round2(Math.max(0, Number(raw.courtesyAmount) || 0));
  if (courtesyAmount > 0) {
    const membership = mine.membership;
    if (!membership || membership.available <= 0) return "No tiene cortesías por usar.";
    if (!membership.rewardServiceId || !serviceIds.includes(membership.rewardServiceId)) return `La cortesía es para ${membership.reward}: añádelo a la cuenta.`;
    courtesy = { name: membership.reward, amount: Math.min(courtesyAmount, membership.rewardValue) };
  }

  const used: UsedWallet = { credit, package: pkg, courtesy };
  if (walletTotal(used) > cap + 0.01) return "Lo que usa a su favor supera lo que se cobra.";
  return used;
}

/** Ya cuadra el cobro: se descuenta el saldo, se gasta una sesión del paquete y se usa la cortesía. */
export function spendWallet(client: MockClient, wallet: UsedWallet): void {
  if (wallet.credit > 0) {
    const current = relationshipOf(client).credit;
    db.booking.credits = { ...db.booking.credits, [client.id]: round2(Math.max(0, current - wallet.credit)) };
  }
  if (wallet.package) {
    const owned = db.booking.ownedPackages?.[client.id];
    // El paquete de muestra (no está entre los comprados) pasa a ser suyo al usarlo: así la sesión queda gastada.
    if (!owned?.some((item) => item.id === wallet.package!.id)) {
      const shown = relationshipOf(client).packages.find((item) => item.id === wallet.package!.id);
      if (shown?.serviceId) {
        db.booking.ownedPackages = { ...(db.booking.ownedPackages ?? {}), [client.id]: [...(owned ?? []), { id: shown.id, packageId: shown.id, name: shown.name, serviceId: shown.serviceId, remaining: shown.remaining, total: shown.total, expiresAt: shown.expiresAt }] };
      }
    }
    spendPackages(client.id, { [wallet.package.id]: 1 });
  }
  if (wallet.courtesy) redeemLoyalty(client);
}

/** Cómo queda en el pago: solo lo que se usó. */
export function walletOfPayment(wallet: UsedWallet): { credit?: number; package?: NonNullable<UsedWallet["package"]>; courtesy?: NonNullable<UsedWallet["courtesy"]> } | null {
  if (walletTotal(wallet) <= 0) return null;
  return {
    ...(wallet.credit > 0 ? { credit: wallet.credit } : {}),
    ...(wallet.package ? { package: wallet.package } : {}),
    ...(wallet.courtesy ? { courtesy: wallet.courtesy } : {}),
  };
}

/** Lo que usó a su favor un pago ya hecho (`payment.wallet`), en dinero. */
export const walletOfPaymentTotal = (wallet: MockPayment["wallet"]): number => round2((wallet?.credit ?? 0) + (wallet?.package?.amount ?? 0) + (wallet?.courtesy?.amount ?? 0));

/**
 * Deshace `spendWallet` al devolver o borrar la venta: el saldo vuelve a su saldo, la sesión a su paquete (sin pasar del
 * total) y la cortesía queda otra vez por usar.
 */
export function restoreWallet(client: MockClient, wallet: NonNullable<MockPayment["wallet"]>): void {
  if (wallet.credit && wallet.credit > 0) {
    const current = relationshipOf(client).credit;
    db.booking.credits = { ...db.booking.credits, [client.id]: round2(current + wallet.credit) };
  }
  if (wallet.package) {
    const id = wallet.package.id;
    db.booking.ownedPackages = {
      ...(db.booking.ownedPackages ?? {}),
      [client.id]: (db.booking.ownedPackages?.[client.id] ?? []).map((item) => (item.id === id ? { ...item, remaining: Math.min(item.total, item.remaining + 1) } : item)),
    };
  }
  if (wallet.courtesy && loyaltyOf(client)) {
    const earned = Math.floor(client.visits / (loyaltyOf(client)?.every ?? 1));
    const used = db.booking.loyaltyUsed?.[client.id] ?? Math.max(0, earned - 1);
    db.booking.loyaltyUsed = { ...(db.booking.loyaltyUsed ?? {}), [client.id]: Math.max(0, used - 1) };
  }
}
