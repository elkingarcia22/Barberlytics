import type { CustomerDetail } from "@/features/customers/types";
import type { BookDetail } from "../types";

/** Lo que recibe cada pestaña de la ficha. */
export interface ProfileV2TabProps {
  detail: BookDetail;
  customer: CustomerDetail | undefined;
  nameOf: (id: string | null) => string | null;
  showMoney: boolean;
  showContact: boolean;
  formatMoney: (value: number) => string;
  now: Date;
}
