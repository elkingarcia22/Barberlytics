(function () {
  var query = new URLSearchParams(location.search);
  var piece = query.get("pieza");
  var scene = query.get("escena");
  if (!piece || !/^[a-z0-9-]+$/.test(piece)) return;
  window.__VAHO_EMBED__ = window.parent !== window;
  history.replaceState(null, "", "/vaho-app/piezas/" + piece + (scene ? "?escena=" + encodeURIComponent(scene) : ""));
})();
