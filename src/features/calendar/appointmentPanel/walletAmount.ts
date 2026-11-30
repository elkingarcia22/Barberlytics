import type { Payment } from "../types";

/** Lo que usó a su favor un pago, en dinero. */
export const walletAmountOf = (wallet: Payment["wallet"] | undefined): number => Math.round(((wallet?.credit ?? 0) + (wallet?.package?.amount ?? 0) + (wallet?.courtesy?.amount ?? 0)) * 100) / 100;
