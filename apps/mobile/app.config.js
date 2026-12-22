// La configuración es `app.json`. Solo cambia algo al compilar las piezas para la doc de Vaho
// (`npm run docs:export`): la web las sirve desde esa carpeta.
module.exports = ({ config }) =>
  process.env.VAHO_DOCS_BASE_URL ? { ...config, experiments: { ...config.experiments, baseUrl: process.env.VAHO_DOCS_BASE_URL } } : config;
