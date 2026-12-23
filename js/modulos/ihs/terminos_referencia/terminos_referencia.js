/* ==========================================================
   IHS · TÉRMINOS DE REFERENCIA — ventana  (terminos_referencia.js)
   Requiere: rangos.js y tarjetas.js
   Los campos inician vacíos, como en STAR. Las advertencias salen en ventana al guardar un campo.
   ========================================================== */

/* ==========================================================
   1. TARJETAS REGISTRADAS
   ========================================================== */
TR_IHS.registrarTarjeta({id:"identificacion",orden:1,pintar:trCardIdentificacion_IHS,avisos:trAvisosIdent_IHS,titulo:"Identificación"});
TR_IHS.registrarTarjeta({id:"metodos",orden:2,pintar:trCardMetodos_IHS,avisos:trAvisosMetodos_IHS,titulo:"Métodos de cálculo"});
TR_IHS.registrarTarjeta({id:"hidraulica",orden:3,pintar:trCardHidraulica_IHS,avisos:trAvisosHidraulica_IHS,titulo:"Parámetros hidráulicos"});
TR_IHS.registrarTarjeta({id:"referencia",orden:4,pintar:trCardReferencia_IHS,avisos:trAvisosReferencia_IHS,titulo:"Fuente de abastecimiento y nivel de referencia"});
TR_IHS.registrarTarjeta({id:"consumo",orden:5,pintar:trCardConsumo_IHS,avisos:trAvisosConsumo_IHS,titulo:"Consumo y almacenamiento"});

/* ==========================================================
   2. VENTANA
   ========================================================== */
function pintarTerminosReferencia_IHS(){
  var h='<div class="titulo"><h1>TÉRMINOS DE REFERENCIA</h1><p>Parámetros generales del proyecto. Se guardan automáticamente y alimentan el diseño de la red de agua potable de la edificación.</p></div>'+CONV+
    '<div class="tr-acciones"><button type="button" class="btn-limpiar-tr" onclick="limpiarProyectoTR_IHS()">Limpiar proyecto</button></div>';
  TR_IHS.tarjetas.slice().sort(function(a,b){return a.orden-b.orden;}).forEach(function(t){h+='<div data-tr="'+t.id+'" style="display:contents">'+t.pintar()+'</div>';});
  gid("pane-terminos_referencia_IHS").innerHTML=h;}

/* ==========================================================
   3. LIMPIAR PROYECTO Y COMPLETITUD
   ========================================================== */
function limpiarProyectoTR_IHS(){
  confirmarModal('Limpiar proyecto','Se borrarán todos los datos de la red hidrosanitaria (términos de referencia, métodos y tabla de tramos). Esta acción no se puede deshacer.\n\nSi quieres conservarlos, primero usa "Guardar mi proyecto" en el inicio.',function(){
    borrarProyectoLocal();},'Limpiar todo',true);}

function trCompleto_IHS(PRO){
  var req=["ihsVdis","ihsHab","ihsPobMun","ihsCoefDot"];
  return !!(PRO.diseñador&&PRO.nombrePob&&String(PRO.ihsNR||"").trim()&&PRO.ihsTemp!==""&&ihsFaltaMetodos().length===0&&ihsFaltaLoc().length===0&&PRO.ihsPresion&&ihsFuente()&&(!ihsEsMedidor()||PRO.ihsMedidor)&&(!ihsEsTanque()||esPos(PRO.ihsHtanque))&&(!ihsEsBombeo()||esPos(PRO.ihsEfic)))&&req.every(function(k){return esPos(PRO[k]);});}

/* ==========================================================
   4. ADVERTENCIAS POR TARJETA
   ========================================================== */
function avisosTR_IHS(id){
  var ts=TR_IHS.tarjetas.filter(function(t){return !id||t.id===id;}),e=[];
  ts.forEach(function(t){try{e=e.concat(t.avisos()||[]);}catch(_){}});return e;}

var _trTarjeta_IHS=null;
['input','change'].forEach(function(ev){document.addEventListener(ev,function(e){
  var t=e.target&&e.target.closest?e.target.closest('#pane-terminos_referencia_IHS [data-tr]'):null;
  if(t)_trTarjeta_IHS=t.getAttribute('data-tr');},true);});

function recalcularTR_IHS(){
  var id=_trTarjeta_IHS,e=id?avisosTR_IHS(id):[];
  pintarTerminosReferencia_IHS();
  var t=TR_IHS.tarjetas.filter(function(x){return x.id===id;})[0];
  if(e.length&&t)abrirAdvertencia("Advertencia — "+t.titulo,e);}

/* ==========================================================
   5. VALORES INICIALES
   ========================================================== */
var VALORES_TR_IHS={
  diseñador:"",nombrePob:"",ihsTipoEdif:"",
  ihsMetodoQ:"",ihsClase:"",ihsSistema:"",ihsMetodoLoc:"",
  ihsVdis:"",ihsTemp:"",ihsPresion:"",ihsMedidor:"",
  ihsFuente:"",ihsNR:"",ihsZs:"",ihsPdisp:"",ihsHtanque:"",ihsHsuc:"",ihsEfic:"",ihsCritico:"",
  ihsPobMun:"",ihsCoefDot:"",ihsHab:"",ihsDiasAlm:"",ihsPctSub:"",ihsPctElev:""};

/* ==========================================================
   6. REGISTRO DEL MÓDULO
   ========================================================== */
MODULOS.push({
  id:"terminos_referencia_IHS",
  titulo:"Términos de referencia",
  descripcion:"Métodos de cálculo, parámetros hidráulicos, fuente de abastecimiento, consumo y almacenamiento.",
  grupo:"proyecto",
  orden:2,
  icono:"tr_IHS",
  iconoSvg:"<rect x=\"6\" y=\"4\" width=\"12\" height=\"17\" rx=\"2\"/><path d=\"M9 4h6v3H9z\"/><path d=\"m9.5 14 2 2 3.5-4\"/>",
  valores:VALORES_TR_IHS,
  indicador:true,
  imprimible:true,
  normalizar:function(PRO){
    [["ihsMetodoQ",METODOS_Q_IHS],["ihsSistema",SISTEMAS_IHS],["ihsMetodoLoc",METODOS_LOC_IHS],["ihsPresion",PRESIONES_IHS],["ihsMedidor",DP_IHS.T.MEDIDORES],["ihsFuente",FUENTES_IHS],["ihsClase",DP_IHS.T.CLASES]].forEach(function(p){if(PRO[p[0]]!==""&&p[1].indexOf(PRO[p[0]])<0)PRO[p[0]]="";});},
  completo:trCompleto_IHS,
  pintar:pintarTerminosReferencia_IHS,
  recalcular:recalcularTR_IHS,
  errores:function(){return avisosTR_IHS();}
});
