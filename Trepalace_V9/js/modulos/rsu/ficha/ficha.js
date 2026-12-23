/* ==========================================================
   RSU · FICHA DE CARACTERIZACIÓN  (ficha.js)
   Encuesta sobre las características de la unidad generadora: localización,
   tipo de vivienda, análisis poblacional, nivel de educación, sistema de
   recolección y sensibilización ambiental. Es informativa (no entra en los
   cálculos) y sale en la impresión del proyecto.
   Hoja de referencia: FICHA DE CARACTERIZACIÓN.
   ========================================================== */

/* ==========================================================
   1. ESTRUCTURA DE LA FICHA
   ========================================================== */
var FICHA_DEF_RSU={direccion:"",barrio:"",estrato:"",tipoViv:"",tipoOtro:"",habitantes:"",
  e0:"",e1:"",e6:"",e16:"",e25:"",e41:"",e60:"",e80:"",
  primaria:"",bachillerato:"",tecnico:"",profesional:"",
  acceso:"",frecuencia:"",dias:"",hora:"",metodo:"",metodoOtro:"",
  separa:"",recicladores:"",aprovecha:"",recibe:""};
var EDADES_RSU=[["e0","Menores de 1 año"],["e1","Entre 1 y 5 años"],["e6","Entre 6 y 15 años"],["e16","Entre 16 y 25 años"],["e25","Entre 25 y 40 años"],["e41","Entre 41 y 60 años"],["e60","Entre 60 y 80 años"],["e80","Mayores de 80 años"]];
var EDUCACION_RSU=[["primaria","Primaria"],["bachillerato","Bachillerato"],["tecnico","Técnico / tecnólogo"],["profesional","Profesional"]];
var DIAS_RSU=[["L","Lunes"],["M","Martes"],["X","Miércoles"],["J","Jueves"],["V","Viernes"],["S","Sábado"],["D","Domingo"]];

/* ==========================================================
   2. CAMPOS DE LA FICHA
   ========================================================== */
function fichaRSU(){if(!PRO.rsuFicha||typeof PRO.rsuFicha!=="object")PRO.rsuFicha=JSON.parse(JSON.stringify(FICHA_DEF_RSU));return PRO.rsuFicha;}
function rsuSetFicha(k,v){fichaRSU()[k]=v;guardarPro();actualizarEstados();}
function fTxt_RSU(lbl,k,num){
  var F=fichaRSU();
  return '<div class="campo"><label>'+lbl+'</label><input type="text"'+(num?' inputmode="numeric"':'')+' autocomplete="off" placeholder="'+(num?'Ingrese un valor':'Escriba aquí')+'" value="'+esc(F[k]||"")+'" '+
    'oninput="rsuSetFicha(\''+k+'\','+(num?'String(this.value).replace(/[^0-9]/g,\'\')':'this.value')+')" '+RS_ENTER+'></div>';}
function fOpc_RSU(lbl,k,ops){
  var F=fichaRSU();
  return '<div class="campo"><label>'+lbl+'</label><div class="rsu-op">'+ops.map(function(o){
    return '<label><input type="radio" name="rsuF-'+k+'"'+(F[k]===o?' checked':'')+' onchange="rsuSetFicha(\''+k+'\',\''+o+'\');pintarFicha_RSU()">'+o+'</label>';}).join("")+'</div></div>';}
function fDias_RSU(){
  var F=fichaRSU(),sel=String(F.dias||"");
  return '<div class="campo"><label>Días de recolección</label><div class="rsu-op">'+DIAS_RSU.map(function(d){
    return '<label><input type="checkbox"'+(sel.indexOf(d[0])>=0?' checked':'')+' onchange="rsuDia_RSU(\''+d[0]+'\',this.checked)">'+d[1]+'</label>';}).join("")+'</div></div>';}
function rsuDia_RSU(d,on){
  var F=fichaRSU(),s=String(F.dias||"").replace(d,"");if(on)s+=d;
  F.dias=DIAS_RSU.map(function(x){return x[0];}).filter(function(x){return s.indexOf(x)>=0;}).join("");
  guardarPro();actualizarEstados();}

/* ==========================================================
   3. VENTANA
   ========================================================== */
function pintarFicha_RSU(){
  var F=fichaRSU();
  var sumE=EDADES_RSU.reduce(function(a,e){return a+(Number(F[e[0]])||0);},0);
  var h='<div class="titulo"><h1>FICHA DE CARACTERIZACIÓN</h1><p>Encuesta sobre las características de la unidad generadora. La información es descriptiva: acompaña el estudio de caracterización y no interviene en los cálculos.</p></div>'+CONV;
  h+='<div class="rsu-ficha">';
  h+='<div class="card"><div class="card-title">Localización de la vivienda</div><div class="row">'+fTxt_RSU("Dirección","direccion")+fTxt_RSU("Barrio","barrio")+'</div>'+
     '<div class="row">'+fOpc_RSU("Estrato","estrato",["1","2","3","4","5","6"])+'</div>'+
     '<div class="row">'+fOpc_RSU("Tipo de vivienda","tipoViv",["Familiar","Multifamiliar","Comercial","Otro"])+(F.tipoViv==="Otro"?fTxt_RSU("¿Cuál?","tipoOtro"):'')+'</div></div>';
  h+='<div class="card"><div class="card-title">Análisis poblacional de la vivienda</div><div class="card-sub">Número de habitantes y su distribución por grupo de edad.</div>'+
     '<div class="row">'+fTxt_RSU("Número de habitantes","habitantes",true)+'</div><div class="rsu-grupo">Habitantes por grupo de edad</div><div class="row">';
  EDADES_RSU.forEach(function(e,i){h+=fTxt_RSU(e[1],e[0],true);if(i===3)h+='</div><div class="row">';});
  h+='</div>'+(sumE>0&&esPos(F.habitantes)&&sumE!==Number(F.habitantes)?'<div class="aviso">La suma por grupos de edad ('+nf(sumE,0)+') no coincide con el número de habitantes ('+nf(Number(F.habitantes),0)+').</div>':'')+'</div>';
  h+='<div class="card"><div class="card-title">Nivel de educación</div><div class="card-sub">Número de personas que cumplen cada nivel.</div><div class="row">';
  EDUCACION_RSU.forEach(function(e){h+=fTxt_RSU(e[1],e[0],true);});
  h+='</div></div>';
  h+='<div class="card"><div class="card-title">Análisis del sistema de recolección</div>'+
     '<div class="row">'+fOpc_RSU("Acceso al sistema de aseo","acceso",["Sí","No"])+fOpc_RSU("Frecuencia de recolección","frecuencia",["Diaria","2 veces por semana","3 veces por semana"])+'</div>'+
     '<div class="row">'+fDias_RSU()+'</div>'+
     '<div class="row">'+fTxt_RSU("Hora de recolección","hora")+'</div>'+
     '<div class="row">'+fOpc_RSU("Método de recolección","metodo",["Acera","Esquina","Contenedor","Otro"])+(F.metodo==="Otro"?fTxt_RSU("¿Cuál?","metodoOtro"):'')+'</div></div>';
  h+='<div class="card"><div class="card-title">Sensibilización ambiental</div>'+
     '<div class="row">'+fOpc_RSU("Separa los residuos","separa",["Sí","No"])+fOpc_RSU("Entrega los residuos a recicladores","recicladores",["Sí","No"])+fOpc_RSU("Aprovecha los residuos","aprovecha",["Sí","No"])+'</div>'+
     '<div class="row">'+fTxt_RSU("Nombre de quien recibe los residuos","recibe")+'</div></div>';
  h+='</div>';
  gid("pane-ficha_RSU").innerHTML=h;}

/* ==========================================================
   4. REGISTRO DEL MÓDULO
   ========================================================== */
MODULOS.push({
  id:"ficha_RSU",
  titulo:"Ficha de caracterización",
  descripcion:"Encuesta de la unidad generadora: localización, población, recolección y sensibilización.",
  grupo:"residuos", orden:4, icono:"ficha_RSU",
  iconoSvg:"<rect x=\"5\" y=\"3\" width=\"14\" height=\"18\" rx=\"2\"/><path d=\"M9 8h6M9 12h6M9 16h3\"/>",
  valores:{rsuFicha:FICHA_DEF_RSU},
  indicador:true, imprimible:true,
  normalizar:function(PRO){var F=fichaRSU();Object.keys(FICHA_DEF_RSU).forEach(function(k){if(!(k in F))F[k]="";});},
  completo:function(PRO){var F=PRO.rsuFicha||{};return !!(String(F.barrio||F.direccion||"").trim()&&F.tipoViv);},
  pintar:pintarFicha_RSU
});
