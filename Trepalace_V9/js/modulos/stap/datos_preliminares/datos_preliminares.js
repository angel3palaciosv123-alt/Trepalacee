/* ==========================================================
   DATOS PRELIMINARES — ventana  (datos_preliminares.js)
   Requiere: bloques de tablas.js
   ========================================================== */

/* ==========================================================
   1. VENTANA (tablas de referencia)
   ========================================================== */

function pintarDatosPreliminares_STAP(){
  var bloques=[
    bloqueComplejidad_STAP(),bloqueDotacion_STAP(),bloqueAfectacion_STAP(),bloqueConsumo_STAP(),
    bloqueGrava_STAP(),bloqueForma_STAP(),
    bloqueInclinacion_STAP(),bloqueManning_STAP(),bloqueHazen_STAP(),bloquePVC_STAP(),
    bloqueClasesPVC_STAP(),bloqueAccesorios_STAP(),bloqueElasticidad_STAP(),bloqueViscosidad_STAP(),
    bloqueAT_STAP(),bloqueCanal_STAP(),bloqueTuberia_STAP(),bloqueDesarenador_STAP(),
    bloqueDeflectores_STAP(),bloquePlataformas_STAP(),bloqueLodos_STAP(),bloqueParshall_STAP(),bloqueFloculadores_STAP(),bloqueSedimentador_STAP()];

  gid("pane-datos_preliminares_STAP").innerHTML=
    `<div class="titulo"><h1>DATOS PRELIMINARES</h1><p>Tablas base del RAS utilizadas para el diseño. Son valores de referencia normativa, no editables.</p></div>
`+
    bloques.join("");}

/* ==========================================================
   2. REGISTRO DEL MÓDULO
   ========================================================== */

MODULOS.push({
  id:"datos_preliminares_STAP",
  titulo:"Datos preliminares",
  descripcion:"Tablas base del RAS: dotaciones, coeficientes de consumo, rejilla, aducción, desarenador, Parshall, floculadores y sedimentadores.",
  grupo:"proyecto",
  orden:1,
  icono:"datos",
  iconoSvg:"<ellipse cx=\"12\" cy=\"5\" rx=\"8\" ry=\"3\"/><path d=\"M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5\"/><path d=\"M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6\"/>",
  valores:{},
  imprimible:true,
  normalizar:function(PRO){},
  completo:function(PRO){return true;},
  pintar:pintarDatosPreliminares_STAP
});
