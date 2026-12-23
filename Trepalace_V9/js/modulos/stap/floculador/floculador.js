/* ==========================================================
   STAP · FLOCULADOR HIDRÁULICO DE TABIQUES  (floculador.js)
   Clase No. 6 (flujo horizontal) y Clase No. 7 (flujo vertical), Ing. Lino Torregroza.
   Las secciones (zonas con gradientes decrecientes) vienen de los ensayos de jarras:
   velocidad V (m/s), tiempo de retención T (min) y, en flujo vertical, gradiente G (s⁻¹).
   Se guardan en PRO.floSec y se editan con el lápiz (tabla de solo lectura).
   Requiere: PRO.Q (caudal_STAP), DP_STAP (tablas_ptap.js), tr_floculador.js, floculador_svg.js
   ========================================================== */

var G_STAP=9.81;
function seccionVacia_STAP(){return {V:"",T:"",G:""};}

/* ==========================================================
   1. CÁLCULO
   ========================================================== */
function calcularFloculador_STAP(){
  var ver=PRO.floTipo==="Flujo vertical";
  var Nu=Math.max(1,Math.round(Number(PRO.floNu)||1)),QD=Number(PRO.Q.QDm3),Q=QD/Nu;
  var nu=DP_STAP.nu(PRO.floT),n=DP_STAP.T.N_TABIQUE[PRO.floMat],e=Number(PRO.floEsp);
  var Ht=Number(PRO.floHt),Lt=Number(PRO.floLt),bl=Number(PRO.floBL),J=Ht-bl;
  var S=(PRO.floSec||[]).map(function(s){return {V:Number(s.V),T:Number(s.T),G:Number(s.G)};});
  var R={ver:ver,Nu:Nu,QD:QD,Q:Q,QLs:Q*1000,nu:nu,n:n,e:e,Ht:Ht,Lt:Lt,bl:bl,J:J,sec:[]};
  if(!ver){
    var k=Number(PRO.floK);R.k=k;
    S.forEach(function(s,i){
      var c={i:i,V:s.V,T:s.T,Ts:s.T*60};
      c.L=s.V*s.T*60;                       // longitud del canal de floculación
      c.A=Q/s.V;                            // área transversal del canal
      c.b=c.A/J;                            // espacio entre tabiques (ancho del canal)
      c.E=1.5*c.b;                          // espacio entre tabique y pared (giro)
      c.Vg=Q/(c.E*J);                       // velocidad en el giro
      c.B=Lt+c.E;                           // ancho útil de la zona
      c.Mc=c.L/c.B;c.M=Math.max(1,Math.round(c.Mc));   // número de tramos del canal (entero)
      c.N=c.M-1;                            // número de tabiques
      c.P=c.N*e+c.M*c.b;                    // largo de la zona en el sentido del flujo general
      c.h1=k*c.N*s.V*s.V/(2*G_STAP);        // giros
      c.Rh=c.b*J/(c.b+2*J);                 // radio hidráulico del canal
      c.h2=Math.pow(n*s.V/Math.pow(c.Rh,2/3),2)*c.L;   // fricción en los tramos rectos
      c.H=c.h1+c.h2;
      c.S=c.H/c.P*100;                      // pendiente del fondo (%)
      c.G=Math.sqrt(G_STAP*c.H/(nu*c.Ts));  // gradiente de mezcla
      c.GV=n*Math.sqrt(G_STAP/nu)*Math.pow(s.V,1.5)/Math.pow(c.Rh,2/3);  // gradiente por la velocidad (verificación)
      c.GT=c.G*c.Ts;
      R.sec.push(c);});
    R.B=Math.max.apply(null,R.sec.map(function(c){return c.B;}).concat([0]));
  }else{
    var h1=Number(PRO.floH1),f=Number(PRO.floF),Cd=0.71;R.h1=h1;R.f=f;R.Cd=Cd;
    S.forEach(function(s,i){
      var c={i:i,V:s.V,T:s.T,Ts:s.T*60,Gd:s.G};
      c.H=s.G*s.G*nu*c.Ts/G_STAP;           // pérdida total de la zona
      c.Mc=s.V*c.Ts/J;c.M=Math.max(2,Math.round(c.Mc));  // compartimientos (entero)
      c.N=c.M-1;                            // tabiques
      c.hf=c.H/c.N;                         // pérdida por tabique
      c.h2=h1-c.hf;                         // pérdida en los pasos superiores
      c.r=c.h2/h1;c.alfa=DP_STAP.alfa(c.r); // coeficiente de sumergencia
      c.q=1.84*c.alfa*Math.pow(h1,1.5);     // gasto unitario por metro de vertedero
      c.Bc=Q/c.q;                           // ancho calculado de la zona
      R.sec.push(c);});
    /* ancho único de la unidad: el de la zona 1 (por razones constructivas) */
    R.B=R.sec.length?R.sec[0].Bc:NaN;
    R.sec.forEach(function(c){
      c.B=R.B;
      c.E=Q/(R.B*c.V);                      // espacio entre tabiques
      c.A=Q/Math.sqrt(Cd*Cd*2*G_STAP*c.hf); // área de los pasos inferiores
      c.a=c.A/R.B;                          // altura del paso inferior
      c.Vp=Q/c.A;                           // velocidad en el paso inferior
      c.Rhp=c.a*R.B/(2*(c.a+R.B));          // radio hidráulico del paso
      c.Gp=Math.sqrt(f*Math.pow(c.Vp,3)/(8*c.Rhp*nu));  // gradiente en el paso
      c.L=c.M*c.E+c.N*e;                    // largo de la zona
      c.S=c.H/c.L*100;                      // pendiente
      c.G=c.Gd;c.GT=c.G*c.Ts;});
  }
  R.Ttot=R.sec.reduce(function(a,c){return a+c.T;},0);
  R.Htot=R.sec.reduce(function(a,c){return a+c.H;},0);
  R.Ltot=R.sec.reduce(function(a,c){return a+(ver?c.L:c.P);},0);
  R.Ncamp=R.sec.reduce(function(a,c){return a+c.GT;},0);
  R.Ntab=R.sec.reduce(function(a,c){return a+c.N;},0);
  return R;}

/* Datos que faltan para calcular */
function faltaFloculador_STAP(){
  var e=[];
  if(!PRO.Q)e.push("Falta el caudal de diseño (ventana Caudal de diseño).");
  if(!trFloCompleto_STAP(PRO))e.push("Complete los parámetros del floculador en Términos de referencia (tipo, unidades, temperatura, material, tabiques y borde libre).");
  var S=PRO.floSec||[];
  if(S.length<2)e.push("Defina al menos 2 secciones con gradientes distintos (tabla de secciones).");
  return e;}

/* Errores de los datos de las secciones (bloquean) */
function erroresFloculador_STAP(){
  var e=[],ver=PRO.floTipo==="Flujo vertical";
  (PRO.floSec||[]).forEach(function(s,i){var lb="Sección "+(i+1)+": ";
    if(!(Number(s.V)>0))e.push(lb+"la velocidad debe ser mayor que cero.");
    if(!(Number(s.T)>0))e.push(lb+"el tiempo de retención debe ser mayor que cero.");
    if(ver&&!(Number(s.G)>0))e.push(lb+"el gradiente de mezcla debe ser mayor que cero (flujo vertical).");});
  if(PRO.floHt!==""&&PRO.floBL!==""&&!(Number(PRO.floHt)-Number(PRO.floBL)>0))e.push("El alto del tabique debe ser mayor que el borde libre.");
  return e;}

/* Verificaciones de resultados (no bloquean: se ven en la memoria y en la revisión) */
function avisosResultadosFloculador_STAP(R){
  var e=[],C=R.ver?DP_STAP.T.FLOC_V:DP_STAP.T.FLOC_H,rg=function(v,a){return v>=a[0]-1e-9&&v<=a[1]+1e-9;};
  if(R.sec.length<C.SEC[0]||R.sec.length>C.SEC[1])e.push("Número de secciones = "+R.sec.length+": se recomiendan entre "+C.SEC[0]+" y "+C.SEC[1]+" secciones con gradientes diferentes.");
  if(!rg(R.Ttot,C.T))e.push("Tiempo de retención total = "+nf(R.Ttot,1)+" min, fuera del rango "+C.T[0]+" – "+C.T[1]+" min.");
  if(!rg(R.Ncamp,C.CAMP))e.push("Número de Camp = "+nf(R.Ncamp,0)+", fuera del rango 20 000 – 150 000.");
  R.sec.forEach(function(c){var lb="Sección "+(c.i+1)+": ";
    if(!rg(c.V,C.V))e.push(lb+"V = "+nf(c.V,2)+" m/s fuera del rango "+nf(C.V[0],2)+" – "+nf(C.V[1],2)+" m/s.");
    if(!rg(c.G,C.G))e.push(lb+"G = "+nf(c.G,1)+" s⁻¹ fuera del rango "+C.G[0]+" – "+C.G[1]+" s⁻¹.");
    if(!R.ver&&c.Vg>DP_STAP.T.FLOC_H.VG+1e-9)e.push(lb+"velocidad en los giros Vg = "+nf(c.Vg,3)+" m/s mayor que 0,15 m/s.");
    if(R.ver&&!(c.r>=0&&c.r<1))e.push(lb+"h2/h1 = "+nf(c.r,3)+" fuera de la tabla de sumergencia (0 – 0,99): revise h1 o el número de compartimientos.");});
  for(var i=1;i<R.sec.length;i++)if(R.sec[i].G>R.sec[i-1].G+1e-9)e.push("Sección "+(i+1)+": el gradiente ("+nf(R.sec[i].G,1)+" s⁻¹) debe ser menor que el de la sección anterior ("+nf(R.sec[i-1].G,1)+" s⁻¹).");
  return e;}

/* ==========================================================
   2. TABLA DE SECCIONES (solo lectura) Y EDITOR CON LÁPIZ
   ========================================================== */
function tablaSecciones_STAP(){
  var S=PRO.floSec||[],ver=PRO.floTipo==="Flujo vertical";
  var h='<div class="card"><div class="card-title">Secciones del floculador (ensayos de jarras)</div>'+
    '<div class="card-sub">Cada fila es una sección o zona con su propio gradiente, en orden decreciente desde la entrada. Use el lápiz para editar sus datos y “+ Agregar sección” para crear una nueva. '+(ver?'En flujo vertical se ingresa la velocidad entre tabiques, el tiempo de retención y el gradiente de mezcla de cada sección.':'En flujo horizontal se ingresa la velocidad entre tabiques y el tiempo de retención; el gradiente se calcula.')+'</div>'+
    '<div class="rs-tscroll libre"><table class="rs-table"><thead><tr><th>#</th><th>Editar</th><th>Velocidad entre tabiques V<small>(m/s)</small></th><th>Tiempo de retención T<small>(min)</small></th>'+(ver?'<th>Gradiente de mezcla G<small>(s⁻¹)</small></th>':'')+'</tr></thead><tbody>';
  S.forEach(function(s,i){
    h+='<tr><td>'+(i+1)+'</td><td><button type="button" class="ihs-lapiz" title="Editar sección '+(i+1)+'" aria-label="Editar sección '+(i+1)+'" onclick="floEditarSeccion_STAP('+i+')">'+ico('manual')+'</button></td>'+
      '<td>'+rsF(Number(s.V),2)+'</td><td>'+rsF(Number(s.T),1)+'</td>'+(ver?'<td>'+rsF(Number(s.G),1)+'</td>':'')+'</tr>';});
  if(!S.length)h+='<tr><td colspan="'+(ver?5:4)+'" style="text-align:center;color:var(--gris);padding:18px">Sin secciones. Use “+ Agregar sección”.</td></tr>';
  h+='</tbody></table></div><div class="rs-bar-acc"><button type="button" class="btn-sec" onclick="floEditarSeccion_STAP(-1)">+ Agregar sección</button>'+
    '<button type="button" class="btn-sec" onclick="floEliminarSecciones_STAP()">Eliminar sección</button></div></div>';
  return h;}

function floEditarSeccion_STAP(i){
  var s=i>=0?(PRO.floSec||[])[i]:seccionVacia_STAP();if(!s)return;
  var ver=PRO.floTipo==="Flujo vertical",v=function(x){return x===undefined||x===null?"":String(x).replace(".",",");};
  var inp=function(id,lbl,val){return '<div class="campo"><label>'+lbl+'</label><input id="floE-'+id+'" type="text" autocomplete="off" inputmode="decimal" value="'+esc(val)+'" placeholder="Ingrese un valor"></div>';};
  var c='<div class="ihs-editor"><div class="rsu-grupo">Resultados de los ensayos de jarras</div><div class="row">'+
    inp("V","Velocidad entre tabiques V (m/s)",v(s.V))+inp("T","Tiempo de retención T (min)",v(s.T))+(ver?inp("G","Gradiente de mezcla G (s⁻¹)",v(s.G)):'')+'</div>'+
    '<div class="aviso" id="floE-err" style="display:none"></div>'+
    '<div class="ihs-editor-acc"><button type="button" class="btn-sec" onclick="cerrarRevision()">Cancelar</button><button type="button" class="ihs-guardar" onclick="floGuardarSeccion_STAP('+i+')">'+(i>=0?'Guardar cambios':'Agregar sección')+'</button></div></div>';
  uiRevision('ok','manual',i>=0?'Editar sección '+(i+1):'Agregar sección',i>=0?'Modifique los valores de la sección y guarde.':'Ingrese los datos de la nueva sección (los gradientes deben ir de mayor a menor).',c);
  var x=gid("floE-V");if(x)x.focus();
  document.querySelectorAll('.ihs-editor input').forEach(function(el){el.addEventListener('keydown',function(ev){if(ev.key==='Enter'){ev.preventDefault();floGuardarSeccion_STAP(i);}});});}

function floGuardarSeccion_STAP(i){
  var ver=PRO.floTipo==="Flujo vertical",num=function(id){var el=gid("floE-"+id);if(!el)return "";var t=String(el.value).trim().replace(/\s/g,"").replace(",",".");return t===""?"":Number(t);};
  var s={V:num("V"),T:num("T"),G:ver?num("G"):""},e=[];
  if(!(s.V>0))e.push("La velocidad debe ser un número mayor que cero.");
  if(!(s.T>0))e.push("El tiempo de retención debe ser un número mayor que cero.");
  if(ver&&!(s.G>0))e.push("El gradiente de mezcla debe ser un número mayor que cero.");
  if(e.length){var b=gid("floE-err");b.innerHTML='<b>Revise los datos.</b> '+e.join(" ");b.style.display="";return;}
  if(!ver&&i>=0&&PRO.floSec[i])s.G=PRO.floSec[i].G;
  PRO.floSec=PRO.floSec||[];
  if(i>=0)PRO.floSec[i]=s;else PRO.floSec.push(s);
  guardarPro();cerrarRevision();actualizarEstados();autoEjecutar();
  uiToast(i>=0?"Sección "+(i+1)+" actualizada":"Sección "+PRO.floSec.length+" agregada");}

function floEliminarSecciones_STAP(){
  rsEliminarFilas("floSec","Eliminar secciones","Marque las secciones del floculador que desea eliminar.",
    function(s,i){return "Sección "+(i+1)+" · V = "+rsF(Number(s.V),2)+" m/s · T = "+rsF(Number(s.T),1)+" min"+(PRO.floTipo==="Flujo vertical"?" · G = "+rsF(Number(s.G),1)+" s⁻¹":"");});}

/* Tarjetas para adoptar el tipo de floculador con un clic */
function floElegirTipo_STAP(t){PRO.floTipo=t;guardarPro();actualizarEstados();autoEjecutar();}
function floTarjetasTipo_STAP(){
  var q=PRO.Q?Number(PRO.Q.QD)/(Number(PRO.floNu)||1):null,sug=q===null?"":q<=50?"Flujo horizontal":"Flujo vertical";
  var op=function(t,txt){var on=PRO.floTipo===t;
    return '<div class="campo" style="cursor:pointer'+(on?';border:2px solid var(--verde,#16A34A);box-shadow:0 0 0 3px rgba(22,163,74,.15)':'')+'" onclick="floElegirTipo_STAP(\''+t+'\')"><label>'+t.toUpperCase()+(sug===t?' · SUGERIDO':'')+'</label>'+
      '<div style="font-size:12px;color:var(--gris);line-height:1.45">'+txt+'</div><div style="font-size:10.5px;color:var(--verde-oscuro);margin-top:4px">'+(on?'Adoptado':'Clic para adoptar')+'</div></div>';};
  return '<div class="card"><div class="card-title">Tipo de floculador</div><div class="card-sub">'+(q!==null?'Caudal por unidad: <b>'+nf(q,2)+' L/s</b>. ':'')+'Se sugiere flujo horizontal hasta 50 L/s y flujo vertical de 50 a 1 000 L/s.</div><div class="row">'+
    op("Flujo horizontal","Tabiques que obligan al agua a recorrer canales en zigzag “va y viene”. Profundidad 1,0 – 2,0 m; V = 0,15 – 0,60 m/s; G = 20 – 60 s⁻¹.")+
    op("Flujo vertical","Tabiques que obligan al agua a subir y bajar (“sube y baja”). Profundidad 2,0 – 4,0 m; V = 0,15 – 0,80 m/s; G = 20 – 90 s⁻¹.")+'</div></div>';}

/* ==========================================================
   3. VENTANA
   ========================================================== */
function pintarFloculador_STAP(){
  var id="pane-floculador_STAP",ver=PRO.floTipo==="Flujo vertical";
  var h='<div class="titulo"><h1>FLOCULADOR HIDRÁULICO DE TABIQUES</h1><p>Mezcla lenta con gradientes decrecientes por secciones: longitud de los canales, número de tabiques, pérdidas de carga, pendiente del fondo, gradientes de mezcla y número de Camp (flujo horizontal y flujo vertical).</p></div>'+CONV;
  if(!PRO.Q){h+='<div class="aviso"><b>Falta el caudal de diseño.</b> Calcule primero la ventana <i>Caudal de diseño</i>.<br><button onclick="irVista(\'caudal_STAP\')">Ir a caudal de diseño</button></div>';gid(id).innerHTML=h;return;}
  h+=floTarjetasTipo_STAP();
  if(!PRO.floTipo){gid(id).innerHTML=h;return;}
  h+=tablaSecciones_STAP();
  var falta=faltaFloculador_STAP(),err=erroresFloculador_STAP();
  h+='<div class="card"><div class="card-title">Revisión</div><div class="acciones"><button class="btn-revision" onclick="revisionFloculador_STAP()">REVISIÓN DE ERRORES</button>'+
     '<button class="btn-sec" onclick="abrirTodo(\''+id+'\',true)">VER TODA LA MEMORIA DE CÁLCULO</button><button class="btn-sec" onclick="abrirTodo(\''+id+'\',false)">CONTRAER TODO</button>'+
     '<button class="btn-sec" onclick="irVista(\'terminos_referencia_STAP\')">PARÁMETROS EN TÉRMINOS DE REFERENCIA</button></div></div>';
  if(falta.length){h+=rsFalta(falta,"terminos_referencia_STAP","Ir a términos de referencia");gid(id).innerHTML=h;return;}
  if(err.length){h+=tarjetaErrores("Revise los datos de las secciones:",err);gid(id).innerHTML=h;return;}
  var R=calcularFloculador_STAP();PRO.FLO={B:R.B,Ltot:R.Ltot,Htot:R.Htot,J:R.J,Nu:R.Nu,tipo:PRO.floTipo};guardarPro();actualizarEstados();
  var av=avisosResultadosFloculador_STAP(R);
  h+='<div class="link-ok">Caudal de diseño <b>'+nf(R.QD*1000,2)+' L/s</b> · '+R.Nu+' unidad'+(R.Nu>1?'es':'')+' de <b>'+nf(R.QLs,2)+' L/s</b> · ν = '+R.nu.toExponential(3).replace(".",",")+' m²/s · n = '+nf(R.n,3)+' · J = '+nf(R.J,2)+' m</div>';
  h+=rsKpis([
    {t:"Tiempo de retención total",v:nf(R.Ttot,1),u:"min",s:R.sec.length+" secciones"},
    {t:"Pérdida de carga total",v:nf(R.Htot,3),u:"m"},
    {t:"Número de Camp",v:nf(R.Ncamp,0),u:"",s:"G·T (20 000 – 150 000)"},
    {t:ver?"Ancho de la unidad B":"Ancho útil máximo B",v:nf(R.B,2),u:"m",s:nf(R.Ntab,0)+" tabiques · largo "+nf(R.Ltot,2)+" m"}]);
  if(av.length)h+='<div class="aviso"><b>Verificaciones fuera de rango.</b><ul style="margin:6px 0 0 18px">'+av.map(function(x){return '<li>'+esc(x)+'</li>';}).join("")+'</ul></div>';
  h+='<div class="card"><div class="card-title">Esquemas del floculador</div><div class="card-sub">Ilustraciones con las medidas calculadas de una unidad. El cuadro de cada esquema lista solo las medidas acotadas en el dibujo.</div>'+
     floEsquemas_STAP(R)+barraExportar_STAR('floculador_STAP')+'</div>';
  h+=floTablaResumen_STAP(R)+floMemoria_STAP(R);
  gid(id).innerHTML=h;}

/* Tabla resumen por sección */
function floTablaResumen_STAP(R){
  var cols=R.ver?
    [["V","V","m/s",2],["T","T","min",1],["G","G","s⁻¹",1],["H","H","m",3],["M","M","und",0],["N","N","und",0],["hf","hf","m",3],["h2","h2","m",3],["alfa","α","",3],["q","q","m³/s·m",4],["Bc","B calc.","m",2],["E","E","m",3],["A","A pasos","m²",4],["a","a","m",3],["Vp","Vp","m/s",3],["Gp","G pasos","s⁻¹",1],["L","L zona","m",2],["S","S","%",2]]:
    [["V","V","m/s",2],["T","T","min",1],["L","L","m",2],["A","A","m²",4],["b","b","m",3],["E","E","m",3],["Vg","Vg","m/s",3],["B","B","m",2],["M","M","und",0],["N","N","und",0],["P","P","m",2],["h1","h1","m",4],["Rh","Rh","m",4],["h2","h2","m",4],["H","H","m",4],["S","S","%",2],["G","G","s⁻¹",1],["GT","G·T","",0]];
  var h='<div class="card"><div class="card-title">Resultados por sección</div><div class="card-sub">'+(R.ver?'B calc. = Q/q de cada zona; la unidad se construye con el ancho de la zona 1 (B = '+nf(R.B,2)+' m) y en las demás zonas se varía el espacio entre tabiques E para conservar las velocidades y los gradientes de diseño.':'M se redondea al entero más cercano; la pendiente del fondo es igual a la pérdida de carga de cada zona.')+'</div>'+
    '<div class="rs-tscroll libre"><table class="rs-table"><thead><tr><th>Sección</th>'+cols.map(function(c){return '<th>'+c[1]+(c[2]?'<small>('+c[2]+')</small>':'')+'</th>';}).join("")+'</tr></thead><tbody>';
  R.sec.forEach(function(c){h+='<tr><td><b>'+(c.i+1)+'</b></td>'+cols.map(function(k){return '<td>'+rsF(c[k[0]],k[3])+'</td>';}).join("")+'</tr>';});
  h+='<tr><td><b>Total</b></td>'+cols.map(function(k){var v=k[0]==="T"?R.Ttot:k[0]==="H"?R.Htot:k[0]==="N"?R.Ntab:k[0]==="GT"?R.Ncamp:(k[0]===(R.ver?"L":"P"))?R.Ltot:null;return '<td>'+(v===null?'':'<b>'+rsF(v,k[3])+'</b>')+'</td>';}).join("")+'</tr>';
  return h+'</tbody></table></div></div>';}

/* Memoria de cálculo de todas las secciones */
function floMemoria_STAP(R){
  var t='<table class="res-table"><thead><tr><th></th><th>VARIABLE</th><th>VALOR</th><th>UNIDAD</th></tr></thead><tbody>';
  t+=seccion("DATOS GENERALES");
  t+=filaDato("Tipo de floculador",PRO.floTipo,"",0,"Adoptado en el módulo o en Términos de referencia.");
  t+=fila("Caudal por unidad (Q)",R.Q,"m³/s",5,"Q = QD / N<sub>u</sub>",nf(R.QD,5)+" / "+R.Nu,"QD de la ventana Caudal de diseño; N<sub>u</sub> = número de unidades en paralelo.");
  t+=fila("Viscosidad cinemática (ν)",R.nu*1e6,"×10⁻⁶ m²/s",3,"Tabla de viscosidad del agua","T = "+nf(Number(PRO.floT),1)+" °C (interpolación lineal)","Datos preliminares.");
  t+=fila("Profundidad útil (J)",R.J,"m",2,"J = alto del tabique − bl",nf(R.Ht,2)+" − "+nf(R.bl,2),"Alto del tabique comercial y borde libre de Términos de referencia.");
  if(!R.ver){
    t+=filaDato("Coeficiente de Manning de los tabiques (n)",R.n,"",3,"Según el material: "+PRO.floMat+".");
    t+=filaDato("Coeficiente de pérdidas en los giros (k)",R.k,"",2,"Generalmente cercano a 3 (Cordón & Samayoa).");
    R.sec.forEach(function(c){var s="S"+(c.i+1)+" · ";
      t+=seccion("SECCIÓN "+(c.i+1)+" — V = "+nf(c.V,2)+" m/s · T = "+nf(c.T,1)+" min");
      t+=fila(s+"Longitud del canal (L)",c.L,"m",2,"L = V · T · 60",nf(c.V,2)+" × "+nf(c.T,1)+" × 60","Longitud total de recorrido de la sección.");
      t+=fila(s+"Área transversal del canal (A)",c.A,"m²",4,"A = Q / V",nf(R.Q,5)+" / "+nf(c.V,2),"");
      t+=fila(s+"Espacio entre tabiques (b)",c.b,"m",3,"b = A / J",nf(c.A,4)+" / "+nf(R.J,2),"Ancho de cada canal.");
      t+=fila(s+"Espacio entre tabique y pared (E)",c.E,"m",3,"E = 1,5 · b","1,5 × "+nf(c.b,3),"Paso del giro al final de cada tabique.");
      t+=fila(s+"Velocidad en el giro (Vg)",c.Vg,"m/s",3,"Vg = Q / (E · J)",nf(R.Q,5)+" / ("+nf(c.E,3)+" × "+nf(R.J,2)+")","Debe ser menor o igual a 0,15 m/s.",c.Vg>0.15?"La velocidad en el giro supera 0,15 m/s.":"");
      t+=fila(s+"Ancho útil (B)",c.B,"m",2,"B = largo del tabique + E",nf(R.Lt,2)+" + "+nf(c.E,3),"");
      t+=fila(s+"Número de tramos del canal (M)",c.M,"und",0,"M = L / B (entero)",nf(c.L,2)+" / "+nf(c.B,2)+" = "+nf(c.Mc,2)+" → "+c.M,"Se redondea al entero más cercano.");
      t+=fila(s+"Número de tabiques (N)",c.N,"und",0,"N = M − 1",c.M+" − 1","");
      t+=fila(s+"Largo de la sección (P)",c.P,"m",2,"P = N · e + M · b",c.N+" × "+nf(R.e,3)+" + "+c.M+" × "+nf(c.b,3),"Largo en el sentido general del flujo.");
      t+=fila(s+"Pérdida en los giros (h1)",c.h1,"m",4,"h1 = k · N · V² / 2g",nf(R.k,2)+" × "+c.N+" × "+nf(c.V,2)+"² / (2 × 9,81)","Cambios de sección, giros y turbulencias.");
      t+=fila(s+"Radio hidráulico (Rh)",c.Rh,"m",4,"Rh = b · J / (b + 2J)",nf(c.b,3)+" × "+nf(R.J,2)+" / ("+nf(c.b,3)+" + 2 × "+nf(R.J,2)+")","");
      t+=fila(s+"Pérdida por fricción (h2)",c.h2,"m",5,"h2 = (n · V / Rh<sup>2/3</sup>)² · L","("+nf(R.n,3)+" × "+nf(c.V,2)+" / "+nf(c.Rh,4)+"<sup>2/3</sup>)² × "+nf(c.L,2),"Fricción en los tramos rectos.");
      t+=fila(s+"Pérdida total (H)",c.H,"m",4,"H = h1 + h2",nf(c.h1,4)+" + "+nf(c.h2,5),"");
      t+=fila(s+"Pendiente del fondo (S)",c.S,"%",2,"S = H / P × 100",nf(c.H,4)+" / "+nf(c.P,2)+" × 100","La pendiente del fondo es igual a la pérdida de carga.");
      t+=fila(s+"Gradiente de mezcla (G)",c.G,"s⁻¹",1,"G = √(g · H / (ν · T))","√(9,81 × "+nf(c.H,4)+" / ("+(R.nu).toExponential(3).replace(".",",")+" × "+nf(c.Ts,0)+"))","Verificación con la velocidad: G = n·√(g/ν)·V<sup>3/2</sup>/Rh<sup>2/3</sup> = "+nf(c.GV,1)+" s⁻¹.",(c.G<20||c.G>60)?"G fuera del rango 20 – 60 s⁻¹.":"");
      t+=fila(s+"G · T",c.GT,"",0,"G · T",nf(c.G,1)+" × "+nf(c.Ts,0),"");});
  }else{
    t+=filaDato("Sumergencia de los tabiques (h1)",R.h1,"m",2,"Asignada por el diseñador (0,30 – 0,60 m).");
    t+=filaDato("Factor de fricción en los pasos (f)",R.f,"",2,"0,04 en ventanas angulosas; 0,03 en orificios redondeados.");
    t+=filaDato("Coeficiente de descarga (Cd)",R.Cd,"",2,"Clase No. 7.");
    R.sec.forEach(function(c){var s="S"+(c.i+1)+" · ";
      t+=seccion("SECCIÓN "+(c.i+1)+" — V = "+nf(c.V,2)+" m/s · T = "+nf(c.T,1)+" min · G = "+nf(c.Gd,1)+" s⁻¹");
      t+=fila(s+"Pérdida total (H)",c.H,"m",4,"H = G² · ν · T / g",nf(c.Gd,1)+"² × "+R.nu.toExponential(3).replace(".",",")+" × "+nf(c.Ts,0)+" / 9,81","");
      t+=fila(s+"Número de compartimientos (M)",c.M,"und",0,"M = V · T / J (entero)",nf(c.V,2)+" × "+nf(c.Ts,0)+" / "+nf(R.J,2)+" = "+nf(c.Mc,2)+" → "+c.M,"Se redondea al entero más cercano.");
      t+=fila(s+"Número de tabiques (N)",c.N,"und",0,"N = M − 1",c.M+" − 1","");
      t+=fila(s+"Pérdida por tabique (hf)",c.hf,"m",4,"hf = H / N",nf(c.H,4)+" / "+c.N,"");
      t+=fila(s+"Pérdida en los pasos superiores (h2)",c.h2,"m",4,"h2 = h1 − hf",nf(R.h1,2)+" − "+nf(c.hf,4),"");
      t+=fila(s+"Coeficiente de sumergencia (α)",c.alfa,"",3,"Tabla de α para h2/h1","h2/h1 = "+nf(c.r,3),"Interpolación lineal en la tabla de Datos preliminares.",!(c.r>=0&&c.r<1)?"h2/h1 fuera de la tabla.":"");
      t+=fila(s+"Gasto unitario (q)",c.q,"m³/s·m",4,"q = 1,84 · α · h1<sup>3/2</sup>","1,84 × "+nf(c.alfa,3)+" × "+nf(R.h1,2)+"<sup>3/2</sup>","Caudal por metro de vertedero sobre la corona del tabique.");
      t+=fila(s+"Ancho calculado (B)",c.Bc,"m",3,"B = Q / q",nf(R.Q,5)+" / "+nf(c.q,4),c.i===0?"Ancho que se adopta para toda la unidad.":"Se adopta el ancho de la zona 1 (B = "+nf(R.B,3)+" m).");
      t+=fila(s+"Espacio entre tabiques (E)",c.E,"m",3,"E = Q / (B · V)",nf(R.Q,5)+" / ("+nf(R.B,3)+" × "+nf(c.V,2)+")","Con el ancho adoptado B.");
      t+=fila(s+"Área de los pasos inferiores (A)",c.A,"m²",4,"A = Q / √(Cd² · 2g · hf)",nf(R.Q,5)+" / √("+nf(R.Cd,2)+"² × 2 × 9,81 × "+nf(c.hf,4)+")","");
      t+=fila(s+"Altura del paso inferior (a)",c.a,"m",3,"a = A / B",nf(c.A,4)+" / "+nf(R.B,3),"");
      t+=fila(s+"Velocidad en el paso inferior (Vp)",c.Vp,"m/s",3,"Vp = Q / A",nf(R.Q,5)+" / "+nf(c.A,4),"");
      t+=fila(s+"Gradiente en los pasos (Gp)",c.Gp,"s⁻¹",1,"G = √(f · Vp³ / (8 · Rh · ν))","Rh = a·B/(2(a+B)) = "+nf(c.Rhp,4)+" m","Debe evitarse que rompa el floc formado.");
      t+=fila(s+"Largo de la zona (L)",c.L,"m",2,"L = M · E + N · e",c.M+" × "+nf(c.E,3)+" + "+c.N+" × "+nf(R.e,3),"");
      t+=fila(s+"Pendiente (S)",c.S,"%",2,"S = H / L × 100",nf(c.H,4)+" / "+nf(c.L,2)+" × 100","Pendiente del fondo recomendada 1 – 2 %.");
      t+=fila(s+"G · T",c.GT,"",0,"G · T",nf(c.Gd,1)+" × "+nf(c.Ts,0),"");});
  }
  t+=seccion("RESUMEN DEL FLOCULADOR");
  t+=fila("Tiempo de retención total",R.Ttot,"min",1,"T = Σ T<sub>i</sub>",R.sec.map(function(c){return nf(c.T,1);}).join(" + "),"Rango: "+(R.ver?"20 – 40":"10 – 40")+" min.");
  t+=fila("Pérdida de carga total",R.Htot,"m",3,"H = Σ H<sub>i</sub>",R.sec.map(function(c){return nf(c.H,3);}).join(" + "),"Los floculadores hidráulicos pierden entre 0,20 y 1,20 m.");
  t+=fila("Número de Camp (N Camp)",R.Ncamp,"",0,"N<sub>Camp</sub> = Σ G · T",R.sec.map(function(c){return nf(c.GT,0);}).join(" + "),"Rango 20 000 – 150 000.","", "final");
  t+='</tbody></table>';
  return '<div class="card"><div class="card-title">Memoria de cálculo</div><div class="card-sub">Haga clic en cualquier fila para ver la fórmula, el reemplazo numérico y el origen del dato.</div>'+t+'</div>';}

/* ==========================================================
   4. REVISIÓN Y RECALCULAR
   ========================================================== */
function revisionFloculador_STAP(){
  var e=faltaFloculador_STAP().concat(erroresFloculador_STAP()).concat(avisosParametrosFloculador_STAP());
  if(!e.length){try{e=avisosResultadosFloculador_STAP(calcularFloculador_STAP());}catch(_){}}
  abrirRevision("Floculador",e);}
function recalcularFloculador_STAP(){pintarFloculador_STAP();}

/* ==========================================================
   5. REGISTRO DEL MÓDULO
   ========================================================== */
MODULOS.push({
  id:"floculador_STAP",
  titulo:"Floculador",
  descripcion:"Floculador hidráulico de tabiques de flujo horizontal o vertical: secciones, tabiques, pérdidas, gradientes y número de Camp.",
  grupo:"tratamiento", orden:10, icono:"flo_STAP",
  iconoSvg:"<path d=\"M4 5v14M9 3v12M14 9v12M19 3v12\"/><path d=\"M4 19h5M9 3h5M14 21h5\"/>",
  valores:{floTipo:"",floNu:"",floT:"",floMat:"",floEsp:"",floHt:"",floLt:"",floBL:"",floK:"",floH1:"",floF:"",floSec:[],FLO:null},
  indicador:true, imprimible:true,
  normalizar:function(PRO){if(!Array.isArray(PRO.floSec))PRO.floSec=[];if(FLO_TIPOS_STAP.indexOf(PRO.floTipo)<0)PRO.floTipo="";},
  completo:function(PRO){if(!PRO.Q||faltaFloculador_STAP().length||erroresFloculador_STAP().length)return false;return true;},
  pintar:pintarFloculador_STAP,
  recalcular:recalcularFloculador_STAP,
  errores:function(){return erroresFloculador_STAP();}
});
