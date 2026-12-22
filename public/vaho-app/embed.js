(function () {
  var piece = new URLSearchParams(location.search).get("pieza");
  if (!piece || !/^[a-z0-9-]+$/.test(piece)) return;
  window.__VAHO_EMBED__ = window.parent !== window;
  history.replaceState(null, "", "/vaho-app/piezas/" + piece);
})();
