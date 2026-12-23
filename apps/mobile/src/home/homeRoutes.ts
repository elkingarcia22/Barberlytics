import { router } from "expo-router";

export const openAgenda = (): void => router.navigate("/agenda");
export const openRegister = (): void => router.navigate("/caja");
export const setGoal = (): void => router.push("/meta");
