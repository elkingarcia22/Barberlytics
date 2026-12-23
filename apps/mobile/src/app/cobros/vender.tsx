import { RegisterGate } from "~/register/RegisterGate";
import { SaleSheet } from "~/register/SaleSheet";

export default function Screen() {
  return (
    <RegisterGate>
      <SaleSheet />
    </RegisterGate>
  );
}
