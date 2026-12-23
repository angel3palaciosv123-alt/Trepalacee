/* ==========================================================
   VENTANA 1 — TÉRMINOS DE REFERENCIA · ventana  (terminos_referencia.js)
   Requiere: rangos.js y tarjetas.js
   ========================================================== */

/* ==========================================================
   1. TARJETAS REGISTRADAS (una por unidad)
   ========================================================== */

TR_STAP.registrarTarjeta({id:"identificacion",orden:1,pintar:trCardIdentificacion_STAP});
TR_STAP.registrarTarjeta({id:"poblacion",orden:2,pintar:trCardPoblacion_STAP});
TR_STAP.registrarTarjeta({id:"caudal",orden:3,pintar:trCardCaudal_STAP});
TR_STAP.registrarTarjeta({id:"rejilla",orden:4,pintar:trCardRejilla_STAP});
TR_STAP.registrarTarjeta({id:"aduccion",orden:5,pintar:trCardAduccion_STAP});
TR_STAP.registrarTarjeta({id:"desarenador",orden:6,pintar:trCardDesarenador_STAP});
TR_STAP.registrarTarjeta({id:"parshall",orden:7,pintar:trCardParshall_STAP});
/* Floculador (orden 8) y sedimentador (orden 9): se registran en floculador/tr_floculador.js y sedimentador/tr_sedimentador.js */

/* ==========================================================
   2. VENTANA
   ========================================================== */

function pintarTerminosReferencia_STAP(){
  var h='<div class="titulo"><h1>TÉRMINOS DE REFERENCIA</h1><p>Parámetros generales del proyecto. Se guardan automáticamente y alimentan las ventanas de caudal de diseño y de cada unidad de la planta de potabilización.</p></div>'+CONV+
    '<div class="tr-acciones"><button type="button" class="btn-limpiar-tr" onclick="limpiarProyectoTR_STAP()">Limpiar proyecto</button></div>';
  TR_STAP.tarjetas.slice().sort(function(a,b){return a.orden-b.orden;}).forEach(function(t){h+='<div data-tr="'+t.id+'" style="display:contents">'+t.pintar()+'</div>';});
  gid("pane-terminos_referencia_STAP").innerHTML=h;}

/* ==========================================================
   3. LIMPIAR PROYECTO Y COMPLETITUD
   ========================================================== */

/* Botón limpiar proyecto */
function limpiarProyectoTR_STAP(){
  confirmarModal('Limpiar proyecto','Se borrarán todos los datos de Términos de referencia y toda la memoria de cálculo almacenada. Esta acción no se puede deshacer.\n\nSi quieres conservarlos, primero usa "Guardar mi proyecto" en el inicio.',function(){
    borrarProyectoLocal();},'Limpiar todo',true);}

/* Completitud: todos los términos obligatorios definidos */
function trCompleto_STAP(PRO){
  return !!(PRO.diseñador&&PRO.nombrePob&&esPos(PRO.duracion)&&esPos(PRO.anioIni)&&esPos(PRO.pobProy)&&
    PRO.factorAf&&PRO.coefAf!==""&&PRO.coefAf!=="-"&&PRO.pPerd!==""&&esPos(PRO.K1)&&esPos(PRO.K2)&&PRO.almacCasa&&
    esPos(PRO.rejPct)&&esPos(PRO.nCanales)&&PRO.Vf!==""&&PRO.limpieza&&PRO.limpieza!=="-"&&PRO.inclina&&PRO.anguloManual!==""&&
    PRO.grava!=="-"&&PRO.forma!=="-"&&esPos(PRO.diamIn)&&esPos(PRO.bordeLibre)&&esPos(PRO.Hrh)&&
    esPos(PRO.aduL)&&esPos(PRO.tubL)&&esPos(PRO.aduS)&&esPos(PRO.tubS)&&esPos(PRO.desA)&&esPos(PRO.desVor)&&
    (typeof trFloCompleto_STAP!=="function"||trFloCompleto_STAP(PRO))&&(typeof trSedCompleto_STAP!=="function"||trSedCompleto_STAP(PRO)));}

/* ==========================================================
   4. ADVERTENCIAS POR TARJETA
   ========================================================== */

/* Cada tarjeta avisa solo de sus valores; un campo vacío no genera advertencia */
function trLleno_STAP(k){return !(PRO[k]===""||PRO[k]===null||PRO[k]===undefined);}
function trLlamar_STAP(nombre,arg){
  try{return typeof window[nombre]==="function"?(window[nombre](arg)||[]):[];}catch(_){return [];}}

var TR_AVISOS_STAP={
  caudal:{titulo:"Parámetros de Caudal de diseño",f:function(){return trLlamar_STAP("avisosParametrosCaudal_STAP");}},
  rejilla:{titulo:"Parámetros de Rejilla",f:function(){return trLlamar_STAP("avisosParametrosRejilla_STAP");}},
  aduccion:{titulo:"Parámetros de Aducción",f:function(){return trLlamar_STAP("avisosRangoAduccion_STAP","general");}},
  desarenador:{titulo:"Parámetros de Desarenador",f:function(){return trLlamar_STAP("avisosParametrosDesarenador_STAP");}},
  parshall:{titulo:"Parámetros de Canaleta Parshall",f:function(){
    var e=[];
    if(trLleno_STAP("parHaW")&&!(Number(PRO.parHaW)>=0.4&&Number(PRO.parHaW)<=0.8))
      e.push("La relación Ha/W = "+nf(Number(PRO.parHaW),2)+" está fuera del rango 0,40 – 0,80.");
    if(trLleno_STAP("parBL")&&!(Number(PRO.parBL)>=0))e.push("El borde libre no puede ser negativo.");
    if(trLleno_STAP("parT")&&!(Number(PRO.parT)>=0&&Number(PRO.parT)<=100))e.push("La temperatura del agua debe estar entre 0 y 100 °C.");
    return e;}}
};

/* Avisos de una tarjeta (id) o de todas (sin id) */
function avisosTR_STAP(id){
  if(id)return TR_AVISOS_STAP[id]?TR_AVISOS_STAP[id].f():[];
  var e=[];Object.keys(TR_AVISOS_STAP).forEach(function(k){e=e.concat(TR_AVISOS_STAP[k].f());});return e;}

/* Recuerda en qué tarjeta se editó el último campo */
var _trTarjeta_STAP=null;
['input','change'].forEach(function(ev){document.addEventListener(ev,function(e){
  var t=e.target&&e.target.closest?e.target.closest('[data-tr]'):null;
  if(t)_trTarjeta_STAP=t.getAttribute('data-tr');},true);});

/* Se ejecuta con cada cambio de campo: redibuja y avisa solo de la tarjeta donde se editó. */
function recalcularTR_STAP(){
  var id=_trTarjeta_STAP,e=avisosTR_STAP(id);
  pintarTerminosReferencia_STAP();
  if(e.length)abrirAdvertencia("Advertencia — "+TR_AVISOS_STAP[id].titulo,e);}

/* ==========================================================
   5. REGISTRO DEL MÓDULO
   ========================================================== */

MODULOS.push({
  id:"terminos_referencia_STAP",
  titulo:"Términos de referencia",
  descripcion:"Datos generales del proyecto: población, dotación, pérdidas, coeficientes de consumo y parámetros de cada unidad.",
  grupo:"proyecto",
  orden:2,
  icono:"tr",
  iconoSvg:"<rect x=\"6\" y=\"4\" width=\"12\" height=\"17\" rx=\"2\"/><path d=\"M9 4h6v3H9z\"/><path d=\"m9.5 14 2 2 3.5-4\"/>",
  valores:{diseñador:"",nombrePob:"",duracion:"",anioIni:"",pobProy:"",metodoPob:""},
  indicador:true,
  imprimible:true,
  normalizar:function(PRO){},
  completo:trCompleto_STAP,
  pintar:pintarTerminosReferencia_STAP,
  recalcular:recalcularTR_STAP,
  errores:function(){return avisosTR_STAP();}
});