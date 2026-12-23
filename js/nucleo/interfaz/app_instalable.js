/* Trepalace · app instalable (PWA).
   Registra el service worker y, si el navegador permite instalar la app, muestra el botón
   "Instalar app" en la pantalla principal. En iPhone/iPad (Safari) no existe el aviso
   automático: se instala desde Compartir > Agregar a inicio. */
(function () {
  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () { /* sin soporte: la app funciona igual */ });
    });
  }

  var evento = null;
  var boton = null;

  function mostrarBoton(visible) {
    if (!boton) boton = document.getElementById("pwa-instalar");
    if (boton) boton.hidden = !visible;
  }

  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    evento = e;
    mostrarBoton(true);
  });

  window.addEventListener("appinstalled", function () {
    evento = null;
    mostrarBoton(false);
  });

  window.pwaInstalar = function () {
    if (!evento) return;
    evento.prompt();
    evento.userChoice.finally(function () { evento = null; mostrarBoton(false); });
  };

  var enModoApp = window.matchMedia && window.matchMedia("(display-mode: standalone)").matches;
  if (enModoApp || navigator.standalone) mostrarBoton(false);
})();
