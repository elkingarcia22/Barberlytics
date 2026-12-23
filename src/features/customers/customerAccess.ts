import * as React from "react";
import { useAccess } from "@/features/access";
import { customerPermissions, type CustomerPermissions } from "./customerPermissions";

export * from "./customerPermissions";

export function useCustomerPermissions(): CustomerPermissions {
  const access = useAccess();
  return React.useMemo(() => customerPermissions(access), [access]);
}
