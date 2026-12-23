/* ==========================================================
   IHS · DATOS PRELIMINARES — ventana  (datos_preliminares.js)
   Requiere: bloques de tablas.js
   ========================================================== */

/* ==========================================================
   1. VENTANA (tablas de referencia)
   ========================================================== */
function pintarDatosPreliminares_IHS(){
  var bloques=[bloqueAparatos_IHS(),bloqueDiametros_IHS(),bloqueSimultaneidad_IHS(),bloqueHunter_IHS(),bloqueK_IHS(),bloqueLe_IHS(),bloqueMedidor_IHS(),bloqueDotacion_IHS()].concat(typeof bloqueResidual_IHS==="function"?[bloqueResidual_IHS()]:[]);
  gid("pane-datos_preliminares_IHS").innerHTML=
    '<div class="titulo"><h1>DATOS PRELIMINARES</h1><p>Tablas de referencia para el diseño de la red de agua potable de la edificación: aparatos sanitarios, diámetros comerciales, métodos de caudal máximo probable, pérdidas locales y dotaciones. Son valores de referencia, no editables.</p></div>'+
    bloques.join("");}

/* ==========================================================
   2. REGISTRO DEL MÓDULO
   ========================================================== */
MODULOS.push({
  id:"datos_preliminares_IHS",
  titulo:"Datos preliminares",
  descripcion:"Aparatos sanitarios, diámetros, simultaneidad, Hunter, coeficientes K y longitudes equivalentes.",
  grupo:"proyecto", orden:1, icono:"db_IHS",
  iconoSvg:"<ellipse cx=\"12\" cy=\"5.5\" rx=\"7\" ry=\"3\"/><path d=\"M5 5.5v6c0 1.66 3.13 3 7 3s7-1.34 7-3v-6M5 11.5v6c0 1.66 3.13 3 7 3s7-1.34 7-3v-6\"/>",
  valores:{}, imprimible:true,
  normalizar:function(PRO){}, completo:function(PRO){return true;},
  pintar:pintarDatosPreliminares_IHS
});
