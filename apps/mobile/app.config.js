// La configuración es `app.json`. Aquí solo va lo que depende de dónde se compila: las piezas para la doc de Vaho
// (`npm run docs:export`), que la web sirve desde esa carpeta; Sentry, que al compilar sube los mapas del código (sin
// `SENTRY_ORG` y `SENTRY_PROJECT` no se añade: la compilación fallaría al subirlos); y que no salga una versión incompleta.
const { withEntitlementsPlist } = require("expo/config-plugins");

/**
 * `expo-notifications` pide siempre el permiso de recibir avisos de un servidor. Hoy los avisos salen del propio
 * teléfono y no lo usan, y con una cuenta de Apple gratuita impide instalar la app. Cuando el servidor los mande,
 * esto se quita.
 */
const withoutRemotePush = (config) =>
  withEntitlementsPlist(config, (mod) => {
    const { "aps-environment": _unused, ...entitlements } = mod.modResults;
    return { ...mod, modResults: entitlements };
  });

/** Las versiones que usa la gente, y lo que no puede faltarles: el servidor para entrar y la web, donde está la política de privacidad. */
const FOR_PEOPLE = ["preview", "production"];
const REQUIRED = ["EXPO_PUBLIC_API_URL", "EXPO_PUBLIC_WEB_URL"];

function checkBuild(env) {
  if (env.EAS_BUILD !== "true" || !FOR_PEOPLE.includes(env.EAS_BUILD_PROFILE)) return;
  const missing = REQUIRED.filter((name) => !env[name]?.trim().startsWith("https://"));
  if (missing.length > 0) throw new Error(`Falta ${missing.join(" y ")}, con https, en el entorno «${env.EAS_BUILD_PROFILE}» de EAS. Los pasos están en docs/movil/PUBLICAR.md.`);
}

module.exports = ({ config }) => {
  checkBuild(process.env);
  const { VAHO_DOCS_BASE_URL: baseUrl, SENTRY_ORG: organization, SENTRY_PROJECT: project } = process.env;
  const sentry = organization && project ? [["@sentry/react-native/expo", { organization, project }]] : [];
  // Va el primero: los cambios nativos se aplican del último al primero, y este corrige lo que puso otro.
  const plugins = [withoutRemotePush, ...config.plugins, ...sentry];
  return { ...config, plugins, experiments: baseUrl ? { ...config.experiments, baseUrl } : config.experiments };
};
