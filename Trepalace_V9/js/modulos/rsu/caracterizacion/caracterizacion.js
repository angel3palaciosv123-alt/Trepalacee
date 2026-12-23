/* ==========================================================
   RSU · CARACTERIZACIÓN  (caracterizacion.js)
   Tamaño de la muestra, viviendas a muestrear, pesos medidos por tipo de residuo
   (bruto, humedad y neto), representatividad y clasificación según aprovechamiento,
   composición y peligrosidad.
   Hoja de referencia: CARACTERIZACIÓN. Cálculos en motor_rsu.js (rsuCaracterizacion).
   ========================================================== */

/* ==========================================================
   1. VALIDACIÓN
   ========================================================== */
function faltaCarac_RSU(){
  var e=[];
  if(!DP_RSU.zAlfa(PRO.rsuConfianza)||!esPos(PRO.rsuError)||!esPos(PRO.rsuP)||!(Number(PRO.rsuP)<1))e.push("Faltan o no son válidos el nivel de confianza, el error aceptado o la probabilidad p (Términos de referencia).");
  if(!esPos(PRO.rsuPersonas)||!esPos(PRO.rsuHabViv))e.push("Faltan las personas asumidas o los habitantes por vivienda (Términos de referencia).");
  if(!esPos(PRO.rsuPesoMuestra)||!esPos(PRO.rsuVolMuestra))e.push("Faltan el peso o el volumen total de la muestra (Términos de referencia).");
  return e;}
function erroresTabla_RSU(){
  var e=[],R=PRO.rsuResiduos||[];
  if(!R.length)e.push("La tabla de residuos está vacía: agrega al menos un residuo.");
  R.forEach(function(r,i){
    var nom=r.n||("Fila "+(i+1));
    if(r.peso!==""&&!(typeof r.peso==="number"&&r.peso>=0))e.push(nom+": el peso bruto debe ser un número mayor o igual que cero.");
    if(typeof r.hum!=="number"||!(r.hum>=0&&r.hum<100))e.push(nom+": la humedad debe ser un número entre 0 y 100 %.");});
  if(R.length&&!R.some(function(r){return Number(r.peso)>0;}))e.push("Ingrese el peso bruto (kg) medido de al menos un residuo.");
  return e;}
/* Avisos que no detienen el cálculo */
function avisosCarac_RSU(){
  var R=PRO.rsuResiduos||[],s=R.reduce(function(a,r){return a+(Number(r.peso)||0);},0),Pm=rsuN("rsuPesoMuestra");
  return (s>0&&isFinite(Pm)&&Math.abs(s-Pm)>=0.01)?["La suma de los pesos por residuo ("+nf(s,2)+" kg) no coincide con el peso total de la muestra ("+nf(Pm,2)+" kg). Rectifique los valores ingresados; las fracciones se calculan con la suma de la tabla."]:[];}
function erroresCarac_RSU(){return erroresTabla_RSU().concat(faltaCarac_RSU());}

/* ==========================================================
   2. TABLA EDITABLE DE RESIDUOS
   ========================================================== */
function tablaResiduos_RSU(){
  var R=PRO.rsuResiduos||[],s=R.reduce(function(a,r){return a+(Number(r.peso)||0);},0),Pm=rsuN("rsuPesoMuestra");
  var h='<div class="card"><div class="card-title">Pesos medidos y clasificación de los residuos</div>'+
    '<div class="card-sub">Peso bruto de cada tipo de residuo separado en la muestra (kg), su clasificación según aprovechamiento, composición y peligrosidad, y su contenido de humedad (% en peso). La humedad por defecto es la típica de la tabla RAS F.1.5 y se puede reemplazar por la medida.</div>'+
    '<div class="rs-tscroll libre"><table class="rs-table rs-edit"><thead><tr><th>#</th><th class="izq">Tipo de residuo</th><th>Peso bruto<small>(kg)</small></th><th>Aprovechable</th><th>Orgánico</th><th>Peligroso</th><th>Humedad<small>(%)</small></th></tr></thead><tbody>';
  R.forEach(function(r,i){
    h+='<tr><td>'+(i+1)+'</td><td class="izq">'+rsInp("rsuResiduos",i,"n",r.n,{text:true,cls:"txt"})+'</td><td>'+rsInp("rsuResiduos",i,"peso",r.peso)+'</td>'+
      '<td>'+rsChk("rsuResiduos",i,"ap",r.ap)+'</td><td>'+rsChk("rsuResiduos",i,"org",r.org)+'</td><td>'+rsChk("rsuResiduos",i,"pel",r.pel)+'</td>'+
      '<td>'+rsInp("rsuResiduos",i,"hum",r.hum)+'</td></tr>';});
  h+='<tr class="rs-tot"><td></td><td class="izq">Total</td><td>'+nf(s,2)+'</td><td colspan="4" class="izq">'+(isFinite(Pm)&&s>0?(Math.abs(s-Pm)<0.01?rsChip("CORRECTO")+' Σ pesos = peso de la muestra ('+nf(Pm,2)+' kg)':rsChip("REVISAR")+' Σ pesos ≠ peso de la muestra ('+nf(Pm,2)+' kg)'):'')+'</td></tr>';
  h+='</tbody></table></div><div class="rs-bar-acc">'+
    '<button type="button" class="btn-sec" onclick="rsAgregarFila(\'rsuResiduos\',{n:\'Nuevo residuo\',peso:\'\',ap:0,org:0,pel:0,hum:\'\'})">+ Agregar residuo</button>'+
    '<button type="button" class="btn-sec" onclick="rsEliminarFilas(\'rsuResiduos\',\'Eliminar residuos\',\'Marque los residuos que desea eliminar de la caracterización.\')">Eliminar residuo</button>'+
    '<button type="button" class="btn-sec" onclick="tipicosF15_RSU()">Usar humedad típica (F.1.5)</button></div></div>';
  return h;}

/* Rellena la humedad con el valor típico de la tabla F.1.5 (por nombre) */
function tipicosF15_RSU(){
  var c=0;(PRO.rsuResiduos||[]).forEach(function(r){var t=DP_RSU.tipico(r.n);if(t){r.hum=t.hum;c++;}});
  guardarPro();autoEjecutar();uiToast(c+" residuos actualizados con la tabla F.1.5");}

/* ==========================================================
   3. VENTANA
   ========================================================== */
function pintarCaracterizacion_RSU(){
  var id="caracterizacion_RSU",D=rsuTodo();
  var h='<div class="titulo"><h1>CARACTERIZACIÓN DE LOS RESIDUOS SÓLIDOS</h1><p>Determinación del tamaño de la muestra, número de viviendas a muestrear, composición física, contenido de humedad y clasificación de los residuos según el RAS, Título F (tablas F.1.3 a F.1.5).</p></div>'+CONV;
  if(!D.ok){gid("pane-"+id).innerHTML=h+rsuFaltaProy()+tablaResiduos_RSU();return;}
  var C=D.C,err=erroresCarac_RSU(),fal=faltaCarac_RSU();
  if(err.length){gid("pane-"+id).innerHTML=h+(fal.length?rsFalta(fal,"terminos_referencia_RSU","Ir a términos de referencia"):"")+tablaResiduos_RSU()+'<div class="card"><div class="card-title">Parámetros de cálculo</div>'+rsAcciones(id,"revisionCarac_RSU()")+'</div>';return;}
  h+='<div class="link-ok">Población del año de estudio <b>'+C.anioE+'</b>: <b>'+nf(C.N,0)+' hab</b> · Origen: '+rsuOrigenPobTxt()+' · Nivel de complejidad: <b>'+DP_RSU.nivelComplejidad(C.N)+'</b></div>';
  h+=rsKpis([
    {t:"Tamaño de la muestra",v:nf(C.n,0),u:"personas",s:"Entre "+nf(C.nmin,0)+" y "+nf(C.nmax,0)},
    {t:"Viviendas a muestrear",v:nf(C.viv,0),u:"viviendas",s:"Entre "+nf(C.vmin,0)+" y "+nf(C.vmax,0)},
    {t:"Densidad de la muestra",v:rsF(C.rhoM,2),u:"kg/m³"},
    {t:"Humedad ponderada",v:rsF(C.humP*100,2),u:"%"},
    {t:"Peso total medido",v:rsF(C.sBruto,2),u:"kg",s:C.cuadra?"Igual al peso de la muestra":"Peso de la muestra: "+nf(C.Pm,2)+" kg",est:C.cuadra?"ok":"adv"}]);
  h+=tablaResiduos_RSU();

  /* Resultados por residuo */
  var fl=C.filas,mx=Math.max.apply(null,fl.map(function(f){return f.frac;}).concat([1e-9]));
  var t='<div class="card"><div class="card-title">Pesos de la muestra por residuo</div><div class="card-sub">Contenido de humedad = peso bruto × humedad / 100 · peso neto = peso bruto − contenido de humedad · representatividad = peso bruto / Σ pesos.</div>'+
    '<div class="rs-tscroll alto"><table class="rs-table"><thead><tr><th class="izq">Tipo de residuo</th><th>Clasificación</th><th>Peso bruto<small>(kg)</small></th><th>Humedad<small>(kg)</small></th><th>Peso neto<small>(kg)</small></th><th>Representatividad<small>(%)</small></th><th>Humedad<small>(% del peso)</small></th><th>Materia seca<small>(% del peso)</small></th><th class="izq">Composición</th></tr></thead><tbody>';
  fl.forEach(function(f){
    t+='<tr><td class="izq">'+esc(f.n)+'</td><td>'+(f.ap?'<span class="rs-tag ap">Aprov.</span>':'<span class="rs-tag no">No aprov.</span>')+(f.org?'<span class="rs-tag org">Org.</span>':'<span class="rs-tag ino">Inorg.</span>')+(f.pel?'<span class="rs-tag pel">Pelig.</span>':'')+'</td>'+
       '<td>'+rsF(f.bruto,2)+'</td><td>'+rsF(f.humKg,2)+'</td><td>'+rsF(f.neto,2)+'</td><td>'+rsF(f.frac*100,2)+'</td><td>'+(f.bruto>0?rsF(f.fHum*100,2):'—')+'</td><td>'+(f.bruto>0?rsF(f.fNeto*100,2):'—')+'</td>'+
       '<td class="izq"><div class="rs-hbar"><i style="width:'+(f.frac/mx*100).toFixed(1)+'%"></i></div></td></tr>';});
  t+='<tr class="rs-tot"><td class="izq">Total</td><td></td><td>'+rsF(C.sBruto,2)+'</td><td>'+rsF(C.sHum,2)+'</td><td>'+rsF(C.sNeto,2)+'</td><td>'+rsF(100,2)+'</td><td>'+rsF(C.humP*100,2)+'</td><td>'+rsF((1-C.humP)*100,2)+'</td><td class="izq">'+(C.cuadra?rsChip("CORRECTO")+' Σ pesos = peso de la muestra':rsChip("REVISAR")+' rectificar valores')+'</td></tr></tbody></table></div></div>';
  var cl=C.clas,ti=C.tipos,pc=function(v){return C.sBruto>0?rsF(v/C.sBruto*100,2):"—";};
  t+='<div class="card"><div class="card-title">Clasificación de la muestra</div><div class="card-sub">Cantidad (kg), representatividad (%) y número de tipos de residuo de cada clase.</div><div class="rs-clas">'+
    [["Según su aprovechamiento","Aprovechable",cl.ap,ti.ap,"No aprovechable",cl.noap,ti.noap],["Según su composición","Orgánico",cl.org,ti.org,"Inorgánico",cl.inorg,ti.inorg],["Según su peligrosidad","Peligroso",cl.pel,ti.pel,"No peligroso",cl.nopel,ti.nopel]].map(function(g){
      var p1=C.sBruto>0?g[2]/C.sBruto*100:0;
      return '<div class="rs-clas-c"><div class="h">'+g[0]+'</div><div class="rs-split"><i style="width:'+p1.toFixed(1)+'%"></i></div>'+
        '<div class="r"><span><b>'+g[1]+'</b> '+rsF(g[2],2)+' kg · '+pc(g[2])+' % · '+g[3]+' tipos</span><span><b>'+g[4]+'</b> '+rsF(g[5],2)+' kg · '+pc(g[5])+' % · '+g[6]+' tipos</span></div></div>';}).join("")+'</div></div>';
  h+=t;

  /* Memoria */
  h+='<div class="card"><div class="card-title">Parámetros de cálculo</div><div class="card-sub">Haz clic en cualquier fila para ver la fórmula, el reemplazo numérico y el origen del dato.</div>'+rsAcciones(id,"revisionCarac_RSU()")+'</div>';
  var m='<table class="res-table"><thead><tr><th></th><th>VARIABLE</th><th>VALOR</th><th>UNIDAD</th></tr></thead><tbody>';
  m+=seccion("1. TAMAÑO DE LA MUESTRA");
  m+=fila("Tamaño de la población del servicio (N)",C.N,"hab",0,"N = P<sub>"+C.anioE+"</sub>",rsuOrigenPobTxt(),"Importada de Proyección poblacional.");
  m+=filaDato("Nivel de confianza",C.nc,"%",1,"Términos de referencia.");
  m+=fila("Coeficiente de confianza (Zα)",C.Z,"",3,"Tabla de niveles de confianza","NC = "+nf(C.nc,1)+" % → Zα = "+nf(C.Z,3),"Datos preliminares.");
  m+=filaDato("Error aceptado (e)",C.e,"",3,"Términos de referencia.");
  m+=filaDato("Probabilidad de éxito (p)",C.p,"",2,"Términos de referencia.");
  m+=fila("Probabilidad de fracaso (q)",C.q,"",2,"q = 1 − p","1 − "+nf(C.p,2));
  m+=fila("Tamaño de la muestra (n)",C.n,"personas",0,"n = N·Zα²·p·q / [e²·(N − 1) + Zα²·p·q]",nf(C.N,0)+" × "+nf(C.Z,3)+"² × "+nf(C.p,2)+" × "+nf(C.q,2)+" / ["+nf(C.e,3)+"² × ("+nf(C.N,0)+" − 1) + "+nf(C.Z,3)+"² × "+nf(C.p,2)+" × "+nf(C.q,2)+"]","Se redondea hacia abajo.","","final");
  m+=fila("Muestra mínima (n<sub>mín</sub>)",C.nmin,"personas",0,"n<sub>mín</sub> = ⌊n − n·e⌋",nf(C.n,0)+" − "+nf(C.n,0)+" × "+nf(C.e,3));
  m+=fila("Muestra máxima (n<sub>máx</sub>)",C.nmax,"personas",0,"n<sub>máx</sub> = ⌈n + n·e⌉",nf(C.n,0)+" + "+nf(C.n,0)+" × "+nf(C.e,3));
  m+=seccion("2. VIVIENDAS A MUESTREAR");
  m+=filaDato("Personas asumidas para el estudio",C.pers,"personas",0,"Términos de referencia.");
  m+=filaDato("Habitantes por vivienda",C.hv,"hab/viv",1,"Términos de referencia.");
  m+=fila("Viviendas a muestrear",C.viv,"viviendas",0,"V = ⌈personas / hab por vivienda⌉","⌈"+nf(C.pers,0)+" / "+nf(C.hv,1)+"⌉","","","final");
  m+=fila("Viviendas mínimas",C.vmin,"viviendas",0,"V<sub>mín</sub> = ⌊V − V·e⌋",nf(C.viv,0)+" − "+nf(C.viv,0)+" × "+nf(C.e,3));
  m+=fila("Viviendas máximas",C.vmax,"viviendas",0,"V<sub>máx</sub> = ⌈V + V·e⌉",nf(C.viv,0)+" + "+nf(C.viv,0)+" × "+nf(C.e,3));
  m+=seccion("3. MUESTRA");
  m+=filaDato("Peso total de la muestra (P<sub>m</sub>)",C.Pm,"kg",2,"Términos de referencia (dato de campo).");
  m+=filaDato("Volumen total de la muestra (V<sub>m</sub>)",C.Vm,"m³",3,"Términos de referencia (dato de campo).");
  m+=fila("Densidad relativa de la muestra",C.rhoM,"kg/m³",2,"ρ<sub>m</sub> = P<sub>m</sub> / V<sub>m</sub>",nf(C.Pm,2)+" / "+nf(C.Vm,3),"","","final");
  m+=fila("Suma de pesos por residuo",C.sBruto,"kg",2,"Σ peso bruto<sub>i</sub>","Tabla de residuos",C.cuadra?"Coincide con el peso de la muestra.":"No coincide con el peso de la muestra: rectificar.");
  m+=fila("Contenido de humedad total",C.sHum,"kg",2,"Σ peso bruto<sub>i</sub> × humedad<sub>i</sub> / 100","Tabla de residuos");
  m+=fila("Peso neto total (materia seca)",C.sNeto,"kg",2,"Σ peso bruto − Σ humedad",nf(C.sBruto,2)+" − "+nf(C.sHum,2));
  m+=fila("Humedad ponderada (w)",C.humP*100,"%",2,"w = Σ humedad / Σ peso bruto × 100",nf(C.sHum,2)+" / "+nf(C.sBruto,2)+" × 100","Se usa para el aporte de agua en la proyección.","","final");
  m+='</tbody></table>';
  h+='<div class="card"><div class="card-title">Memoria de cálculo</div>'+m+'</div>';
  gid("pane-"+id).innerHTML=h;}

/* ==========================================================
   4. REVISIÓN, AVISOS Y RECALCULAR
   ========================================================== */
function revisionCarac_RSU(){abrirRevision("Caracterización",erroresCarac_RSU().concat(avisosCarac_RSU()));}
function recalcularCarac_RSU(){rsRecalcular(pintarCaracterizacion_RSU,function(){return erroresTabla_RSU().concat(avisosCarac_RSU());},"Caracterización");}

/* ==========================================================
   5. REGISTRO DEL MÓDULO
   ========================================================== */
MODULOS.push({
  id:"caracterizacion_RSU",
  titulo:"Caracterización",
  descripcion:"Tamaño de muestra, viviendas a muestrear, pesos por residuo, humedad y clasificación.",
  grupo:"residuos", orden:5, icono:"car_RSU",
  iconoSvg:"<path d=\"M9 3h6M10 3v5l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3\"/><path d=\"M7.5 14h9\"/>",
  valores:{rsuResiduos:RESIDUOS_DEF_RSU},
  indicador:true, imprimible:true,
  normalizar:function(PRO){if(!Array.isArray(PRO.rsuResiduos))PRO.rsuResiduos=JSON.parse(JSON.stringify(RESIDUOS_DEF_RSU));},
  completo:function(PRO){return rsuSerie().length>0&&erroresCarac_RSU().length===0;},
  pintar:pintarCaracterizacion_RSU,
  recalcular:recalcularCarac_RSU,
  errores:function(){return erroresCarac_RSU().concat(avisosCarac_RSU());}
});
