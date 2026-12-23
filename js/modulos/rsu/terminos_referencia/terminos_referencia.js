/* ==========================================================
   RSU · TÉRMINOS DE REFERENCIA — ventana  (terminos_referencia.js)
   Requiere: rangos.js y tarjetas.js
   Los campos inician vacíos, como en STAR. Las advertencias salen en ventana al guardar un campo.
   ========================================================== */

/* ==========================================================
   1. TARJETAS REGISTRADAS
   ========================================================== */
TR_RSU.registrarTarjeta({id:"identificacion",orden:1,pintar:trCardIdentificacion_RSU,avisos:trAvisosIdent_RSU,titulo:"Identificación y horizonte"});
TR_RSU.registrarTarjeta({id:"poblacion",orden:2,pintar:trCardPoblacion_RSU,avisos:trAvisosPob_RSU,titulo:"Población de diseño"});
TR_RSU.registrarTarjeta({id:"muestreo",orden:3,pintar:trCardMuestreo_RSU,avisos:trAvisosMuestreo_RSU,titulo:"Parámetros del muestreo"});
TR_RSU.registrarTarjeta({id:"muestra",orden:4,pintar:trCardMuestra_RSU,avisos:trAvisosMuestra_RSU,titulo:"Datos de la muestra y PPC"});

/* ==========================================================
   2. VENTANA
   ========================================================== */
function pintarTerminosReferencia_RSU(){
  var h='<div class="titulo"><h1>TÉRMINOS DE REFERENCIA</h1><p>Parámetros generales del proyecto. Se guardan automáticamente y alimentan la caracterización y la proyección de los residuos sólidos.</p></div>'+CONV+
    '<div class="tr-acciones"><button type="button" class="btn-limpiar-tr" onclick="limpiarProyectoTR_RSU()">Limpiar proyecto</button></div>';
  TR_RSU.tarjetas.slice().sort(function(a,b){return a.orden-b.orden;}).forEach(function(t){h+='<div data-tr="'+t.id+'" style="display:contents">'+t.pintar()+'</div>';});
  gid("pane-terminos_referencia_RSU").innerHTML=h;}

/* ==========================================================
   3. LIMPIAR PROYECTO Y COMPLETITUD
   ========================================================== */
function limpiarProyectoTR_RSU(){
  confirmarModal('Limpiar proyecto','Se borrarán todos los datos de la caracterización y proyección de residuos (términos de referencia, ficha, proyección y tabla de residuos). Esta acción no se puede deshacer.\n\nSi quieres conservarlos, primero usa "Guardar mi proyecto" en el inicio.',function(){
    borrarProyectoLocal();},'Limpiar todo',true);}

function trCompleto_RSU(PRO){
  var req=["anioIni","duracion","rsuPobProy","rsuConfianza","rsuError","rsuP","rsuPersonas","rsuHabViv","rsuPesoMuestra","rsuVolMuestra","rsuHabMuestra","rsuDias"];
  return !!(PRO.diseñador&&PRO.nombrePob)&&req.every(function(k){return esPos(PRO[k]);});}

/* ==========================================================
   4. ADVERTENCIAS POR TARJETA
   ========================================================== */
function avisosTR_RSU(id){
  var ts=TR_RSU.tarjetas.filter(function(t){return !id||t.id===id;}),e=[];
  ts.forEach(function(t){try{e=e.concat(t.avisos()||[]);}catch(_){}});return e;}

var _trTarjeta_RSU=null;
['input','change'].forEach(function(ev){document.addEventListener(ev,function(e){
  var t=e.target&&e.target.closest?e.target.closest('#pane-terminos_referencia_RSU [data-tr]'):null;
  if(t)_trTarjeta_RSU=t.getAttribute('data-tr');},true);});

function recalcularTR_RSU(){
  var id=_trTarjeta_RSU,e=id?avisosTR_RSU(id):[];
  pintarTerminosReferencia_RSU();
  var t=TR_RSU.tarjetas.filter(function(x){return x.id===id;})[0];
  if(e.length&&t)abrirAdvertencia("Advertencia — "+t.titulo,e);}

/* ==========================================================
   5. VALORES INICIALES
   ========================================================== */
var VALORES_TR_RSU={
  diseñador:"",nombrePob:"",anioIni:"",duracion:"",rsuPobProy:"",
  rsuAnioEstudio:"",rsuConfianza:"",rsuError:"",rsuP:"",rsuPersonas:"",rsuHabViv:"",
  rsuPesoMuestra:"",rsuVolMuestra:"",rsuHabMuestra:"",rsuDias:"",rsuAnioMemo:""};

/* ==========================================================
   6. REGISTRO DEL MÓDULO
   ========================================================== */
MODULOS.push({
  id:"terminos_referencia_RSU",
  titulo:"Términos de referencia",
  descripcion:"Horizonte, población de diseño, parámetros del muestreo y datos de la muestra.",
  grupo:"proyecto",
  orden:2,
  icono:"tr_RSU",
  iconoSvg:"<rect x=\"6\" y=\"4\" width=\"12\" height=\"17\" rx=\"2\"/><path d=\"M9 4h6v3H9z\"/><path d=\"m9.5 14 2 2 3.5-4\"/>",
  valores:VALORES_TR_RSU,
  indicador:true,
  imprimible:true,
  normalizar:function(PRO){if(PRO.rsuConfianza!==""&&!DP_RSU.zAlfa(PRO.rsuConfianza))PRO.rsuConfianza="";},
  completo:trCompleto_RSU,
  pintar:pintarTerminosReferencia_RSU,
  recalcular:recalcularTR_RSU,
  errores:function(){return avisosTR_RSU();}
});
