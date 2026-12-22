/**
 * La configuración de app.json más una cosa: con VAHO_DEMOS_BASE la web de la app se exporta para
 * vivir dentro de la doc (`/movil`), donde la doc muestra cada pieza en un teléfono.
 */
module.exports = ({ config }) => {
  const base = process.env.VAHO_DEMOS_BASE;
  return base ? { ...config, experiments: { ...config.experiments, baseUrl: base } } : config;
};
