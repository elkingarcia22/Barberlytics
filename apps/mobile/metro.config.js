// Metro de la app. Dos cosas propias de Vaho:
// 1. Lee código de la web (`../../src`, lo que lista src/mobile-shared.json) sin copiarlo.
// 2. Todo paquete se resuelve desde node_modules de la app, nunca desde el de la web: así no hay
//    dos React ni dos versiones de la misma librería en el mismo empaquetado.
const path = require("node:path");
const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const projectRoot = __dirname;
const repoSrc = path.resolve(projectRoot, "../../src");

// Con Sentry configurado, el código sale marcado para que sus errores digan archivo y línea.
const config = process.env.SENTRY_ORG && process.env.SENTRY_PROJECT ? require("@sentry/react-native/metro").getSentryExpoConfig(projectRoot) : getDefaultConfig(projectRoot);
config.watchFolders = [...(config.watchFolders ?? []), repoSrc];

// Un paquete pedido desde un archivo de la web se busca como si lo pidiera la app.
const isBare = (name) => !name.startsWith(".") && !name.startsWith("/") && !name.startsWith("@/") && !name.startsWith("~/");
const appEntry = path.join(projectRoot, "package.json");
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (context.originModulePath.startsWith(repoSrc + path.sep) && isBare(moduleName)) {
    return context.resolveRequest({ ...context, originModulePath: appEntry }, moduleName, platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = withNativeWind(config, { input: "./src/global.css" });
