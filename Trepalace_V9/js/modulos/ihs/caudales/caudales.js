/* ==========================================================
   IHS · CAUDAL MÁXIMO PROBABLE, DIÁMETROS Y VELOCIDADES  (caudales.js)
   Por tramo: aparatos y unidades de consumo acumulados, caudal máximo probable por el
   método adoptado (factor de simultaneidad o Hunter modificado), diámetro teórico,
   diámetro comercial y velocidad real.
   Hojas de referencia: QMAXPROB, DIAM Y VEL. MET-SIMUL / MET-HUNT.
   ========================================================== */

/* ==========================================================
   1. VALIDACIÓN
   ========================================================== */
function erroresCaudales_IHS(){
  var D=ihsTodo();
  if(!D.ok)return D.e;
  return D.Q.filter(function(c){return c.excede;}).map(function(c){return "Tramo "+(c.i+1)+" ("+ihsTramoTxt(c)+"): el caudal de "+nf(c.q,3)+" L/s excede la capacidad del mayor diámetro de la tabla con la velocidad de diseño.";});}
function avisosCaudales_IHS(){
  var D=ihsTodo();if(!D.ok)return [];
  var e=[];
  if(ihsEsHunter())D.Q.forEach(function(c){if(c.via==="hunter"&&(c.uc<=3||c.uc>=1000))e.push("Tramo "+(c.i+1)+" ("+ihsTramoTxt(c)+"): "+nf(c.uc,0)+" UC está fuera del rango de la ecuación de Hunter modificado (3 < UC < 1 000).");});
  return e;}

/* ==========================================================
   2. VENTANA
   ========================================================== */
function pintarCaudales_IHS(conVentana){
  var id="caudales_IHS",D=ihsTodo();
  var h='<div class="titulo"><h1>CAUDAL MÁXIMO PROBABLE Y DIÁMETROS</h1><p>Caudal máximo probable de cada tramo por el método adoptado, diámetro teórico con la velocidad máxima de diseño, diámetro comercial seleccionado y velocidad real del flujo.</p></div>'+CONV;
  var b=ihsBloqueo(D,false);
  if(b){gid("pane-"+id).innerHTML=h+b+rsAcciones(id,"revisionCaudales_IHS()");if(conVentana&&D.etapa==="metodo")ihsValidarMetodo();return;}
  var Q=D.Q,raiz=Q.filter(function(c){return c.fin===D.topo.NR;})[0],hun=ihsEsHunter();
  var met=hun?"Hunter modificado · "+PRO.ihsSistema:"Factor de simultaneidad · "+PRO.ihsClase;
  h+='<div class="link-ok">Método: <b>'+met+'</b> · Velocidad máxima de diseño: <b>'+nf(ihsN("ihsVdis"),2)+' m/s</b></div>';
  var vmax=Math.max.apply(null,Q.map(function(c){return isFinite(c.v)?c.v:0;}));
  h+=rsKpis([
    {t:"Caudal en la fuente",v:raiz?rsF(raiz.q,3):"—",u:"L/s",s:raiz?"Tramo "+ihsTramoTxt(raiz):""},
    {t:"Diámetro del tramo de la fuente",v:raiz?ihsDN(raiz.nom):"—",s:raiz?"Interior: "+rsF(raiz.D*1000,2)+" mm":""},
    {t:"Aparatos servidos",v:raiz?nf(raiz.n,0):"—",u:"und",s:raiz?nf(raiz.uc,0)+" UC":""},
    {t:"Velocidad máxima en la red",v:rsF(vmax,2),u:"m/s",est:vmax>ihsN("ihsVdis")+1e-9?"err":"ok"},
    {t:"Tramos calculados",v:nf(Q.length,0),u:"und"}]);
  var t='<div class="card"><div class="card-title">Caudal, diámetro y velocidad por tramo</div><div class="card-sub">'+(hun?'Hunter modificado: Q = a·UC<sup>b</sup>; un tramo de un solo aparato toma el caudal recomendado del aparato.':'Factor de simultaneidad: Q = F.S. × ΣQ recomendado.')+' Diámetro teórico D = √(4Q / πV). Se adopta el menor diámetro comercial con diámetro interior ≥ D, que respete el diámetro mínimo del aparato y no sea menor que el de los tramos que llegan.</div>'+
    '<div class="rs-tscroll alto"><table class="rs-table"><thead><tr><th>#</th><th>Tramo</th><th class="izq">Aparato</th><th>Aparatos<small>(und)</small></th><th>'+(hun?'UC<small>(und)</small>':'ΣQ recomendado<small>(L/s)</small>')+'</th><th>'+(hun?'Ecuación':'F.S.')+'</th><th>Q máx. probable<small>(L/s)</small></th><th>D teórico<small>(in)</small></th><th>ø nominal<small>(in)</small></th><th>D interior<small>(mm)</small></th><th>Velocidad<small>(m/s)</small></th><th>Estado</th></tr></thead><tbody>';
  Q.slice().sort(function(a,b){return a.i-b.i;}).forEach(function(c){
    var est=c.excede?"NO CUMPLE":(c.v>ihsN("ihsVdis")+1e-9?"REVISAR":"CUMPLE");
    t+='<tr><td>'+(c.i+1)+'</td><td>'+esc(ihsTramoTxt(c))+'</td><td class="izq">'+(c.ap?esc(c.ap):'<span style="color:var(--gris)">Red</span>')+'</td><td>'+nf(c.n,0)+'</td>'+
      '<td>'+(hun?nf(c.uc,0):rsF(c.qrec,3))+'</td><td>'+(hun?(c.via==="aparato"?"Q aparato":(PRO.ihsSistema===SISTEMAS_IHS[1]?"Fluxómetro":"Comunes")):rsF(c.fs,4))+'</td>'+
      '<td>'+rsF(c.q,3)+'</td><td>'+rsF(c.DtIn,3)+'</td><td>'+ihsDN(c.nom)+(c.porMinimo?' <span class="rs-tag no" title="Por diámetro mínimo">mín.</span>':'')+'</td><td>'+rsF(c.D*1000,2)+'</td><td>'+rsF(c.v,3)+'</td><td>'+rsChip(est)+'</td></tr>';});
  t+='</tbody></table></div></div>';
  h+=t;
  /* Memoria del tramo seleccionado */
  var i=ihsTramoMemo(D),c=Q[i];
  h+='<div class="card"><div class="card-title">Parámetros de cálculo</div><div class="card-sub">La memoria de cálculo se presenta para el tramo seleccionado.</div><div class="row">'+ihsSelTramo(D)+'</div>'+rsAcciones(id,"revisionCaudales_IHS()")+'</div>';
  var m='<table class="res-table"><thead><tr><th></th><th>VARIABLE</th><th>VALOR</th><th>UNIDAD</th></tr></thead><tbody>';
  m+=seccion("TRAMO "+(c.i+1)+": "+esc(ihsTramoTxt(c))+(c.ap?" ("+esc(c.ap)+")":""));
  m+=fila("Aparatos servidos (n)",c.n,"und",0,c.ap?"n del tramo de aparato":"n = Σ n de los tramos que llegan a "+esc(c.ini),c.hijos.length?c.hijos.map(function(h){return nf(Q[h].n,0);}).join(" + "):"Tabla de tramos");
  if(hun){
    m+=fila("Unidades de consumo (UC)",c.uc,"UC",0,c.ap?"UC = n × UC del aparato":"UC = Σ UC de los tramos que llegan",c.hijos.length?c.hijos.map(function(h){return nf(Q[h].uc,0);}).join(" + "):"Tabla de aparatos");
    if(c.via==="aparato")m+=fila("Caudal máximo probable (Q)",c.q,"L/s",3,"Q = Q recomendado del aparato","Un solo aparato en el tramo","Datos preliminares (condiciones de los aparatos).","","final");
    else{var flux=PRO.ihsSistema===SISTEMAS_IHS[1],r2=c.uc>250,a=flux?(r2?0.3356:0.7243):(r2?0.074:0.1163),bb=flux?(r2?0.5281:0.384):(r2?0.7504:0.6875);
      m+=fila("Caudal máximo probable (Q)",c.q,"L/s",3,"Q = "+nf(a,4)+" · UC<sup>"+nf(bb,4)+"</sup>",nf(a,4)+" × "+nf(c.uc,0)+"<sup>"+nf(bb,4)+"</sup>","Hunter modificado ("+(flux?"aparatos con fluxómetro":"aparatos comunes")+", "+(r2?"260 < UC < 1 000":"3 < UC < 240")+").","","final");}
  }else{
    var cl=PRO.ihsClase,fsTxt=c.n<=1?"F.S. = 1 (un aparato)":cl===DP_IHS.T.CLASES[1]?"F.S. = 1 / log₁₀(n)":cl===DP_IHS.T.CLASES[2]?"F.S. = 1 / √(n − 1) − 0,07":"F.S. = 1 / √(n − 1)";
    m+=fila("Σ Q recomendado",c.qrec,"L/s",3,c.ap?"n × Q recomendado del aparato":"Σ de los tramos que llegan",c.hijos.length?c.hijos.map(function(h){return nf(Q[h].qrec,3);}).join(" + "):"Tabla de aparatos");
    m+=fila("Factor de simultaneidad (F.S.)",c.fs,"",4,fsTxt,"n = "+nf(c.n,0),"Clase: "+cl+". El factor no puede ser mayor que 1.");
    m+=fila("Caudal máximo probable (Q)",c.q,"L/s",3,"Q = F.S. × Σ Q recomendado",nf(c.fs,4)+" × "+nf(c.qrec,3),"","","final");}
  m+=filaDato("Velocidad máxima de diseño (V)",ihsN("ihsVdis"),"m/s",2,"Términos de referencia.");
  m+=fila("Diámetro teórico (D)",c.Dt*1000,"mm",2,"D = √(4Q / πV)","√(4 × "+nf(c.q/1000,6)+" / (π × "+nf(ihsN("ihsVdis"),2)+"))","= "+nf(c.DtIn,3)+" in");
  m+=fila("Diámetro comercial (ø)",c.nom,"in",2,"Menor ø con D interior ≥ D teórico"+(c.minNom>0?" y ø ≥ "+ihsDN(c.minNom):""),ihsDN(c.nom)+" → D interior = "+nf(c.D*1000,2)+" mm",c.porMinimo?"Lo define el diámetro mínimo (del aparato o de los tramos que llegan).":"","","final");
  m+=fila("Velocidad real (V)",c.v,"m/s",3,"V = Q / (π·D² / 4)",nf(c.q/1000,6)+" / (π × "+nf(c.D,5)+"² / 4)",c.v>ihsN("ihsVdis")+1e-9?"Supera la velocidad máxima de diseño.":"");
  m+='</tbody></table>';
  h+='<div class="card"><div class="card-title">Memoria de cálculo</div>'+m+'</div>';
  gid("pane-"+id).innerHTML=h;}

/* ==========================================================
   3. REVISIÓN, AVISOS Y RECALCULAR
   ========================================================== */
function revisionCaudales_IHS(){abrirRevision("Caudal máximo probable y diámetros",erroresCaudales_IHS().concat(avisosCaudales_IHS()));}

/* ==========================================================
   4. REGISTRO DEL MÓDULO
   ========================================================== */
MODULOS.push({
  id:"caudales_IHS",
  titulo:"Caudal máximo probable y diámetros",
  descripcion:"Caudal por tramo (simultaneidad o Hunter), diámetro comercial y velocidad.",
  grupo:"aguafria", orden:5, icono:"caud_IHS",
  iconoSvg:"<path d=\"M3 12h4l3-7 4 14 3-7h4\"/>",
  valores:{},
  indicador:true, imprimible:true,
  normalizar:function(PRO){},
  completo:function(PRO){var D=ihsTodo();return D.ok&&erroresCaudales_IHS().length===0;},
  pintar:function(){pintarCaudales_IHS(true);},
  recalcular:function(){rsRecalcular(function(){pintarCaudales_IHS(false);},function(){return [];},"Caudal máximo probable");},
  errores:function(){return erroresCaudales_IHS().concat(avisosCaudales_IHS());}
});
