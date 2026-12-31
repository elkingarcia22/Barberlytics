/**
 * En la app de Vaho las clases salen tal cual. El build integrado (`npm run build:embedded`) cambia este
 * módulo por `src/embedded/classScope.ts`, que les pone nombre propio para convivir con Bootstrap y MUI.
 */
export const scopeClasses = (classes: string): string => classes;
export const unscopeClasses = (classes: string): string => classes;
