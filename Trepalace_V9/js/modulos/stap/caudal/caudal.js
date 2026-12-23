/* ==========================================================
   STAP · CAUDAL DE DISEÑO  (caudal.js)
   Clase No. 1 — Cálculo del caudal de diseño de la planta de potabilización:
   nivel de complejidad → dotación neta máxima → dotación neta (coeficiente de afectación)
   → dotación bruta (% de pérdidas) → Qmd, QMD (K1), QMH (K2) → QD.
   QD = QMD si la población tiene almacenamiento en las viviendas (tanques o albercas);
   en caso contrario QD = QMH.
   Deja el resultado en PRO.Q = {QD (L/s), QDm3 (m³/s), ...}, igual que en STAR, para que
   rejilla, aducción, desarenador, Parshall, floculador y sedimentador lo lean.
   Requiere: PRO, DP_STAP.T, TR_STAP.R y revision.js
   ========================================================== */

/* ==========================================================
   1. CÁLCULO Y VALIDACIÓN
   ========================================================== */
function calcularCaudal_STAP(){
  var P=Number(PRO.pobProy), nivel=DP_STAP.nivelComplejidad(P), Dmax=DP_STAP.T.DOT[nivel];
  var coef=Number(PRO.coefAf), DN=Dmax*coef;
  var pp=Number(PRO.pPerd), DB=DN/(1-pp);
  var Qmd=DB*P/86400;
  var K1=Number(PRO.K1), K2=Number(PRO.K2);
  var QMD=Qmd*K1, QMH=QMD*K2;
  var almac=PRO.almacCasa==="Sí";
  var QD=almac?QMD:QMH;
  return {P:P,nivel:nivel,Dmax:Dmax,coef:coef,DN:DN,pp:pp,DB:DB,Qmd:Qmd,K1:K1,K2:K2,QMD:QMD,QMH:QMH,
          almac:almac,QD:QD,QDm3:QD/1000};}

function erroresCaudal_STAP(){
  var e=[],af=DP_STAP.T.AFEC[PRO.factorAf],R=TR_STAP.R;
  if(!esPos(PRO.pobProy))e.push("Falta la población proyectada (se adopta en Términos de referencia desde la proyección poblacional).");
  if(!af)e.push("Seleccione el factor de afectación de la dotación neta en Términos de referencia.");
  if(PRO.coefAf===""||PRO.coefAf==="-"||!isFinite(Number(PRO.coefAf)))e.push("Falta el coeficiente de afectación de la dotación neta.");
  if(PRO.pPerd===""||!isFinite(Number(PRO.pPerd)))e.push("Falta el porcentaje de pérdidas del sistema.");
  else if(!(Number(PRO.pPerd)>=0&&Number(PRO.pPerd)<1))e.push("El porcentaje de pérdidas debe estar entre 0 y 100 %.");
  if(!esPos(PRO.K1))e.push("Falta el coeficiente de consumo máximo diario K1.");
  if(!esPos(PRO.K2))e.push("Falta el coeficiente de consumo máximo horario K2.");
  if(PRO.almacCasa!=="Sí"&&PRO.almacCasa!=="No")e.push("Indique si la población cuenta con almacenamiento en las viviendas (tanques elevados o albercas).");
  return e;}

/* Avisos de rango (no bloquean el cálculo; se muestran al dar Enter y en la revisión) */
function avisosParametrosCaudal_STAP(){
  var e=[],R=TR_STAP.R,vac=function(k){return PRO[k]===''||PRO[k]===null||PRO[k]===undefined||PRO[k]==='-';};
  var af=DP_STAP.T.AFEC[PRO.factorAf];
  if(!vac('coefAf')&&af){var c=Number(PRO.coefAf);if(!isFinite(c)||c<af[1]||c>af[2])e.push('El coeficiente de afectación = '+nf(c,2)+' está fuera del rango admisible '+nf(af[1],1)+' – '+nf(af[2],1)+' para el factor «'+PRO.factorAf+'». Sugerencia: adopte un valor dentro del rango.');}
  if(!vac('pPerd')){var p=Number(PRO.pPerd);if(p>R.PERD_MAX)e.push('El porcentaje de pérdidas = '+nf(p*100,1)+' % supera el máximo recomendado de '+nf(R.PERD_MAX*100,0)+' %. Sugerencia: adopte un porcentaje no mayor al '+nf(R.PERD_MAX*100,0)+' %.');}
  if(!vac('K1')){var k1=Number(PRO.K1);if(k1<R.K1[0]||k1>R.K1[1])e.push('K1 = '+nf(k1,2)+' está fuera del rango '+nf(R.K1[0],1)+' – '+nf(R.K1[1],1)+'. Sugerencia: use valores mayores en poblaciones pequeñas, dentro del rango.');}
  if(!vac('K2')){var k2=Number(PRO.K2);if(k2<R.K2[0]||k2>R.K2[1])e.push('K2 = '+nf(k2,2)+' está fuera del rango '+nf(R.K2[0],1)+' – '+nf(R.K2[1],1)+'. Sugerencia: use valores mayores en poblaciones pequeñas, dentro del rango.');}
  return e;}

/* ==========================================================
   2. VENTANA
   ========================================================== */
function pintarQ_STAP(){
  var id="pane-caudal_STAP";
  var h='<div class="titulo"><h1>CAUDAL DE DISEÑO</h1><p>Demanda de agua de la población al final del período de diseño: dotación neta y bruta, caudales medio diario, máximo diario y máximo horario, y caudal de diseño de la planta de potabilización (Resolución 0330 de 2017).</p></div>'+CONV;
  h+='<div class="card"><div class="card-title">Método de ingreso del caudal</div><div class="row"><div class="campo"><label>Origen del caudal de diseño</label><select onchange="PRO.modoCaudal=this.value;guardarPro();pintarQ_STAP()"><option value="RAS"'+(PRO.modoCaudal!=="Manual"?' selected':'')+'>Calcular según la Resolución 0330 de 2017</option><option value="Manual"'+(PRO.modoCaudal==="Manual"?' selected':'')+'>Ingresar caudal manualmente</option></select></div></div>';
  if(PRO.modoCaudal==="Manual"){
    h+='<div class="row">'+campo("Caudal de diseño QD (m³/s)","caudalManualM3","number",'step="0.0001" min="0.000001"')+'</div><div class="acciones"><button class="btn btn-primary" style="width:auto;padding:0 22px" onclick="guardarCaudalManual_STAP()">GUARDAR CAUDAL</button></div></div>';
    if(Number(PRO.caudalManualM3)>0){PRO.Q={QD:Number(PRO.caudalManualM3)*1000,QDm3:Number(PRO.caudalManualM3),manual:true};guardarPro();actualizarEstados();h+='<div class="link-ok">Caudal manual adoptado: <b>'+nf(Number(PRO.caudalManualM3),5)+' m³/s</b> ('+nf(Number(PRO.caudalManualM3)*1000,2)+' L/s).</div>';}
    else{PRO.Q=null;h+='<div class="aviso">Ingrese un caudal mayor que cero en m³/s.</div>';}
    gid(id).innerHTML=h;return;}
  h+='</div>';
  if(!esPos(PRO.pobProy)){
    h+='<div class="aviso"><b>Falta la población de diseño.</b> El caudal se calcula con la población proyectada al final del período de diseño, que se adopta en Términos de referencia desde la ventana de proyección poblacional.'+
       '<br><button onclick="irVista(\'terminos_referencia_STAP\')">Ir a términos de referencia</button> <button onclick="irVista(\'proyeccion_poblacional_STAP\')">Ir a proyección poblacional</button></div>';
    PRO.Q=null;guardarPro();actualizarEstados();gid(id).innerHTML=h;return;}
  var af=DP_STAP.T.AFEC[PRO.factorAf]||["—",0,0];
  h+='<div class="link-ok">Población proyectada: <b>'+nf(PRO.pobProy,0)+' hab</b> ('+(PRO.metodoPob||"manual")+') · Nivel de complejidad <b>'+DP_STAP.nivelComplejidad(Number(PRO.pobProy))+'</b></div>';
  h+='<div class="card"><div class="card-title">Parámetros de cálculo</div><div class="card-sub">Se definen en Términos de referencia y pueden ajustarse aquí. Los cambios se guardan en el proyecto.</div>'+
     '<div class="row">'+selec("Factor de afectación","factorAf",Object.keys(DP_STAP.T.AFEC))+
     '<div class="campo"><label>Sentido / rango admisible</label><input value="'+af[0]+'  ('+nf(af[1],1)+' – '+nf(af[2],1)+')" readonly></div>'+
     campo("Coeficiente de afectación","coefAf","number",'step="0.01"')+campoPct("Pérdidas del sistema","pPerd").replace('placeholder="-"','placeholder="Ingrese un valor"')+'</div>'+
     '<div class="row">'+campo("Coeficiente de consumo máximo diario K1","K1","number",'step="0.01"')+campo("Coeficiente de consumo máximo horario K2","K2","number",'step="0.01"')+
     selec("Almacenamiento en las viviendas (tanques o albercas)","almacCasa",["Sí","No"])+'</div>'+
     '<div class="acciones"><button class="btn btn-primary" style="width:auto;padding:0 22px" onclick="recalcularCaudal_STAP()"></button><button class="btn-revision" onclick="revisionCaudal_STAP()">REVISIÓN DE ERRORES</button>'+
     '<button class="btn-sec" onclick="abrirTodo(\''+id+'\',true)">VER TODA LA MEMORIA DE CÁLCULO</button><button class="btn-sec" onclick="abrirTodo(\''+id+'\',false)">CONTRAER TODO</button></div></div>';
  var err=erroresCaudal_STAP();
  if(err.length){PRO.Q=null;guardarPro();actualizarEstados();h+=tarjetaErrores("Complete estos datos para calcular el caudal:",err);gid(id).innerHTML=h;return;}
  var c=calcularCaudal_STAP();PRO.Q=c;guardarPro();actualizarEstados();
  var fuera=c.coef<af[1]||c.coef>af[2];
  h+=rsKpis([
    {t:"Caudal medio diario Qmd",v:nf(c.Qmd,2),u:"L/s"},
    {t:"Caudal máximo diario QMD",v:nf(c.QMD,2),u:"L/s"},
    {t:"Caudal máximo horario QMH",v:nf(c.QMH,2),u:"L/s"},
    {t:"Caudal de diseño QD",v:nf(c.QD,2),u:"L/s",s:nf(c.QDm3,4)+" m³/s · "+(c.almac?"QD = QMD":"QD = QMH")}]);
  var t='<table class="res-table"><thead><tr><th></th><th>VARIABLE</th><th>VALOR</th><th>UNIDAD</th></tr></thead><tbody>';
  t+=seccion("DATOS INSERTADOS Y LEÍDOS");
  t+=filaDato("Factor de afectación",PRO.factorAf,"",0,"Insertado en Términos de referencia.");
  t+=filaDato("Porcentaje de pérdidas",c.pp*100,"%",1,"Insertado en Términos de referencia (no mayor al 25 %).");
  t+=filaDato("Coeficiente de consumo máximo diario (K1)",c.K1,"",2,"Insertado en Términos de referencia (1,2 – 1,4).");
  t+=filaDato("Coeficiente de consumo máximo horario (K2)",c.K2,"",2,"Insertado en Términos de referencia (1,2 – 1,8).");
  t+=filaDato("Almacenamiento en las viviendas",c.almac?"Sí":"No","",0,"Insertado en Términos de referencia.");
  t+=seccion("1. POBLACIÓN FUTURA Y NIVEL DE COMPLEJIDAD");
  t+=fila("Población futura (Pf)",c.P,"hab",0,"P<sub>f</sub> = población proyectada al año final","Método "+(PRO.metodoPob||"manual"),"Importada de la ventana de proyección poblacional y adoptada en Términos de referencia.");
  t+=fila("Nivel de complejidad",c.nivel,"",0,"Tabla A.3.1 — según la población de la zona urbana","P<sub>f</sub> = "+nf(c.P,0)+" hab → "+(c.P<=2500?"≤ 2 500":c.P<=12500?"2 501 – 12 500":c.P<=60000?"12 501 – 60 000":"> 60 000"),"RAS: Bajo ≤ 2 500 · Medio 2 501 – 12 500 · Medio Alto 12 501 – 60 000 · Alto > 60 000.");
  t+=seccion("2. DOTACIÓN NETA");
  t+=fila("Dotación neta máxima (DN máx)",c.Dmax,"L/hab·d",0,"Tabla — dotación neta máxima por nivel de complejidad","Nivel "+c.nivel+" → "+c.Dmax,"110 (Bajo) · 135 (Medio) · 145 (Medio Alto) · 155 (Alto) L/hab·d.");
  t+=fila("Coeficiente de afectación (Caf)",c.coef,"",2,"Factor: "+PRO.factorAf+" — sentido "+af[0],"Rango admisible "+nf(af[1],1)+" – "+nf(af[2],1),"Dato insertado por el diseñador.",fuera?"El coeficiente está fuera del rango admisible para el factor seleccionado.":"");
  t+=fila("Dotación neta de diseño (DN)",c.DN,"L/hab·d",2,"DN = DN<sub>máx</sub> × C<sub>af</sub>",nf(c.Dmax,0)+" × "+nf(c.coef,2),"Dotación neta afectada por el coeficiente.");
  t+=seccion("3. DOTACIÓN BRUTA");
  t+=fila("Dotación bruta (DB)",c.DB,"L/hab·d",2,"DB = DN / (1 − %P)",nf(c.DN,2)+" / (1 − "+nf(c.pp,3)+")","%P = porcentaje de pérdidas del sistema (no mayor al 25 %).");
  t+=seccion("4. CAUDALES MEDIO DIARIO, MÁXIMO DIARIO Y MÁXIMO HORARIO");
  t+=fila("Caudal medio diario (Qmd)",c.Qmd,"L/s",3,"Qmd = DB × P<sub>f</sub> / 86 400",nf(c.DB,2)+" × "+nf(c.P,0)+" / 86 400","86 400 = segundos en un día.");
  t+=fila("Caudal máximo diario (QMD)",c.QMD,"L/s",3,"QMD = Qmd × K1",nf(c.Qmd,3)+" × "+nf(c.K1,2),"K1 entre 1,2 y 1,4, mayor en poblaciones pequeñas.");
  t+=fila("Caudal máximo horario (QMH)",c.QMH,"L/s",3,"QMH = QMD × K2",nf(c.QMD,3)+" × "+nf(c.K2,2),"K2 entre 1,2 y 1,8, mayor en poblaciones pequeñas.");
  t+=seccion("5. CAUDAL DE DISEÑO (QD)");
  t+=fila("CAUDAL DE DISEÑO",c.QD,"L/s",3,c.almac?"QD = QMD (la población tiene almacenamiento en las viviendas)":"QD = QMH (la población no tiene almacenamiento en las viviendas)",c.almac?nf(c.QMD,3):nf(c.QMH,3),"Caudal con el que se dimensionan las unidades de la planta.","","final");
  t+=fila("CAUDAL DE DISEÑO",c.QDm3,"m³/s",5,"QD<sub>(m³/s)</sub> = QD<sub>(L/s)</sub> / 1000",nf(c.QD,3)+" / 1000","Valor que se transfiere a rejilla, aducción, desarenador, Parshall, floculador y sedimentador.","","final");
  t+='</tbody></table>';
  h+='<div class="card"><div class="card-title">Memoria de cálculo</div><div class="card-sub">Haga clic en cualquier fila para ver la fórmula, el reemplazo numérico y el origen del dato.</div>'+t+'</div>';
  gid(id).innerHTML=h;}

function guardarCaudalManual_STAP(){var q=Number(PRO.caudalManualM3);if(!(q>0)){abrirRevision("Caudal de diseño",["Ingrese un caudal mayor que cero en m³/s."]);return;}PRO.Q={QD:q*1000,QDm3:q,manual:true};guardarPro();actualizarEstados();pintarQ_STAP();}

/* ==========================================================
   3. REVISIÓN, AVISOS Y RECALCULAR
   ========================================================== */
function revisionCaudal_STAP(){
  var e=[];
  if(PRO.modoCaudal==='Manual'){if(!(Number(PRO.caudalManualM3)>0))e.push('Ingrese un caudal manual mayor que cero, expresado en m³/s.');}
  else e=erroresCaudal_STAP().concat(avisosParametrosCaudal_STAP());
  abrirRevision('Caudal de diseño',e);}
function recalcularCaudal_STAP(){
  var e=PRO.modoCaudal==="Manual"?[]:avisosParametrosCaudal_STAP();
  pintarQ_STAP();
  if(e.length)abrirAdvertencia('Advertencia — caudal de diseño',e);}

registrarMemoria({ins:["Población futura (Pf)"],sim:{"Nivel de complejidad":"Nivel"}});

/* ==========================================================
   4. REGISTRO DEL MÓDULO
   ========================================================== */
MODULOS.push({
  id:"caudal_STAP",
  titulo:"Caudal de diseño",
  descripcion:"Dotación neta y bruta, caudales Qmd, QMD y QMH, y caudal de diseño de la planta.",
  grupo:"proyecto", orden:4, icono:"q_STAP", iconoSvg:"<path d=\"M12 3s6 6.2 6 10.5A6 6 0 0 1 6 13.5C6 9.2 12 3 12 3z\"/><path d=\"M9.5 14a2.6 2.6 0 0 0 2.5 2.5\"/>",
  valores:{Q:null,factorAf:"",coefAf:"",pPerd:"",K1:"",K2:"",almacCasa:"",modoCaudal:"RAS",caudalManualM3:""},
  indicador:true, imprimible:true,
  normalizar:function(PRO){normFix("factorAf",Object.keys(DP_STAP.T.AFEC));normFix("almacCasa",["Sí","No"],"Sí");},
  completo:function(PRO){return !!PRO.Q;},
  pintar:pintarQ_STAP,
  recalcular:recalcularCaudal_STAP,
  errores:function(){return PRO.modoCaudal==="Manual"?[]:erroresCaudal_STAP();}
});
