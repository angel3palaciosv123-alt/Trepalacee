/* ==========================================================
   RSU · PPC Y PROYECCIÓN DE RESIDUOS  (proyeccion_residuos.js)
   Producción per cápita de la muestra y proyección año a año de la generación de
   residuos sólidos (diaria, anual y acumulada) y del aporte de agua, en total, por
   clase y por tipo de residuo.
   Hoja de referencia: PPC Y PROYECCIÓN DE RS. Cálculos en motor_rsu.js (rsuProyeccion).
   ========================================================== */

/* ==========================================================
   1. VALIDACIÓN
   ========================================================== */
function faltaProyRes_RSU(){
  var e=[];
  if(!esPos(PRO.rsuPesoMuestra)||!esPos(PRO.rsuHabMuestra)||!esPos(PRO.rsuDias))e.push("Faltan el peso total de la muestra, los habitantes de la muestra o los días de generación (Términos de referencia).");
  return e;}
function erroresProyRes_RSU(){
  return faltaProyRes_RSU().concat(erroresCarac_RSU().length?["La caracterización tiene datos por completar o corregir (pesos por residuo, humedad o parámetros del muestreo)."]:[]);}
var COLORES_RSU=["#16A34A","#0EA5E9","#F59E0B","#8B5CF6","#EF4444","#14B8A6","#94A3B8"];

/* ==========================================================
   2. TABLAS CON FILTROS
   ========================================================== */
/* 2.1 Generación total y por clase */
RS_TABLAS.gen_RSU=function(){
  var D=rsuTodo();if(!D.ok||!D.P)return null;
  var F=rsFiltroEstado("gen_RSU",{grupo:"Todo"}),g=F.grupo,P=D.P;
  var cols=[{k:"anio",t:"Año",fmt:function(v){return String(v);}},{k:"pob",t:"Población",u:"hab",d:0}];
  if(g==="Todo"||g==="Masa")cols=cols.concat([{k:"Gd",t:"Generación diaria",u:"kg/día",d:2},{k:"GaT",t:"Generación anual",u:"ton/año",d:2,tot:"sum"},{k:"GacT",t:"Generación acumulada",u:"ton",d:2,tot:"last"}]);
  if(g==="Todo"||g==="Aporte de agua")cols=cols.concat([{k:"Wd",t:"Aporte de agua diario",u:"m³/día",d:3},{k:"Wa",t:"Aporte de agua anual",u:"m³/año",d:2,tot:"sum"},{k:"Wac",t:"Aporte de agua acumulado",u:"m³",d:2,tot:"last"}]);
  if(g==="Por clase")cols=cols.concat([{k:"ap",t:"Aprovechable",u:"kg/día",d:2},{k:"noap",t:"No aprovechable",u:"kg/día",d:2},{k:"org",t:"Orgánico",u:"kg/día",d:2},{k:"inorg",t:"Inorgánico",u:"kg/día",d:2},{k:"pel",t:"Peligroso",u:"kg/día",d:2}]);
  return {titulo:"Proyección de la generación de residuos sólidos",sub:"Generación diaria G = P × PPC (PPC = "+rsF(D.C.ppc,3)+" kg/hab·día). Aporte de agua = G × w / 1 000, con la humedad ponderada de la caracterización (w = "+rsF(D.C.humP*100,2)+" %).",
    controles:'<div class="rs-f"><label>Mostrar</label><select onchange="rsFiltro(\'gen_RSU\',\'grupo\',this.value)">'+["Todo","Masa","Aporte de agua","Por clase"].map(function(o){return '<option'+(o===g?' selected':'')+'>'+o+'</option>';}).join("")+'</select></div>',
    columnas:cols,csv:"Proyeccion_residuos_RSU",
    filas:P.G.map(function(r,j){return Object.assign({},r,{GaT:r.Ga/1000,GacT:r.Gac/1000,ap:P.ap[j],noap:r.Gd-P.ap[j],org:P.org[j],inorg:r.Gd-P.org[j],pel:P.pel[j]});})};};

/* 2.2 Proyección por tipo de residuo */
RS_TABLAS.res_RSU=function(){
  var D=rsuTodo();if(!D.ok||!D.P)return null;
  var R=D.P.R,F=rsFiltroEstado("res_RSU",{res:0}),i=Math.min(Math.max(0,Number(F.res)||0),R.length-1),r=R[i];
  var ops=R.map(function(x,k){return '<option value="'+k+'"'+(k===i?' selected':'')+'>'+esc(x.n)+'</option>';}).join("");
  return {titulo:"Proyección por tipo de residuo",
    sub:"Generación del residuo = generación total × representatividad medida ("+rsF(r.frac*100,2)+" %). Aporte de agua = generación × humedad ("+rsF(r.hum,1)+" %) / 1 000.",
    controles:'<div class="rs-f grande"><label>Tipo de residuo</label><select onchange="rsFiltro(\'res_RSU\',\'res\',Number(this.value))">'+ops+'</select></div>',
    columnas:[{k:"anio",t:"Año",fmt:function(v){return String(v);}},{k:"pob",t:"Población",u:"hab",d:0},
      {k:"d",t:"Generación diaria",u:"kg/día",d:2},{k:"aT",t:"Generación anual",u:"ton/año",d:3,tot:"sum"},{k:"acT",t:"Generación acumulada",u:"ton",d:3,tot:"last"},
      {k:"wd",t:"Aporte de agua diario",u:"m³/día",d:4},{k:"wa",t:"Aporte de agua anual",u:"m³/año",d:3,tot:"sum"},{k:"wac",t:"Aporte de agua acumulado",u:"m³",d:3,tot:"last"}],
    csv:"Proyeccion_"+String(r.n).replace(/[^\wáéíóúñÁÉÍÓÚÑ]+/g,"_")+"_RSU",
    filas:r.anios.map(function(y){return Object.assign({},y,{aT:y.a/1000,acT:y.ac/1000});})};};

/* ==========================================================
   3. VENTANA
   ========================================================== */
function pintarProyRes_RSU(){
  var id="proyeccion_residuos_RSU",D=rsuTodo();
  var h='<div class="titulo"><h1>PPC Y PROYECCIÓN DE RESIDUOS SÓLIDOS</h1><p>Producción per cápita obtenida con la muestra y proyección de la generación diaria, anual y acumulada de residuos sólidos y de su aporte de agua, en total, por clase y por tipo de residuo, para cada año del período de proyección.</p></div>'+CONV;
  if(!D.ok){gid("pane-"+id).innerHTML=h+rsuFaltaProy();return;}
  var err=erroresProyRes_RSU();
  if(err.length||!D.P){var f=faltaProyRes_RSU();gid("pane-"+id).innerHTML=h+(f.length?rsFalta(f,"terminos_referencia_RSU","Ir a términos de referencia"):rsFalta(["La caracterización tiene datos por completar o corregir."],"caracterizacion_RSU","Ir a caracterización"))+rsAcciones(id,"revisionProyRes_RSU()");return;}
  var C=D.C,P=D.P,G=P.G,a=G[0],z=G[G.length-1],niv=D.nivel,rg=DP_RSU.T.PPC[niv],fuera=C.ppc<rg[0]||C.ppc>rg[1];
  var fAp=C.sBruto>0?C.clas.ap/C.sBruto:NaN;
  h+='<div class="link-ok">PPC del proyecto <b>'+nf(C.ppc,3)+' kg/hab·día</b> · Población: '+rsuOrigenPobTxt()+' · Nivel de complejidad: <b>'+niv+'</b></div>';
  h+=rsKpis([
    {t:"Producción per cápita",v:rsF(C.ppc,3),u:"kg/hab·día",s:"Tabla F.1.1 ("+niv+"): "+nf(rg[0],2)+" – "+nf(rg[1],2),est:fuera?"adv":"ok"},
    {t:"Generación diaria "+z.anio,v:rsF(z.Gd/1000,2),u:"ton/día",s:"En "+a.anio+": "+rsF(a.Gd/1000,2)+" ton/día"},
    {t:"Generación acumulada",v:rsF(z.Gac/1000,0),u:"ton",s:a.anio+" – "+z.anio},
    {t:"Aporte de agua acumulado",v:rsF(z.Wac,0),u:"m³",s:"Humedad ponderada: "+rsF(C.humP*100,2)+" %"},
    {t:"Fracción aprovechable",v:rsF(fAp*100,1),u:"%",s:rsF(z.Gd*fAp/1000,2)+" ton/día en "+z.anio}]);

  /* Gráfico: generación anual por los residuos de mayor peso */
  var orden=P.R.map(function(r,k){return k;}).sort(function(x,y){return P.R[y].frac-P.R[x].frac;});
  var top=orden.slice(0,6).filter(function(k){return P.R[k].frac>0;}),resto=orden.filter(function(k){return top.indexOf(k)<0;});
  var series=top.map(function(k,c){return {nombre:P.R[k].n,color:COLORES_RSU[c],valores:P.R[k].anios.map(function(y){return y.a/1000;})};});
  if(resto.some(function(k){return P.R[k].frac>0;}))series.push({nombre:"Otros residuos",color:COLORES_RSU[6],valores:G.map(function(g,j){return resto.reduce(function(s,k){return s+P.R[k].anios[j].a/1000;},0);})});
  h+='<div class="card"><div class="card-title">Generación anual por tipo de residuo</div><div class="card-sub">Barras apiladas en ton/año con los seis residuos de mayor representatividad.</div>'+rsGrafico(G.map(function(g){return g.anio;}),series,{uY:"ton/año"})+'</div>';
  h+=rsTabla("gen_RSU");
  h+=rsTabla("res_RSU");

  /* Memoria */
  var am=rsuAnioMemo(D),j=G.map(function(g){return g.anio;}).indexOf(am),g=G[j<0?G.length-1:j];
  h+='<div class="card"><div class="card-title">Parámetros de cálculo</div><div class="card-sub">La memoria de cálculo se presenta para el año seleccionado.</div><div class="row">'+rsuSelAnio(D)+'</div>'+rsAcciones(id,"revisionProyRes_RSU()")+'</div>';
  var m='<table class="res-table"><thead><tr><th></th><th>VARIABLE</th><th>VALOR</th><th>UNIDAD</th></tr></thead><tbody>';
  m+=seccion("1. PRODUCCIÓN PER CÁPITA");
  m+=filaDato("Peso total de la muestra (P<sub>m</sub>)",C.Pm,"kg",2,"Términos de referencia.");
  m+=filaDato("Habitantes de la muestra (H)",C.hab,"hab",0,"Términos de referencia.");
  m+=filaDato("Días de generación y almacenamiento (d)",C.dias,"días",0,"Términos de referencia.");
  m+=fila("Producción per cápita (PPC)",C.ppc,"kg/hab·día",4,"PPC = P<sub>m</sub> / (H × d)",nf(C.Pm,2)+" / ("+nf(C.hab,0)+" × "+nf(C.dias,0)+")",fuera?"Fuera del rango de la tabla F.1.1 para el nivel "+niv+" ("+nf(rg[0],2)+" – "+nf(rg[1],2)+").":"Dentro del rango de la tabla F.1.1 para el nivel "+niv+".","","final");
  m+=seccion("2. GENERACIÓN — AÑO "+g.anio+" (AÑO N° "+g.t+")");
  m+=fila("Población",g.pob,"hab",0,"P<sub>"+g.anio+"</sub>",rsuOrigenPobTxt(),"Importada de Proyección poblacional.");
  m+=fila("Generación diaria (G<sub>d</sub>)",g.Gd,"kg/día",2,"G<sub>d</sub> = P × PPC",nf(g.pob,0)+" × "+nf(C.ppc,4),"","","final");
  m+=fila("Generación anual (G<sub>a</sub>)",g.Ga,"kg/año",0,"G<sub>a</sub> = G<sub>d</sub> × 365",nf(g.Gd,2)+" × 365");
  m+=fila("Generación anual acumulada",g.Gac,"kg",0,"Σ G<sub>a</sub> desde "+a.anio,"—");
  m+=fila("Aporte de agua diario (W<sub>d</sub>)",g.Wd,"m³/día",4,"W<sub>d</sub> = G<sub>d</sub> × w / 1 000",nf(g.Gd,2)+" × "+nf(C.humP,4)+" / 1 000","w = humedad ponderada (Caracterización); 1 000 kg/m³ = densidad del agua.");
  m+=fila("Aporte de agua anual",g.Wa,"m³/año",2,"W<sub>a</sub> = W<sub>d</sub> × 365",nf(g.Wd,4)+" × 365");
  m+=fila("Aporte de agua acumulado",g.Wac,"m³",2,"Σ W<sub>a</sub> desde "+a.anio,"—");
  m+=seccion("3. GENERACIÓN POR TIPO DE RESIDUO — AÑO "+g.anio);
  P.R.forEach(function(r){var y=r.anios[j<0?G.length-1:j];if(!(r.frac>0))return;
    m+=fila(esc(r.n),y.d,"kg/día",2,"G<sub>i</sub> = G<sub>d</sub> × f<sub>i</sub> · W<sub>i</sub> = G<sub>i</sub> × h<sub>i</sub> / 1 000",nf(g.Gd,2)+" × "+nf(r.frac,4)+" = "+nf(y.d,2)+" kg/día · aporte de agua = "+nf(y.d,2)+" × "+nf(r.hum,1)+" % / 1 000 = "+nf(y.wd,4)+" m³/día","f<sub>i</sub> = peso del residuo / Σ pesos de la muestra (Caracterización).");});
  m+='</tbody></table>';
  h+='<div class="card"><div class="card-title">Memoria de cálculo</div>'+m+'</div>';
  gid("pane-"+id).innerHTML=h;}

/* ==========================================================
   4. REVISIÓN, AVISOS Y RECALCULAR
   ========================================================== */
function avisosProyRes_RSU(){
  var D=rsuTodo();if(!D.ok||!D.P)return [];
  var rg=DP_RSU.T.PPC[D.nivel],p=D.C.ppc;
  return (p<rg[0]||p>rg[1])?["La PPC calculada con la muestra ("+nf(p,3)+" kg/hab·día) está fuera del rango de la tabla F.1.1 para el nivel "+D.nivel+" ("+nf(rg[0],2)+" – "+nf(rg[1],2)+")."]:[];}
function revisionProyRes_RSU(){abrirRevision("PPC y proyección de residuos",erroresProyRes_RSU().concat(avisosProyRes_RSU()));}

/* ==========================================================
   5. REGISTRO DEL MÓDULO
   ========================================================== */
MODULOS.push({
  id:"proyeccion_residuos_RSU",
  titulo:"PPC y proyección de residuos",
  descripcion:"PPC de la muestra y generación anual de residuos y aporte de agua, total y por tipo.",
  grupo:"residuos", orden:6, icono:"pres_RSU",
  iconoSvg:"<path d=\"M5 7h14l-1.5 13h-11z\"/><path d=\"M9 7V4h6v3\"/><path d=\"M9 16l2-2 2 1.5 3-3.5\"/>",
  valores:{},
  indicador:true, imprimible:true,
  normalizar:function(PRO){},
  completo:function(PRO){return rsuSerie().length>0&&erroresProyRes_RSU().length===0;},
  pintar:pintarProyRes_RSU,
  recalcular:function(){rsRecalcular(pintarProyRes_RSU,function(){return [];},"PPC y proyección de residuos");},
  errores:function(){return erroresProyRes_RSU().concat(avisosProyRes_RSU());}
});
