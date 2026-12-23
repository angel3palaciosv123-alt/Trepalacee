/* Trepalace · movimiento al desplazar y bloqueo del zoom con dos dedos (como en Recolecta).
   1. Las tarjetas del Inicio (pantalla de proyectos y Inicio de cada tipo) aparecen al bajar:
      se deslizan hacia arriba y se muestran cuando entran en pantalla.
   2. En el celular se bloquea el pellizco para hacer zoom a la página; la app queda a escala fija.
      En PC el zoom del navegador (Ctrl + / Ctrl -) sigue funcionando, porque no lo controla esta app. */
(function () {
  var SEL = "#hub .hub-hero,#hub .hub-resumen>*,#hub .dash-h,#hub .tipo-grid>*," +
            "#pane-inicio .dash-hero,#pane-inicio .kps>*,#pane-inicio .dash-h,#pane-inicio .mod-grid>*,#pane-inicio .card";
  var reducido = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);

  var io = ("IntersectionObserver" in window)
    ? new IntersectionObserver(function (entradas) {
        entradas.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add("rv-in"); io.unobserve(e.target); }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" })
    : null;

  function marcar(raiz) {
    if (!raiz || raiz.nodeType !== 1) return;
    var nodos = raiz.matches && raiz.matches(SEL) ? [raiz] : [];
    nodos = nodos.concat([].slice.call(raiz.querySelectorAll ? raiz.querySelectorAll(SEL) : []));
    nodos.forEach(function (n, i) {
      if (n.classList.contains("rv-mostrar")) return;
      n.classList.add("rv-mostrar");
      if (reducido || !io) { n.classList.add("rv-in"); return; }
      n.style.transitionDelay = (i % 4) * 0.07 + "s";
      io.observe(n);
    });
  }

  function iniciar() {
    marcar(document.getElementById("hub"));
    marcar(document.getElementById("pane-inicio"));
    var obs = new MutationObserver(function (lista) {
      lista.forEach(function (m) { m.addedNodes.forEach(marcar); });
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();

  /* Zoom con dos dedos: iOS ignora user-scalable, así que se cancelan los gestos de pellizco */
  ["gesturestart", "gesturechange", "gestureend"].forEach(function (t) {
    document.addEventListener(t, function (e) { e.preventDefault(); }, { passive: false });
  });
  document.addEventListener("touchmove", function (e) {
    if (e.touches && e.touches.length > 1) e.preventDefault();
  }, { passive: false });
})();
