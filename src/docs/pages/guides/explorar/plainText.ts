/** Sin tildes ni mayúsculas: para comparar lo que se escribe con lo que hay. */
export const plainText = (text: string): string => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
