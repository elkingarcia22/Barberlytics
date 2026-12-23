(function () {
  var query = new URLSearchParams(location.search);
  var piece = query.get("pieza");
  var scene = query.get("escena");
  if (!piece || !/^[a-z0-9-]+$/.test(piece)) return;
  window.__VAHO_EMBED__ = window.parent !== window;
  history.replaceState(null, "", "/vaho-app/piezas/" + piece + (scene ? "?escena=" + encodeURIComponent(scene) : ""));
  // Con algo abierto, salir de la doc no debe preguntar si quieres irte.
  var listen = window.addEventListener;
  window.addEventListener = function (type) { if (type !== "beforeunload") listen.apply(this, arguments); };
  // La anatomía no se toca y algunas abren solas su hoja: que no sumen un paso al «Atrás» de la doc.
  if (scene && scene.indexOf("anatomia.") === 0) history.pushState = history.replaceState;
})();
