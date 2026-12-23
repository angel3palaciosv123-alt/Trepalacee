/* ==========================================================
   RSU · DATOS PRELIMINARES — ventana  (datos_preliminares.js)
   Requiere: bloques de tablas.js
   ========================================================== */

/* ==========================================================
   1. VENTANA (tablas de referencia)
   ========================================================== */
function pintarDatosPreliminares_RSU(){
  var bloques=[bloqueComplejidad_RSU(),bloqueMetodos_RSU(),bloquePPC_RSU(),bloqueF15_RSU(),bloqueConfianza_RSU(),bloqueCaracSin_RSU(),bloqueCaracCon_RSU()];
  gid("pane-datos_preliminares_RSU").innerHTML=
    '<div class="titulo"><h1>DATOS PRELIMINARES</h1><p>Tablas base del RAS utilizadas para la caracterización y la proyección de los residuos sólidos. Son valores de referencia normativa, no editables.</p></div>'+
    bloques.join("");}

/* ==========================================================
   2. REGISTRO DEL MÓDULO
   ========================================================== */
MODULOS.push({
  id:"datos_preliminares_RSU",
  titulo:"Datos preliminares",
  descripcion:"Tablas del RAS: nivel de complejidad, PPC, métodos de proyección, caracterización, peso unitario y humedad.",
  grupo:"proyecto",
  orden:1,
  icono:"db_RSU",
  iconoSvg:"<ellipse cx=\"12\" cy=\"5.5\" rx=\"7\" ry=\"3\"/><path d=\"M5 5.5v6c0 1.66 3.13 3 7 3s7-1.34 7-3v-6M5 11.5v6c0 1.66 3.13 3 7 3s7-1.34 7-3v-6\"/>",
  valores:{},
  imprimible:true,
  normalizar:function(PRO){},
  completo:function(PRO){return true;},
  pintar:pintarDatosPreliminares_RSU
});
