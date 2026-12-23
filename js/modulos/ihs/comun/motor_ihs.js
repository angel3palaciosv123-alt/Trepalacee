/* ==========================================================
   IHS · MOTOR DE CÁLCULO — AGUA POTABLE (agua fría)  (motor_ihs.js)
   Red de distribución interna de una edificación, tramo por tramo:
     tramos (trazado) → acumulación de aparatos y UC → caudal máximo probable
     (simultaneidad o Hunter modificado) → diámetro y velocidad → pérdidas por fricción
     (fórmula Rodríguez Díaz) y locales (coeficiente K o longitud equivalente) → pérdida en la
     fuente (medidor o salida del tanque) → energía mínima para cada aparato y ruta crítica →
     verificación según la fuente: presión de la red (medidor), nivel del tanque elevado
     (gravedad) o altura dinámica y potencia del equipo de bombeo.
   Los módulos de IHS solo dibujan lo que calcula este motor. Todo sale de PRO y de DP_IHS.
   Hojas de referencia: HC_IHS (Trespalacios) y hoja del profesor (Linoto).
   Las correcciones respecto a las hojas están en LEEME_IHS.txt.
   ========================================================== */

/* ==========================================================
   1. LISTAS Y VALORES POR DEFECTO
   ========================================================== */
var METODOS_Q_IHS=["Factor de simultaneidad","Hunter modificado (unidades de consumo)"];
var SISTEMAS_IHS=["Aparatos comunes (sin fluxómetro)","Aparatos con fluxómetro"];
var METODOS_LOC_IHS=["Coeficiente K de accesorios","Longitud equivalente (Le)"];
var PRESIONES_IHS=["Presión recomendada","Presión mínima"];
/* Fuente de abastecimiento: la red termina en el nudo de referencia de la fuente */
var FUENTES_IHS=["Acometida de acueducto (medidor)","Tanque elevado (por gravedad)","Tanque con equipo de bombeo"];
function ihsFuente(){return FUENTES_IHS.indexOf(PRO.ihsFuente)>=0?PRO.ihsFuente:"";}
function ihsEsMedidor(){return ihsFuente()===FUENTES_IHS[0];}
function ihsEsTanque(){return ihsFuente()===FUENTES_IHS[1];}
function ihsEsBombeo(){return ihsFuente()===FUENTES_IHS[2];}
/* Nombre de la fuente para los textos */
function ihsNomFuente(){return ihsEsTanque()?"el tanque elevado":ihsEsBombeo()?"el equipo de bombeo":ihsEsMedidor()?"el medidor":"la fuente";}
/* Pérdida localizada en la fuente: medidor (ecuación del medidor) o salida del tanque (K = 0,5) */
function ihsEtqFuente(){return ihsEsTanque()?"Pérdida a la salida del tanque":ihsEsMedidor()?"Pérdida en el medidor":"";}
var CLAVES_ACC_IHS=["codo","teeL","teeB","teeD","check","comp","rapida","red1","red34"];
function tramoVacio_IHS(){var t={ini:"",fin:"",ap:"",n:1,cota:"",L:""};CLAVES_ACC_IHS.forEach(function(k){t[k]=0;});return t;}

/* ==========================================================
   2. LECTURA SEGURA DE PRO
   ========================================================== */
function ihsN(k,def){var v=Number(PRO[k]);return (PRO[k]===""||PRO[k]===null||PRO[k]===undefined||!isFinite(v))?(def===undefined?NaN:def):v;}
function ihsNodoRef(){return String(PRO.ihsNR||"").trim().toUpperCase();}
function ihsTxt(v){return String(v===undefined||v===null?"":v).trim().toUpperCase();}
function ihsMetodoQ(){return METODOS_Q_IHS.indexOf(PRO.ihsMetodoQ)>=0?PRO.ihsMetodoQ:"";}
function ihsMetodoLoc(){return METODOS_LOC_IHS.indexOf(PRO.ihsMetodoLoc)>=0?PRO.ihsMetodoLoc:"";}
function ihsEsHunter(){return ihsMetodoQ()===METODOS_Q_IHS[1];}
function ihsEsLe(){return ihsMetodoLoc()===METODOS_LOC_IHS[1];}

/* ==========================================================
   3. TOPOLOGÍA DE LA RED (validación del trazado)
   Un tramo de aparato tiene "aparato" y su punto final es un nudo de la red.
   Un tramo de red no tiene aparato: su punto inicial es el punto final de los tramos que llegan a él.
   La red termina en el nudo de referencia de la fuente (medidor, tanque elevado o equipo de bombeo).
   ========================================================== */
function ihsTopologia(){
  var T=PRO.ihsTramos||[],e=[],NR=ihsNodoRef();
  var info=T.map(function(t,i){return {i:i,ini:ihsTxt(t.ini),fin:ihsTxt(t.fin),ap:t.ap?DP_IHS.aparato(t.ap):null,apN:t.ap||""};});
  if(!T.length)e.push("La tabla de tramos está vacía: agregue los tramos de la red.");
  if(!NR)e.push("Falta el nombre del nudo de referencia de la fuente (medidor, tanque o equipo de bombeo) en Términos de referencia.");
  info.forEach(function(t){
    var lb="Tramo "+(t.i+1);
    if(!t.ini||!t.fin)e.push(lb+": falta el punto inicial o el punto final.");
    if(t.apN&&!t.ap)e.push(lb+": el aparato «"+t.apN+"» no está en la tabla de aparatos.");
    if(t.ini&&t.ini===t.fin)e.push(lb+": el punto inicial y el final no pueden ser iguales.");});
  if(e.length)return {ok:false,e:e,info:info};
  /* tramo que sale de cada nudo (para subir hacia la fuente) */
  var sale={};info.forEach(function(t){if(!t.ap){if(sale[t.ini]!==undefined)e.push("El nudo «"+t.ini+"» es el punto inicial de dos tramos de red (tramos "+(sale[t.ini]+1)+" y "+(t.i+1)+"): desde cada nudo debe salir un solo tramo hacia la fuente.");else sale[t.ini]=t.i;}});
  var raiz=info.filter(function(t){return t.fin===NR;});
  if(!raiz.length)e.push("Ningún tramo termina en el nudo de referencia «"+NR+"».");
  if(raiz.length>1)e.push("Hay "+raiz.length+" tramos que terminan en «"+NR+"»: la red debe llegar a la fuente por un solo tramo.");
  info.forEach(function(t){
    if(t.fin!==NR&&sale[t.fin]===undefined)e.push("Tramo "+(t.i+1)+" ("+t.ini+" – "+t.fin+"): ningún tramo de red sale del nudo «"+t.fin+"» hacia la fuente.");
    if(!t.ap&&!info.some(function(o){return o.fin===t.ini;}))e.push("Tramo "+(t.i+1)+" ("+t.ini+" – "+t.fin+"): no llega ningún tramo al nudo «"+t.ini+"». Si alimenta un aparato, seleccione el aparato en la tabla.");});
  /* ciclos */
  if(!e.length)info.forEach(function(t){var v=0,c=t;while(c&&c.fin!==NR&&v<=info.length){c=info[sale[c.fin]];v++;}if(v>info.length)e.push("El tramo "+(t.i+1)+" forma un ciclo: revise los puntos inicial y final.");});
  return {ok:!e.length,e:e,info:info,sale:sale,NR:NR};}

/* ==========================================================
   4. CAUDALES, DIÁMETROS Y VELOCIDADES
   ========================================================== */
function ihsFS(n){
  if(n<=1)return 1;
  var c=PRO.ihsClase,fs;
  if(c===DP_IHS.T.CLASES[1])fs=1/Math.log10(n);
  else if(c===DP_IHS.T.CLASES[2])fs=1/Math.sqrt(n-1)-0.07;
  else fs=1/Math.sqrt(n-1);
  return Math.min(1,fs);}
function ihsHunter(uc){
  var flux=PRO.ihsSistema===SISTEMAS_IHS[1];
  if(uc<=250)return flux?0.7243*Math.pow(uc,0.384):0.1163*Math.pow(uc,0.6875);
  return flux?0.3356*Math.pow(uc,0.5281):0.074*Math.pow(uc,0.7504);}
function ihsCaudales(topo){
  var T=PRO.ihsTramos||[],I=topo.info,memo={};
  var V=ihsN("ihsVdis");
  function acum(i){
    if(memo[i])return memo[i];
    var t=I[i],r;
    if(t.ap){var n=Math.max(1,Math.round(Number(T[i].n)||1));r={n:n,uc:n*t.ap.uc,qrec:n*t.ap.qrec,qmin:n*t.ap.qmin,hijos:[],dminAp:t.ap.dmin};}
    else{r={n:0,uc:0,qrec:0,qmin:0,hijos:[],dminAp:0};
      I.forEach(function(o){if(o.fin===t.ini&&o.i!==i){var a=acum(o.i);r.n+=a.n;r.uc+=a.uc;r.qrec+=a.qrec;r.qmin+=a.qmin;r.hijos.push(o.i);}});}
    memo[i]=r;return r;}
  var out=[];
  /* orden: de aguas arriba (aparatos) hacia la fuente, para respetar el diámetro de los tramos que llegan */
  var prof=function(i){var d=0,c=I[i];while(c&&c.fin!==topo.NR&&d<500){c=I[topo.sale[c.fin]];d++;}return d;};
  var orden=I.map(function(t){return t.i;}).sort(function(a,b){return prof(b)-prof(a);});
  orden.forEach(function(i){
    var t=I[i],a=acum(i),q,fs=NaN,via;
    if(ihsEsHunter()){
      if(a.n===1){q=t.ap?t.ap.qrec:a.qrec;via="aparato";}
      else{q=ihsHunter(a.uc);via="hunter";}}
    else{fs=ihsFS(a.n);q=fs*a.qrec;via="simultaneidad";}
    var Dt=Math.sqrt(4*(q/1000)/(Math.PI*V));
    var minNom=Math.max(a.dminAp||0,Math.max.apply(null,[0].concat(a.hijos.map(function(h){return out[h]?out[h].nom:0;}))));
    var sel=DP_IHS.T.DIAMETROS.filter(function(d){return d[1]>=Dt-1e-12&&d[0]>=minNom-1e-9;})[0]||null;
    var nom=sel?sel[0]:NaN,D=sel?sel[1]:NaN,v=(q/1000)/(Math.PI*D*D/4);
    out[i]={i:i,ini:t.ini,fin:t.fin,ap:t.apN,n:a.n,uc:a.uc,qrec:a.qrec,qmin:a.qmin,fs:fs,q:q,via:via,Dt:Dt,DtIn:Dt/0.0254,minNom:minNom,nom:nom,D:D,v:v,hijos:a.hijos,excede:!sel,
      porMinimo:sel&&minNom>0&&sel[0]===minNom&&DP_IHS.T.DIAMETROS.filter(function(d){return d[1]>=Dt-1e-12;})[0][0]<minNom};});
  return out;}

/* ==========================================================
   5. PÉRDIDAS DE ENERGÍA POR TRAMO
   ========================================================== */
function ihsViscosidad(){return 0.0000434565/(ihsN("ihsTemp")+23.3);}
function ihsPerdidas(Q){
  var T=PRO.ihsTramos||[],nu=ihsViscosidad(),g=9.81,Le=ihsEsLe(),NR=ihsNodoRef();
  return Q.map(function(c){
    var t=T[c.i],L=Number(t.L)||0,V=c.v,D=c.D;
    var hf=0.1066*Math.pow(V,1.79)*Math.pow(nu,0.21)*L/(Math.pow(D,1.21)*g);
    var Re=V*D/nu,f=0.2131*Math.pow(Re,-0.2104);
    var sK=0,sLe=0,faltaLe=[];
    DP_IHS.T.ACCESORIOS.forEach(function(a){var k=a[0],cnt=Number(t[k])||0;if(!cnt)return;sK+=cnt*a[2];var le=DP_IHS.le(k,c.nom);if(isFinite(le))sLe+=cnt*le;else faltaLe.push(a[1]);});
    var hK=sK*V*V/(2*g),hLe=f*sLe/D*V*V/(2*g),hm=Le?hLe:hK;
    var med=c.fin===NR,hmed=0;
    if(med&&ihsEsMedidor())hmed=PRO.ihsMedidor===DP_IHS.T.MEDIDORES[1]?2.0655*Math.pow(c.q/1000,1.9959)/Math.pow(D,3.7374):1.264*Math.pow(V,1.8357)/Math.pow(D,0.1394);
    if(med&&ihsEsTanque())hmed=0.5*V*V/(2*g);
    return Object.assign({},c,{L:L,nu:nu,Re:Re,f:f,hf:hf,sK:sK,sLe:sLe,hK:hK,hLe:hLe,hm:hm,med:med,hmed:hmed,faltaLe:faltaLe,ht:hf+hm+hmed});});}

/* ==========================================================
   6. ENERGÍA MÍNIMA Y RUTA CRÍTICA
   ========================================================== */
function ihsRutas(P,topo){
  var T=PRO.ihsTramos||[],I=topo.info,Zs=ihsEsTanque()?0:ihsN("ihsZs",0),rec=PRO.ihsPresion!==PRESIONES_IHS[1];
  return P.filter(function(p){return !!I[p.i].ap;}).map(function(p){
    var ap=I[p.i].ap,ruta=[],c=p.i,guard=0;
    while(c!==undefined&&guard<=I.length){ruta.push(c);if(I[c].fin===topo.NR)break;c=topo.sale[I[c].fin];guard++;}
    var hf=0,hm=0,hmed=0;ruta.forEach(function(k){hf+=P[k].hf;hm+=P[k].hm;hmed+=P[k].hmed;});
    var cota=Number(T[p.i].cota)||0,Zk=cota+ap.z,Pk=rec?ap.prec:ap.pmin;
    return {i:p.i,ap:ap.n,ruta:ruta,cota:cota,zAp:ap.z,Zk:Zk,Zs:Zs,Pk:Pk,hf:hf,hm:hm,hmed:hmed,Ps:(Zk-Zs)+Pk+hf+hm+hmed};});}

/* ==========================================================
   7. CONSUMO DIARIO, ALMACENAMIENTO Y CAUDAL MÁXIMO POSIBLE
   ========================================================== */
function ihsConsumo(){
  var Pm=ihsN("ihsPobMun"),niv=esPos(Pm)?DP_IHS.nivelComplejidad(Pm):"",dn=niv?DP_IHS.T.DOTACION[niv]:NaN;
  var k=ihsN("ihsCoefDot"),hab=ihsN("ihsHab"),dd=dn*k,C=dd*hab/1000,dias=ihsN("ihsDiasAlm"),Va=C*dias;
  var ps=ihsN("ihsPctSub",0),pe=ihsN("ihsPctElev",0);
  /* Inventario de aparatos a partir de los tramos de aparato */
  var inv={};(PRO.ihsTramos||[]).forEach(function(t){var a=t.ap?DP_IHS.aparato(t.ap):null;if(!a)return;var n=Math.max(1,Math.round(Number(t.n)||1));inv[a.n]=inv[a.n]||{a:a,n:0};inv[a.n].n+=n;});
  var lista=Object.keys(inv).map(function(k){return inv[k];});
  var qpos=lista.reduce(function(s,x){return s+x.n*x.a.qmin;},0),uc=lista.reduce(function(s,x){return s+x.n*x.a.uc;},0),nAp=lista.reduce(function(s,x){return s+x.n;},0);
  return {Pm:Pm,niv:niv,dn:dn,k:k,dd:dd,hab:hab,C:C,dias:dias,Va:Va,ps:ps,pe:pe,pm:Math.max(0,1-ps-pe),Vsub:Va*ps,Velev:Va*pe,Vmed:Va*Math.max(0,1-ps-pe),inv:lista,qpos:qpos,uc:uc,nAp:nAp};}

/* ==========================================================
   8. CÁLCULO COMPLETO
   ========================================================== */
function ihsFaltaMetodos(){
  var e=[];
  if(!ihsMetodoQ())e.push("Seleccione el método de cálculo del caudal máximo probable (factor de simultaneidad o Hunter modificado).");
  else if(ihsEsHunter()&&SISTEMAS_IHS.indexOf(PRO.ihsSistema)<0)e.push("Seleccione el tipo de sistema para el método de Hunter (aparatos comunes o con fluxómetro).");
  else if(!ihsEsHunter()&&DP_IHS.T.CLASES.indexOf(PRO.ihsClase)<0)e.push("Seleccione la clase de instalación para el factor de simultaneidad.");
  return e;}
function ihsFaltaLoc(){return ihsMetodoLoc()?[]:["Seleccione el método de pérdidas locales: coeficiente K de accesorios o longitud equivalente (Le)."];}
function ihsTodo(){
  var topo=ihsTopologia();
  if(!topo.ok)return {ok:false,etapa:"red",e:topo.e};
  var fm=ihsFaltaMetodos();if(!esPos(PRO.ihsVdis))fm.push("Falta la velocidad máxima de diseño (Términos de referencia).");
  if(fm.length)return {ok:false,etapa:"metodo",e:fm,topo:topo};
  var Q=ihsCaudales(topo);
  var out={ok:true,topo:topo,Q:Q};
  var fl=ihsFaltaLoc();if(!(ihsN("ihsTemp")>-23))fl.push("Falta la temperatura del agua (Términos de referencia).");
  if(!ihsFuente())fl.push("Seleccione la fuente de abastecimiento: acometida con medidor, tanque elevado o tanque con equipo de bombeo (Términos de referencia).");
  else if(ihsEsMedidor()&&DP_IHS.T.MEDIDORES.indexOf(PRO.ihsMedidor)<0)fl.push("Seleccione el tipo de medidor (Términos de referencia).");
  if(Q.some(function(c){return c.excede;})){out.okP=false;out.eP=["Hay tramos cuyo caudal excede la capacidad del mayor diámetro de la tabla con la velocidad de diseño."];return out;}
  if(fl.length){out.okP=false;out.eP=fl;return out;}
  out.okP=true;out.P=ihsPerdidas(Q);
  out.R=ihsRutas(out.P,topo);
  var sel=PRO.ihsCritico,crit=null;
  if(sel!==""&&sel!==undefined&&sel!==null)crit=out.R.filter(function(r){return String(r.i)===String(sel);})[0]||null;
  if(!crit)crit=out.R.slice().sort(function(a,b){return b.Ps-a.Ps;})[0]||null;
  out.crit=crit;out.critAuto=!(sel!==""&&sel!==undefined&&sel!==null&&crit&&String(crit.i)===String(sel));
  out.F=ihsVerificacion(out);
  return out;}
/* ==========================================================
   9. VERIFICACIÓN SEGÚN LA FUENTE
   Medidor: presión disponible en la red ≥ P_s.
   Tanque elevado: el nivel mínimo del agua sobre el nivel de referencia debe ser ≥ P_s
     (P_s se calcula con Z_s = 0, es decir, alturas medidas desde el mismo nivel de referencia).
   Bombeo: altura dinámica total H = P_s + altura de succión; potencia = γ·Q·H / η.
   ========================================================== */
function ihsVerificacion(D){
  var c=D.crit;if(!c)return null;
  var raiz=D.P.filter(function(p){return p.fin===D.topo.NR;})[0],Q=raiz?raiz.q:NaN;
  if(ihsEsMedidor()){var pd=ihsN("ihsPdisp");return {tipo:"medidor",disp:pd,hay:isFinite(pd),cumple:isFinite(pd)?pd>=c.Ps:null,Q:Q};}
  if(ihsEsTanque()){var ht=ihsN("ihsHtanque");return {tipo:"tanque",disp:ht,hay:isFinite(ht),cumple:isFinite(ht)?ht>=c.Ps:null,Q:Q,Hreq:c.Ps};}
  var hs=ihsN("ihsHsuc",0),ef=ihsN("ihsEfic"),H=c.Ps+hs,P=isFinite(ef)&&ef>0?9.81*(Q/1000)*H/ef:NaN;
  return {tipo:"bombeo",Q:Q,hs:hs,H:H,ef:ef,kW:P,HP:P/0.7457,hay:false,cumple:null};}
function ihsDN(nom){var fr={0.5:'1/2"',0.75:'3/4"',1:'1"',1.25:'1 1/4"',1.5:'1 1/2"',2:'2"',2.5:'2 1/2"',3:'3"',4:'4"',6:'6"'};return fr[nom]||(isFinite(nom)?nf(nom,2)+'"':"—");}
function ihsTramoTxt(c){return c.ini+" – "+c.fin;}
