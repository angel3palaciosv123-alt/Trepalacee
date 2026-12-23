/* ==========================================================
   IHS · AGUA RESIDUAL — MOTOR DE CÁLCULO DE LA RED DE DESAGÜES  (motor_residual.js)
   Réplica de la hoja "Diseño del sistema de la red de desagüe" (Santa Rosalía, 1.ª etapa):
     nodos (coordenadas y cota del terreno) → tramos (punto inicial y final, longitud, cotas de batea)
     → unidades de descarga acumuladas → caudal máximo probable Q = 0,1163·UD^0,6875 (L/s)
     → diámetro mínimo (velocidad de diseño) → diámetro nominal e interior (lista PAVCO)
     → velocidad a tubo lleno (Manning) → ángulo, área y lámina de flujo crítico (Yc) y de flujo
     uniforme (Yn) en tubería parcialmente llena → verificación Yn ≤ 0,75·D.
   Los ángulos que en la hoja se iteran a mano (hoja ITERACIONES) aquí se resuelven por bisección.
   Las diferencias con la hoja están en js/modulos/ihs/LEEME_IHS.txt (notas para el equipo).
   Todo sale de PRO y de DP_IHSR (tablas_residual.js).
   ========================================================== */

/* ==========================================================
   1. ESTRUCTURAS VACÍAS Y LECTURA SEGURA
   ========================================================== */
function nodoVacioR_IHS(){return {id:"",tipo:"",x:"",y:"",z:""};}
function tramoVacioR_IHS(){return {ramal:"",ini:"",fin:"",L:"",zi:"",zf:"",pf:"",ud:"",dn:""};}
function ihsRNum(v){if(v===""||v===null||v===undefined)return NaN;var n=Number(String(v).replace(",","."));return isFinite(n)?n:NaN;}
function ihsRUDviv(){return (PRO.ihsRAparatos||[]).reduce(function(s,a){return s+(ihsRNum(a.n)||0)*(ihsRNum(a.ud)||0);},0);}
function ihsRn(){var m=DP_IHSR.T.MANNING[PRO.ihsRMat];return m===undefined?NaN:m;}
function ihsREsVivienda(tipo){return /TRAMPA|VIVIENDA|CASA/i.test(String(tipo||""));}

/* ==========================================================
   2. HIDRÁULICA DE LA SECCIÓN CIRCULAR PARCIALMENTE LLENA
   θ = ángulo central (rad) que subtiende la lámina de agua.
   A = (D²/8)(θ − sen θ) · P = D·θ/2 · T = D·sen(θ/2) · y = (D/2)(1 − cos(θ/2))
   ========================================================== */
function ihsRSec(D,th){var A=D*D/8*(th-Math.sin(th)),P=D*th/2;return {A:A,P:P,R:A/P,T:D*Math.sin(th/2),y:D/2*(1-Math.cos(th/2))};}
/* Caudal de flujo uniforme (m³/s) para un ángulo θ */
function ihsRQman(D,th,n,S){var s=ihsRSec(D,th);return s.A*Math.pow(s.R,2/3)*Math.sqrt(S)/n;}
/* Caudal en flujo crítico (m³/s) para un ángulo θ: Q = √(g·A³/T) */
function ihsRQcri(D,th){var s=ihsRSec(D,th);return Math.sqrt(9.81*Math.pow(s.A,3)/s.T);}
function ihsRBisec(f,a,b,obj){
  var fa=f(a)-obj,fb=f(b)-obj;if(!(fa<=0&&fb>=0))return NaN;
  for(var k=0;k<80;k++){var m=(a+b)/2,fm=f(m)-obj;if(fm<0)a=m;else b=m;}
  return (a+b)/2;}
var IHSR_THMAX=5.2786;  // ángulo de caudal máximo en flujo uniforme (y ≈ 0,938 D)

/* ==========================================================
   3. MOTOR: TOPOLOGÍA, ACUMULACIÓN Y CÁLCULO TRAMO A TRAMO
   ========================================================== */
function ihsRTodo(){
  var N=PRO.ihsRNodos||[],T=PRO.ihsRTramos||[],e=[],av=[],nodos={},n=ihsRn(),Vd=ihsRNum(PRO.ihsRVd),pIni=ihsRNum(PRO.ihsRProfIni),UDv=ihsRUDviv();
  var R={ok:false,e:e,av:av,nodos:nodos,tramos:[],n:n,Vd:Vd,UDviv:UDv};
  /* parámetros */
  if(!(n>0))e.push("Seleccione el material de la tubería (coeficiente de Manning) en Términos de referencia.");
  if(!(Vd>0))e.push("Falta la velocidad de diseño para el diámetro mínimo en Términos de referencia.");
  if(!(pIni>=0))e.push("Falta la profundidad de la batea a la salida de las trampas de grasas en Términos de referencia.");
  if(!(UDv>0))e.push("Defina los aparatos sanitarios de la vivienda tipo y sus unidades de descarga (módulo Unidades de descarga).");
  /* nodos */
  N.forEach(function(d,i){var id=ihsTxt(d.id);if(!id){e.push("Nodo "+(i+1)+": falta el identificador.");return;}
    if(nodos[id]){e.push("El nodo «"+id+"» está repetido en la tabla de nodos.");return;}
    nodos[id]={id:id,tipo:d.tipo||"",x:ihsRNum(d.x),y:ihsRNum(d.y),z:ihsRNum(d.z),ent:[],sal:[]};});
  if(!T.length)e.push("La tabla de tramos está vacía.");
  var info=T.map(function(t,i){
    var c={i:i,ramal:String(t.ramal===undefined?"":t.ramal),ini:ihsTxt(t.ini),fin:ihsTxt(t.fin),Lm:ihsRNum(t.L),zim:ihsRNum(t.zi),zfm:ihsRNum(t.zf),pf:ihsRNum(t.pf),udm:ihsRNum(t.ud),dnm:ihsRNum(t.dn)};
    var lb="Tramo "+(i+1)+" ("+c.ini+" – "+c.fin+")";c.lb=lb;
    if(!c.ini||!c.fin){e.push("Tramo "+(i+1)+": falta el punto inicial o el punto final.");return c;}
    if(c.ini===c.fin)e.push(lb+": el punto inicial y el final no pueden ser iguales.");
    if(!nodos[c.ini])e.push(lb+": el nodo inicial «"+c.ini+"» no está en la tabla de nodos.");
    if(!nodos[c.fin])e.push(lb+": el nodo final «"+c.fin+"» no está en la tabla de nodos.");
    if(nodos[c.ini])nodos[c.ini].sal.push(c);
    if(nodos[c.fin])nodos[c.fin].ent.push(c);
    return c;});
  Object.keys(nodos).forEach(function(k){var d=nodos[k];if(d.sal.length>1)av.push("Del nodo «"+k+"» salen "+d.sal.length+" tramos ("+d.sal.map(function(c){return c.ini+" – "+c.fin;}).join(", ")+"): en una red de desagüe cada nodo descarga por un solo tramo. Revise si el identificador está repetido; mientras tanto, las unidades de descarga del nodo se llevan a cada tramo de salida.");});
  if(e.length){R.e=e;return R;}
  /* orden aguas abajo (Kahn) */
  var pend={},cola=[],orden=[];
  info.forEach(function(c){pend[c.i]=nodos[c.ini].ent.length;if(!pend[c.i])cola.push(c);});
  while(cola.length){var c=cola.shift();orden.push(c);nodos[c.fin].sal.forEach(function(sig){pend[sig.i]--;if(pend[sig.i]===0)cola.push(sig);});}
  if(orden.length<info.length){e.push("La red tiene tramos en ciclo (un recorrido vuelve a un nodo aguas arriba). Revise los puntos inicial y final.");return R;}
  /* cálculo tramo a tramo, de aguas arriba hacia aguas abajo */
  orden.forEach(function(c){
    var ni=nodos[c.ini],nf=nodos[c.fin],lb=c.lb;
    c.tipoIni=ni.tipo;c.tipoFin=nf.tipo;c.zTi=ni.z;c.zTf=nf.z;
    c.cabecera=!ni.ent.length;
    /* longitud */
    c.Ld=isFinite(ni.x)&&isFinite(ni.y)&&isFinite(nf.x)&&isFinite(nf.y)?Math.hypot(nf.x-ni.x,nf.y-ni.y):NaN;
    c.L=c.Lm>0?c.Lm:c.Ld;c.Lorigen=c.Lm>0?"ingresada":"coordenadas";
    if(!(c.L>0))e.push(lb+": falta la longitud (ingrésela o complete las coordenadas de los dos nodos).");
    if(c.Lm>0&&c.Ld>0&&Math.abs(c.Lm-c.Ld)>Math.max(0.5,0.05*c.Ld))av.push(lb+": la longitud ingresada ("+nf2R(c.Lm)+" m) difiere de la distancia entre coordenadas ("+nf2R(c.Ld)+" m).");
    if(!isFinite(c.zTi)||!isFinite(c.zTf))e.push(lb+": falta la cota del terreno de uno de sus nodos.");
    /* unidades de descarga acumuladas */
    if(c.udm>0){c.UD=c.udm;c.UDorigen="manual";}
    else if(c.cabecera){if(ihsREsVivienda(ni.tipo)){c.UD=UDv;c.UDorigen="vivienda";}else{c.UD=NaN;e.push(lb+": inicia en un nodo que no es trampa de grasas y no recibe tramos; ingrese sus unidades de descarga.");}}
    else{c.UD=ni.ent.reduce(function(s,a){return s+(a.UD||0);},0);c.UDorigen="acumulada";}
    /* cotas de batea */
    if(isFinite(c.zim)){c.zi=c.zim;c.ziOrigen="ingresada";}
    else if(c.cabecera){c.zi=c.zTi-pIni;c.ziOrigen="trampa";}
    else{c.zi=Math.min.apply(null,ni.ent.map(function(a){return a.zf;}));c.ziOrigen="llegada";}
    if(isFinite(c.zfm)){c.zf=c.zfm;c.zfOrigen="cota";}
    else if(c.pf>=0){c.zf=c.zTf-c.pf;c.zfOrigen="profundidad";}
    else{c.zf=NaN;e.push(lb+": falta la cota de batea final o la profundidad final de la tubería.");}
    c.dTi=c.zTi-c.zi;c.dTf=c.zTf-c.zf;
    c.Sterr=(c.zTi-c.zTf)/c.L;c.S=(c.zi-c.zf)/c.L;c.dz=c.zi-c.zf;
    if(c.L>0&&isFinite(c.S)&&!(c.S>0))e.push(lb+": la tubería no desciende (pendiente "+nf2R(c.S*100)+" %). La cota de batea final debe ser menor que la inicial.");
    /* caudal y diámetro */
    c.Q=Math.ceil(0.1163*Math.pow(c.UD,0.6875)*1e4-1e-9)/1e4;   // L/s (redondeo hacia arriba a 4 decimales, como la hoja)
    c.Dmin=Math.sqrt(4*c.Q/1000/(Math.PI*Vd))/0.0254;           // pulgadas
    var dIn=ni.ent.reduce(function(m,a){return Math.max(m,a.Dn||0);},0);c.Dllega=dIn;
    var Dcalc=DP_IHSR.nominalPara(c.Dmin);
    if(c.dnm>0){c.Dn=c.dnm;c.DnOrigen="adoptado";}
    else{c.Dn=Math.max(Dcalc||0,dIn);c.DnOrigen=dIn>(Dcalc||0)?"continuidad":"calculado";}
    if(!c.Dn)e.push(lb+": el diámetro mínimo ("+nf2R(c.Dmin)+"\") supera la lista de diámetros; ingrese el diámetro adoptado.");
    if(c.dnm>0&&c.dnm<dIn)av.push(lb+": el diámetro adoptado ("+DP_IHSR.fracc(c.dnm)+"\") es menor que el de un tramo que llega ("+DP_IHSR.fracc(dIn)+"\").");
    var tub=DP_IHSR.tubo(c.Dn);c.D=tub?tub[2]:NaN;c.Dfr=tub?tub[1]:"";
    if(c.Dn&&!tub)e.push(lb+": el diámetro "+c.Dn+"\" no está en la lista de tuberías.");
    if(!(c.D>0&&c.S>0&&n>0&&c.Q>0))return;
    /* tubo lleno */
    c.Vll=Math.pow(c.D/4,2/3)*Math.sqrt(c.S)/n;c.Qll=c.Vll*Math.PI*c.D*c.D/4*1000;
    var q=c.Q/1000;
    /* flujo uniforme */
    var Qmax=ihsRQman(c.D,IHSR_THMAX,n,c.S);
    if(q>Qmax){c.lleno=true;av.push(lb+": el caudal ("+nf4R(c.Q)+" L/s) supera la capacidad de la tubería de "+c.Dfr+"\" con S = "+nf2R(c.S*100)+" %. Aumente el diámetro o la pendiente.");}
    else{c.thn=ihsRBisec(function(t){return ihsRQman(c.D,t,n,c.S);},1e-6,IHSR_THMAX,q);var sn=ihsRSec(c.D,c.thn);
      c.An=sn.A;c.Pn=sn.P;c.Rhn=sn.R;c.Yn=sn.y;c.Vn=q/sn.A;c.Tn=sn.T;c.Fr=c.Vn/Math.sqrt(9.81*sn.A/sn.T);}
    /* flujo crítico */
    c.thc=ihsRBisec(function(t){return ihsRQcri(c.D,t);},1e-6,2*Math.PI-1e-6,q);var sc=ihsRSec(c.D,c.thc);
    c.Ac=sc.A;c.Tc=sc.T;c.Yc=sc.y;
    c.Y75=0.75*c.D;
    c.regimen=c.Yn===undefined?"—":c.Yn<c.Yc?"Supercrítico":c.Yn>c.Yc?"Subcrítico":"Crítico";
    if(c.Yn>c.Y75+1e-9)av.push(lb+": la lámina de agua Yn = "+nf4R(c.Yn)+" m supera 0,75·D = "+nf4R(c.Y75)+" m.");});
  R.tramos=info;R.orden=orden;
  R.salidas=Object.keys(nodos).filter(function(k){return nodos[k].ent.length&&!nodos[k].sal.length;});
  R.ok=!e.length;R.e=e;R.av=av;
  /* cantidades: tubería por diámetro y accesorios por tipo de nodo */
  var dia={};info.forEach(function(c){if(c.Dn&&c.L>0){dia[c.Dn]=dia[c.Dn]||{Dn:c.Dn,fr:c.Dfr,L:0,n:0};dia[c.Dn].L+=c.L;dia[c.Dn].n++;}});
  var Lt=ihsRNum(PRO.ihsRLtubo)>0?ihsRNum(PRO.ihsRLtubo):6;
  R.tuberia=Object.keys(dia).map(Number).sort(function(a,b){return a-b;}).map(function(k){var d=dia[k];d.tubos=Math.ceil(d.L/Lt-1e-9);return d;});R.Ltubo=Lt;
  var acc={};Object.keys(nodos).forEach(function(k){var t=String(nodos[k].tipo||"Sin tipo").trim()||"Sin tipo";acc[t]=(acc[t]||0)+1;});
  R.accesorios=Object.keys(acc).sort().map(function(k){return [k,acc[k]];});
  R.Ltot=info.reduce(function(s,c){return s+(c.L>0?c.L:0);},0);
  R.viviendas=Object.keys(nodos).filter(function(k){return ihsREsVivienda(nodos[k].tipo);}).length;
  return R;}

function nf2R(v){return nf(v,2);}
function nf4R(v){return nf(v,4);}
