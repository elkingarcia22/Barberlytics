// Aplica el tema antes del primer pintado para evitar el flash (claro→oscuro, o el azul marino de
// los colores por defecto de tokens.css mientras arranca la app).
// Va en un archivo y no en línea en index.html: la CSP (`script-src 'self'`) bloquea los scripts en línea.
(function () {
  var root = document.documentElement;
  try {
    // Lo último que aplicó el ThemeProvider: el modo, el preset y todas sus variables.
    var applied = JSON.parse(localStorage.getItem("thema-theme-applied") || "null");
    if (applied && applied.tokens) {
      root.classList.toggle("dark", applied.mode === "dark");
      root.style.colorScheme = applied.mode;
      if (applied.theme) root.dataset.theme = applied.theme;
      if (applied.tier) root.dataset.tier = applied.tier;
      for (var name in applied.tokens) root.style.setProperty(name, applied.tokens[name]);
      // Las letras del tema, sin esperar a la aplicación. Mismo id que `ensureFontLoaded`: no se piden dos veces.
      (applied.fonts || []).forEach(function (font) {
        var link = document.createElement("link");
        link.id = font.id;
        link.rel = "stylesheet";
        link.href = font.href;
        document.head.appendChild(link);
      });
      // El fondo, ya, aunque la hoja de estilos todavía no haya llegado.
      if (applied.tokens["--color-bg-app"]) root.style.backgroundColor = applied.tokens["--color-bg-app"];
      return;
    }
    var raw = localStorage.getItem("thema-theme");
    var mode = raw ? JSON.parse(raw).mode : "dark";
    var dark = mode === "dark" || (mode === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    if (dark) root.classList.add("dark");
  } catch (e) {}
})();
