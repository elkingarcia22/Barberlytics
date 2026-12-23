import { authUserSchema, sessionSchema, type AuthUser, type OtpRequest, type OtpVerify, type Session } from "@/features/auth/types";
import { api } from "~/data/api";

import { deviceInfo } from "./device";

/** Lo de `/auth` que usa la app (docs/API_CONTRACT.md, «Auth»). */
export const authApi = {
  requestCode: (body: OtpRequest) => api.post<void>("/auth/otp/request", body),
  verifyCode: async (body: OtpVerify) => api.post<Session>("/auth/otp/verify", { ...body, device: await deviceInfo() }, { schema: sessionSchema }),
  me: () => api.get<AuthUser>("/auth/me", { schema: authUserSchema }),
  logout: () => api.post<void>("/auth/logout"),
};
