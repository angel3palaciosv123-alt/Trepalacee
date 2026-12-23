/* ==========================================================
   VENTANA 1 — TÉRMINOS DE REFERENCIA · tarjetas  (tarjetas.js)
   Requiere: TR_STAP (rangos.js) y PRO
   ========================================================== */

/* ==========================================================
   1. ENLACES CON OTROS MÓDULOS
   ========================================================== */

function trPoblaciones_STAP(){
  var f=moduloApi("proyeccion_poblacional_STAP").poblaciones;
  return typeof f==="function"?f():[];}

function trSelectorAnchoParshall_STAP(){
  var f=moduloApi("parshall_STAP").selectorAncho;
  return typeof f==="function"?f():"";}

/* ==========================================================
   2. TARJETAS DE PARÁMETROS
   ========================================================== */

/* 2.1 Identificación del proyecto */
function trCardIdentificacion_STAP(){
  var af=PRO.anioIni&&PRO.duracion?Number(PRO.anioIni)+Number(PRO.duracion):"";
  var h='<div class="card"><div class="card-title">Identificación del proyecto</div>'+
    '<div class="card-sub">La población proyectada se importa desde la ventana de proyección poblacional.</div>'+
    '<div class="row">'+campo("Diseñador","diseñador","text")+campo("Nombre de la población","nombrePob","text")+'</div>'+
    '<div class="row">'+campo("Duración del proyecto (años)","duracion")+campo("Año inicial del proyecto","anioIni")+
    '<div class="campo"><label>Año final del proyecto (calculado)</label><input value="'+af+'" placeholder="—" readonly></div></div></div>';
  return h;}

/* 2.2 Población de diseño */

function tomarPob_STAP(valor,metodo){
  PRO.pobProy=valor;
  PRO.metodoPob=metodo;
  guardarPro();
  pintarTerminosReferencia_STAP();}

function trCardPoblacion_STAP(){
  var h='';
  var disp=trPoblaciones_STAP();
  if(disp.length){
    h+='<div class="card"><div class="card-title">Población de diseño</div>'+
       '<div class="card-sub">Resultados disponibles en el módulo de proyección para el año '+disp[0].anio+'.</div><div class="row">';
    disp.forEach(function(d){
      var sel=PRO.pobProy&&Math.round(Number(PRO.pobProy))===Math.round(d.valor)&&PRO.metodoPob===d.metodo;
      h+='<div class="campo" style="cursor:pointer'+(sel?';border:2px solid var(--verde,#16A34A);box-shadow:0 0 0 3px rgba(22,163,74,.15)':'')+'" onclick="tomarPob_STAP('+d.valor+',\''+d.metodo+'\')"><label>'+d.metodo.toUpperCase()+' · '+(d.aplica?'APLICA (RAS)':'NO APLICA')+'</label>'+
         '<div style="font-size:17px;font-weight:700;color:'+(d.aplica?'var(--verde-oscuro)':'#B45309')+'">'+nf(d.valor,0)+' hab</div>'+
         '<div style="font-size:10.5px;color:var(--gris)">Nivel '+DP_STAP.nivelComplejidad(d.valor)+' — clic para adoptar</div></div>';
    });
    h+='</div></div>';
  }else{
    h+='<div class="aviso"><b>Aún no hay proyección generada.</b> Ve a la ventana <i>Proyección poblacional</i>, carga los datos del municipio y ejecuta los cálculos; luego vuelve aquí para adoptar la población de diseño. También puedes digitarla manualmente abajo.'+
       '<br><button onclick="irVista(\'proyeccion_poblacional_STAP\')">Ir a proyección poblacional</button></div>';
  }
  h+='<div class="card"><div class="row">'+campo("Población proyectada (hab)","pobProy")+
     '<div class="campo"><label>Método adoptado</label><input value="'+(PRO.metodoPob||"")+'" placeholder="Manual" readonly></div>'+
     '<div class="campo"><label>Nivel de complejidad (RAS)</label><input value="'+(PRO.pobProy?DP_STAP.nivelComplejidad(Number(PRO.pobProy)):"")+'" placeholder="—" readonly></div></div></div>';
  return h;}

/* 2.3 Caudal de diseño (Clase No. 1: dotación, pérdidas, K1, K2 y almacenamiento en las viviendas) */
function trCardCaudal_STAP(){
  var af=DP_STAP.T.AFEC[PRO.factorAf]||["—",0,0];
  var e=typeof avisosParametrosCaudal_STAP==="function"?avisosParametrosCaudal_STAP():[];
  return '<div class="card"><div class="card-title">Parámetros de Caudal de diseño</div>'+
    '<div class="card-sub">Dotación neta (coeficiente de afectación), porcentaje de pérdidas, coeficientes de consumo máximo diario y horario, y almacenamiento en las viviendas.</div>'+
    (e.length?tarjetaErrores("Revisa estos valores:",e):'')+
    '<div class="row">'+selec("Factor de afectación","factorAf",Object.keys(DP_STAP.T.AFEC))+
      '<div class="campo"><label>Sentido / rango admisible</label><input value="'+af[0]+'  ('+nf(af[1],1)+' – '+nf(af[2],1)+')" readonly></div>'+
      campo("Coeficiente de afectación","coefAf","number",'step="0.01"')+
      campoPct("Pérdidas del sistema (≤ 25 %)","pPerd").replace('placeholder="-"','placeholder="Ingrese un valor"')+'</div>'+
    '<div class="row">'+campo("Coeficiente de consumo máximo diario K1 (1,2 – 1,4)","K1","number",'step="0.01"')+
      campo("Coeficiente de consumo máximo horario K2 (1,2 – 1,8)","K2","number",'step="0.01"')+
      selec("Almacenamiento en las viviendas (tanques o albercas)","almacCasa",["Sí","No"])+'</div></div>';}

/* 2.4 Rejilla */
function trCardRejilla_STAP(){
  var h='';
  h+='<div class="card"><div class="card-title">Parámetros de Rejilla</div>'+
    '<div class="card-sub">Inserte los valores solicitados para el diseño de la rejilla.</div>'+
    '<div class="row">'+campo("Velocidad efectiva del flujo Vf (m/s)","Vf","number",'step="0.01"')+
    selec("Limpieza de la rejilla","limpieza",["Manual","Mecánica"])+
    '<div class="campo"><label>Tipo</label><select onchange="PRO.inclina=this.value;PRO.anguloManual=DP_STAP.T.INCL[this.value];guardarPro();pintarTerminosReferencia_STAP();">'+
    Object.keys(DP_STAP.T.INCL).map(function(o){return '<option value="'+o+'"'+(PRO.inclina===o?' selected':'')+'>'+o+'</option>';}).join('')+'</select></div>'+
    campo("Ángulo de inclinación θ (°)","anguloManual","number",'step="1"')+'</div>'+
    '<div class="row">'+selec("Tipo de grava","grava",Object.keys(DP_STAP.T.GRAVA))+
    selec("Forma del barrote","forma",Object.keys(DP_STAP.T.FORMA))+campo("Diámetro/espesor del barrote (in)","diamIn","number",'step="0.25"')+
    campo("Borde libre (m)","bordeLibre","number",'step="0.05" min="0.3" max="0.5"')+campo("Altura en área húmeda Hrh (m)","Hrh","number",'step="0.1"')+'</div></div>';
  return h;}

/* 2.5 Aducción */
function trCardAduccion_STAP(){
  var h='', e=[];
  var lstAcc=["-"].concat(Object.keys(DP_STAP.T.ACCESORIOS).reduce(function(a,g){return a.concat(Object.keys(DP_STAP.T.ACCESORIOS[g]));},[]));
  var S=Number(PRO.aduS),BL=Number(PRO.aduBL),St=Number(PRO.tubS),C=Number(PRO.tubC),rg=DP_STAP.T.HW[PRO.tubMat]||[0,999];

  if(PRO.aduS!==""&&(S<TR_STAP.R.PEND_ADU[0]-1e-9||S>TR_STAP.R.PEND_ADU[1]+1e-9)) e.push("Pendiente del canal fuera de "+nf(TR_STAP.R.PEND_ADU[0]*100,0)+" – "+nf(TR_STAP.R.PEND_ADU[1]*100,0)+" %.");
  if(PRO.aduBL!==""&&(BL<TR_STAP.R.BL_ADU[0]-1e-9||BL>TR_STAP.R.BL_ADU[1]+1e-9)) e.push("Borde libre fuera de "+nf(TR_STAP.R.BL_ADU[0],2)+" – "+nf(TR_STAP.R.BL_ADU[1],2)+" m.");
  if(PRO.tubS!==""&&(St<TR_STAP.R.PEND_ADU[0]-1e-9||St>TR_STAP.R.PEND_ADU[1]+1e-9)) e.push("Pendiente de la tubería fuera de "+nf(TR_STAP.R.PEND_ADU[0]*100,0)+" – "+nf(TR_STAP.R.PEND_ADU[1]*100,0)+" %.");
  if(PRO.tubC!==""&&(C<rg[0]||C>rg[1])) e.push("El coeficiente C está fuera del rango de Hazen–Williams para "+PRO.tubMat+".");
  if(!(Number(PRO.aduPct)>0&&Number(PRO.aduPct)<=100)) e.push("El % del caudal tratado por la aducción debe estar entre 1 y 100.");

  h+='<div class="card"><div class="card-title">Parámetros de Aducción</div>'+
    '<div class="card-sub">Canal y tubería entre rejilla y desarenador. El diámetro comercial y la clase de tubería se eligen en el módulo, porque dependen de los resultados.</div>'+
    (e.length?tarjetaErrores("Revisa estos valores:",e):'')+
    '<div class="card-title" style="padding-top:14px">1. Parámetros de canal de aducción</div>'+
    '<div class="row">'+selec("Tipo de canal","aduTipo",[""].concat(Object.keys(DP_STAP.T.CANAL)))+selec("Material del canal","aduMat",[""].concat(Object.keys(DP_STAP.T.MANNING))).replace('class="campo"','class="campo" style="flex:1.7"')+campo("Longitud del canal L (m)","aduL","number",'step="0.1"')+campoPct("Pendiente del canal S","aduS",'step="0.1"').replace('placeholder="-"','placeholder="Ingrese un valor"')+campo("Borde libre BL (m)","aduBL","number",'step="0.05"').replace('class="campo"','class="campo" style="flex:0.6;min-width:120px"')+'</div>'+
    '<div class="card-title" style="padding-top:14px">2. Parámetros de tubería de aducción</div>'+
    '<div class="row">'+selec("Material de la tubería","tubMat",Object.keys(DP_STAP.T.HW))+campo("Coeficiente C","tubC","number",'step="1"')+campo("Longitud de la tubería L (m)","tubL","number",'step="0.1"')+campoPct("Pendiente de la tubería S","tubS",'step="0.1"').replace('placeholder="-"','placeholder="Ingrese un valor"')+'</div>';

  for(var i=1;i<=5;i++) h+='<div class="row">'+selec("Accesorio "+i,"acc"+i,lstAcc)+campo("Cantidad","acc"+i+"n","number",'step="1" min="0"')+'</div>';

  h+='</div>';
  return h;}

/* 2.6 Desarenador */
function trCardDesarenador_STAP(){
  var h='', e=[];
  var Vor=Number(PRO.desVor),a=Number(PRO.desA);

  if(PRO.desVor!==""&&Vor>0.1) e.push("La velocidad en los orificios Vor debe ser menor o igual a 0,1 m/s.");
  if(PRO.desA!==""&&a<20) e.push("El tiempo de retención a debe ser mayor o igual a 20 min.");
  if(!(Number(PRO.desPct)>0&&Number(PRO.desPct)<=100)) e.push("El % del caudal tratado por el desarenador debe estar entre 1 y 100.");

  h+='<div class="card"><div class="card-title">Parámetros de Desarenador</div>'+
    '<div class="card-sub">Remoción de arena fina (0,1 mm), deflectores y plataformas </div>'+
    (e.length?tarjetaErrores("Revisa estos valores:",e):'')+
    '<div class="row">'+campo("Temperatura del agua (°C)","desT","number",'step="0.5"').replace('class="campo"','class="campo" style="flex:25 1 0"')+campo("Diámetro de la partícula (mm)","desDp","number",'step="0.01"').replace('class="campo"','class="campo" style="flex:29 1 0"')+campo("Peso específico de la partícula (kg/m³)","desRho","number",'step="10"').replace('class="campo"','class="campo" style="flex:40 1 0"')+selec("Condiciones de los deflectores","desCond",Object.keys(DP_STAP.T.AT)).replace('class="campo"','class="campo" style="flex:42 1 0"')+'</div>'+
    '<div class="row">'+selec("% de remoción","desRem",DP_STAP.T.REM).replace('class="campo"','class="campo" style="flex:16 1 0"')+campo("Tiempo de retención a (min)","desA","number",'step="1"').replace('class="campo"','class="campo" style="flex:28 1 0"')+campo("Área de salida de lodos AL (m²)","desAL","number",'step="0.05"').replace('class="campo"','class="campo" style="flex:30 1 0"')+'</div>'+
    '<div class="row">'+campo("Velocidad en orificios Vor (m/s)","desVor","number",'step="0.01"').replace('class="campo"','class="campo" style="flex:32 1 0"')+campo("Diámetro del orificio (in)","desDor","number",'step="0.25"').replace('class="campo"','class="campo" style="flex:27 1 0"')+selec("Altura del deflector (H/…)","desDef",["2","3"]).replace('class="campo"','class="campo" style="flex:26 1 0"')+campo("Borde libre (% de H)","desBL","number",'step="1"').replace('class="campo"','class="campo" style="flex:22 1 0"')+'</div>'+
    '<div class="row">'+selec("Llegada al desarenador (planos)","desLleg",["Canal de aducción","Tubería de aducción"]).replace('class="campo"','class="campo" style="flex:32 1 0"')+campo("Base pantalla de entrada si b < 0,30 m","desBase","number",'step="0.05" min="0.30" max="0.50"').replace('class="campo"','class="campo" style="flex:40 1 0"')+'</div>'+desCamaraLodosHTML_STAP()+'</div>';
  return h;}

/* 2.7 Canaleta Parshall */
function trCardParshall_STAP(){
  var vHaW=PRO.parHaW===undefined||PRO.parHaW===null?"":PRO.parHaW;
  var vBL=PRO.parBL===undefined||PRO.parBL===null?"":PRO.parBL;
  var vT=PRO.parT===undefined||PRO.parT===null||PRO.parT===""?25:PRO.parT;

  var h='<div class="card">'+
    '<div class="card-title">Parámetros de Canaleta Parshall</div>'+
    '<div class="card-sub">Aforador y mezclador rápido. Define el ancho de garganta, la relación de carga y el borde libre.</div>'+
    '<div class="row">'+

    // Selector original de ancho de garganta
    trSelectorAnchoParshall_STAP()+
    // Relación Ha/W vinculada al módulo Parshall
    '<div class="campo">'+
      '<label>Relación Ha/W</label>'+
      '<input id="trParHaW_STAP" type="number" placeholder="Ingrese un valor" value="'+vHaW+'" step="0.05" min="0.4" max="0.8" oninput="setPro(\'parHaW\',this,true)" onchange="autoRecalcular()">'+
    '</div>'+
    // Borde libre vinculado al módulo Parshall
    '<div class="campo">'+
      '<label>Borde libre BL (m)</label>'+
      '<input id="trParBL_STAP" type="number" placeholder="Ingrese un valor" value="'+vBL+'" step="0.05" min="0" oninput="setPro(\'parBL\',this,true)" onchange="autoRecalcular()">'+
    '</div>'+
    // Temperatura del agua: define la viscosidad dinámica usada en el gradiente de velocidad G
    '<div class="campo">'+
      '<label>Temperatura del agua (°C)</label>'+
      '<input id="trParT_STAP" type="number" placeholder="Ingrese un valor" value="'+vT+'" step="0.5" min="0" max="100" oninput="setPro(\'parT\',this,true)" onchange="autoRecalcular()">'+
    '</div>'+
    '</div>'+
    '</div>';

  return h;}

