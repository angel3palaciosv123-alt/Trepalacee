/* ==========================================================
   RSU · MOTOR DE CÁLCULO  (motor_rsu.js)
   Caracterización y proyección de residuos sólidos, en cadena y año por año:
     proyección poblacional → caracterización de la muestra → PPC → generación
     total y por tipo de residuo (masa y aporte de agua).
   Los módulos de RSU solo dibujan lo que calcula este motor. Todo sale de PRO
   (Términos de referencia y tabla de residuos) y de DP_RSU.
   Hoja de referencia: TABLA DINÁMICA CARACTERIZACIÓN 2022-2 (ver. 3.0).
   Las correcciones respecto a la hoja están en LEEME_RSU.txt.
   ========================================================== */

/* ==========================================================
   1. VALORES POR DEFECTO
   ========================================================== */
/* Residuos por defecto (hoja CARACTERIZACIÓN): n nombre · peso: peso bruto medido en campo (kg, lo ingresa
   el diseñador) · ap/org/pel: aprovechable, orgánico, peligroso (1/0) · hum: humedad típica (% en peso, tabla F.1.5). */
var RESIDUOS_DEF_RSU=[
  {n:"Residuos de comida mezclados",peso:"",ap:1,org:1,pel:0,hum:70},
  {n:"Papel",                       peso:"",ap:1,org:0,pel:0,hum:6},
  {n:"Cartón",                      peso:"",ap:1,org:0,pel:0,hum:5},
  {n:"Plásticos",                   peso:"",ap:1,org:0,pel:0,hum:2},
  {n:"Textiles",                    peso:"",ap:1,org:0,pel:0,hum:10},
  {n:"Goma",                        peso:"",ap:1,org:0,pel:0,hum:2},
  {n:"Cuero",                       peso:"",ap:1,org:0,pel:0,hum:10},
  {n:"Residuos de jardín",          peso:"",ap:1,org:1,pel:0,hum:60},
  {n:"Madera",                      peso:"",ap:1,org:1,pel:0,hum:20},
  {n:"Vidrio",                      peso:"",ap:1,org:0,pel:0,hum:2},
  {n:"Latas de hojalata",           peso:"",ap:1,org:0,pel:0,hum:3},
  {n:"Aluminio",                    peso:"",ap:1,org:0,pel:0,hum:2},
  {n:"Otros metales",               peso:"",ap:1,org:0,pel:0,hum:3},
  {n:"Suciedad, cenizas, etc.",     peso:"",ap:0,org:0,pel:0,hum:8},
  {n:"Cenizas",                     peso:"",ap:0,org:0,pel:0,hum:6},
  {n:"Residuos de comida (húmedos)",peso:"",ap:0,org:1,pel:0,hum:70},
  {n:"Tetrapack",                   peso:"",ap:1,org:0,pel:0,hum:5},
  {n:"Tapabocas",                   peso:"",ap:0,org:0,pel:1,hum:10},
  {n:"Plásticos de mecato",         peso:"",ap:1,org:0,pel:0,hum:2}];

/* ==========================================================
   2. LECTURA SEGURA DE PRO
   ========================================================== */
function rsuN(k,def){var v=Number(PRO[k]);return (PRO[k]===""||PRO[k]===null||PRO[k]===undefined||!isFinite(v))?(def===undefined?NaN:def):v;}

/* ==========================================================
   3. POBLACIÓN
   Igual que en STAR y RS: si la población de Términos de referencia es la del método adoptado
   (o está vacía y hay proyección) se usa la serie anual de la proyección; si se digitó otra
   población (manual) se usa ese valor en todos los años del período.
   ========================================================== */
function rsuProyFinal(){var f=moduloApi("proyeccion_poblacional_RSU").serieAnual;return typeof f==="function"?f():[];}
function rsuPobDeProyeccion(){
  var s=rsuProyFinal();if(!s.length)return false;
  return !esPos(PRO.rsuPobProy)||Math.round(Number(PRO.rsuPobProy))===Math.round(s[s.length-1].poblacion);}
function rsuOrigenPobTxt(){return rsuPobDeProyeccion()?"Método "+(PRO.rsuMetodo||"Geométrico"):"Manual";}
function rsuSerie(){
  var s=rsuProyFinal();
  if(rsuPobDeProyeccion())return s.map(function(r,i){return {t:i,anio:r.anio,pob:r.poblacion};});
  var a0=Number(PRO.anioIni),n=Number(PRO.duracion),P=Number(PRO.rsuPobProy),out=[];
  if(!(esPos(a0)&&esPos(n)&&esPos(P)))return [];
  for(var t=0;t<=n;t++)out.push({t:t,anio:a0+t,pob:Math.round(P)});
  return out;}

/* ==========================================================
   4. CARACTERIZACIÓN DE LA MUESTRA
   ========================================================== */
function rsuCaracterizacion(serie){
  var R=PRO.rsuResiduos||[], Pm=rsuN("rsuPesoMuestra"), Vm=rsuN("rsuVolMuestra"), e=rsuN("rsuError"), p=rsuN("rsuP"), q=1-p;
  var nc=rsuN("rsuConfianza"), Z=DP_RSU.zAlfa(nc);
  var anioE=esPos(PRO.rsuAnioEstudio)?Number(PRO.rsuAnioEstudio):(serie.length?serie[0].anio:NaN);
  var filaE=serie.filter(function(r){return r.anio===anioE;})[0]||serie[0]||null;
  var N=filaE?filaE.pob:NaN;
  /* Tamaño de muestra (población finita) y límites */
  var n=Math.floor(N*Z*Z*p*q/(e*e*(N-1)+Z*Z*p*q));
  var nmin=Math.floor(n-n*e), nmax=Math.ceil(n+n*e);
  var pers=rsuN("rsuPersonas"), hv=rsuN("rsuHabViv");
  var viv=Math.ceil(pers/hv), vmin=Math.floor(viv-viv*e), vmax=Math.ceil(viv+viv*e);
  /* Composición: peso bruto medido, humedad y peso neto por residuo */
  var filas=R.map(function(r){
    var b=Number(r.peso)||0, h=Number(r.hum)||0, hk=b*h/100;
    return {n:r.n,bruto:b,hum:h,humKg:hk,neto:b-hk,ap:!!Number(r.ap),org:!!Number(r.org),pel:!!Number(r.pel)};});
  var tot=function(fn){return filas.reduce(function(a,f){return a+(fn(f)||0);},0);};
  var sBruto=tot(function(f){return f.bruto;}), sHum=tot(function(f){return f.humKg;});
  filas.forEach(function(f){f.frac=sBruto>0?f.bruto/sBruto:0;f.fHum=f.bruto>0?f.humKg/f.bruto:NaN;f.fNeto=f.bruto>0?f.neto/f.bruto:NaN;});
  var cl=function(prop,val){return tot(function(f){return f[prop]===val?f.bruto:0;});};
  var cu=function(prop,val){return filas.filter(function(f){return f[prop]===val&&f.bruto>0;}).length;};
  /* PPC de la muestra */
  var hab=rsuN("rsuHabMuestra"), dias=rsuN("rsuDias");
  var ppc=Pm/(hab*dias);
  return {anioE:anioE,N:N,nc:nc,Z:Z,e:e,p:p,q:q,n:n,nmin:nmin,nmax:nmax,pers:pers,hv:hv,viv:viv,vmin:vmin,vmax:vmax,
    Pm:Pm,Vm:Vm,rhoM:Pm/Vm,filas:filas,sBruto:sBruto,sHum:sHum,sNeto:sBruto-sHum,humP:sBruto>0?sHum/sBruto:NaN,
    cuadra:Math.abs(sBruto-Pm)<0.01,hab:hab,dias:dias,ppc:ppc,
    clas:{ap:cl("ap",true),noap:cl("ap",false),org:cl("org",true),inorg:cl("org",false),pel:cl("pel",true),nopel:cl("pel",false)},
    tipos:{ap:cu("ap",true),noap:cu("ap",false),org:cu("org",true),inorg:cu("org",false),pel:cu("pel",true),nopel:cu("pel",false)}};}

/* ==========================================================
   5. PROYECCIÓN DE LA GENERACIÓN (total y por residuo)
   Generación diaria G = P × PPC (kg/día); por residuo G_i = G × fracción medida en la muestra;
   aporte de agua del residuo = G_i × humedad_i / 100 (kg/día) / 1 000 (kg/m³) → m³/día.
   ========================================================== */
function rsuProyeccion(serie,C){
  var aG=0,aW=0;
  var G=serie.map(function(r){
    var Gd=r.pob*C.ppc, Ga=Gd*365, Wd=Gd*C.humP/1000, Wa=Wd*365;
    aG+=Ga;aW+=Wa;
    return {t:r.t,anio:r.anio,pob:r.pob,Gd:Gd,Ga:Ga,Gac:aG,Wd:Wd,Wa:Wa,Wac:aW};});
  var R=C.filas.map(function(f){
    var a1=0,a2=0;
    return {n:f.n,frac:f.frac,hum:f.hum,ap:f.ap,org:f.org,pel:f.pel,anios:G.map(function(g){
      var d=g.Gd*f.frac, w=d*f.hum/100/1000;
      a1+=d*365;a2+=w*365;
      return {t:g.t,anio:g.anio,pob:g.pob,d:d,a:d*365,ac:a1,wd:w,wa:w*365,wac:a2};})};});
  /* Generación por clase (aprovechable, orgánico, peligroso) */
  var clase=function(prop){return G.map(function(g,j){return R.reduce(function(a,r){return a+(r[prop]?r.anios[j].d:0);},0);});};
  return {G:G,R:R,ap:clase("ap"),org:clase("org"),pel:clase("pel")};}

/* ==========================================================
   6. CÁLCULO COMPLETO Y AÑO DE LA MEMORIA
   ========================================================== */
function rsuTodo(){
  var s=rsuSerie();
  if(!s.length)return {ok:false};
  var C=rsuCaracterizacion(s);
  var P=(isFinite(C.ppc)&&C.ppc>0&&C.sBruto>0)?rsuProyeccion(s,C):null;
  return {ok:true,serie:s,C:C,P:P,nivel:DP_RSU.nivelComplejidad(s[s.length-1].pob)};}
function rsuAnioMemo(D){
  var a=Number(PRO.rsuAnioMemo);
  return D.serie.some(function(r){return r.anio===a;})?a:D.serie[D.serie.length-1].anio;}
