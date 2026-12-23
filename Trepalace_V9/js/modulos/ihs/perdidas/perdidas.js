/* ==========================================================
   IHS · PÉRDIDAS DE ENERGÍA  (perdidas.js)
   Por tramo: número de Reynolds, pérdidas por fricción (fórmula Rodríguez Díaz),
   pérdidas locales por el método adoptado (coeficiente K o longitud equivalente con
   f = 0,2131·Re^−0,2104) y pérdida en la fuente (medidor o salida del tanque).
   Hojas de referencia: PERD. ENERG X FRICCION, PERD. ENERG X ACCESORIOS y X LONG EQUIV.
   ========================================================== */

/* ==========================================================
   1. VALIDACIÓN
   ========================================================== */
function erroresPerdidas_IHS(){
  var D=ihsTodo();
  if(!D.ok)return D.e;
  if(!D.okP)return D.eP;
  var e=[];
  if(ihsEsLe())D.P.forEach(function(p){if(p.faltaLe.length)e.push("Tramo "+(p.i+1)+" ("+ihsTramoTxt(p)+", ø "+ihsDN(p.nom)+"): no hay longitud equivalente para "+p.faltaLe.join(", ")+" en ese diámetro.");});
  return e;}
function avisosPerdidas_IHS(){
  var D=ihsTodo();if(!D.ok||!D.okP)return [];
  var e=[];D.P.forEach(function(p){if(p.med&&ihsEsMedidor()&&p.hmed>10)e.push("La pérdida en el medidor ("+nf(p.hmed,2)+" m.c.a.) supera 10 m.c.a.: seleccione un medidor de mayor diámetro.");
    if(p.L>0&&(p.Re<4000||p.Re>1e7))e.push("Tramo "+(p.i+1)+": Re = "+nf(p.Re,0)+" está fuera del rango de validez de la fórmula (4 000 < Re < 10⁷).");});
  return e;}

/* ==========================================================
   2. VENTANA
   ========================================================== */
function pintarPerdidas_IHS(conVentana){
  var id="perdidas_IHS",D=ihsTodo();
  var h='<div class="titulo"><h1>PÉRDIDAS DE ENERGÍA</h1><p>Pérdidas por fricción y pérdidas locales en cada tramo de la red de agua fría, y pérdida localizada en la fuente (medidor o salida del tanque).</p></div>'+CONV;
  var b=ihsBloqueo(D,true);
  if(b){gid("pane-"+id).innerHTML=h+b+rsAcciones(id,"revisionPerdidas_IHS()");if(conVentana&&(D.etapa==="metodo"||(D.ok&&!D.okP)))ihsValidarMetodo();return;}
  var P=D.P,le=ihsEsLe(),med=P.filter(function(p){return p.med;})[0];
  h+='<div class="link-ok">Pérdidas locales: <b>'+PRO.ihsMetodoLoc+'</b> · Temperatura: <b>'+nf(ihsN("ihsTemp"),1)+' °C</b> · ν = <b>'+P[0].nu.toExponential(4).replace(".",",")+' m²/s</b> · Fuente: <b>'+ihsFuente()+'</b>'+(ihsEsMedidor()?' ('+PRO.ihsMedidor+')':'')+'</div>';
  var sf=P.reduce(function(s,p){return s+p.hf;},0),sm=P.reduce(function(s,p){return s+p.hm;},0);
  h+=rsKpis([
    {t:"Pérdidas por fricción (red)",v:rsF(sf,3),u:"m",s:"Σ de todos los tramos"},
    {t:"Pérdidas locales (red)",v:rsF(sm,3),u:"m",s:le?"Longitud equivalente":"Coeficiente K"},
    ihsEsBombeo()?{t:"Caudal de la fuente",v:med?rsF(med.q,3):"—",u:"L/s",s:"Tramo de salida del equipo"}:{t:ihsEtqFuente(),v:med?rsF(med.hmed,3):"—",u:"m.c.a.",s:ihsEsTanque()?"K = 0,5 (entrada a la tubería)":"",est:med&&ihsEsMedidor()&&med.hmed>10?"err":"ok"},
    {t:"Ruta crítica",v:D.crit?rsF(D.crit.hf+D.crit.hm+D.crit.hmed,3):"—",u:"m",s:D.crit?"Pérdidas hasta "+esc(D.crit.ap):""}]);
  var t='<div class="card"><div class="card-title">Pérdidas por tramo</div><div class="card-sub">h<sub>f</sub> = 0,1066 · V<sup>1,79</sup> · ν<sup>0,21</sup> · L / (D<sup>1,21</sup> · g). '+(le?'h<sub>m</sub> = f · ΣL<sub>e</sub> / D · V² / 2g con f = 0,2131 · Re<sup>−0,2104</sup>.':'h<sub>m</sub> = ΣK · V² / 2g.')+' Las filas resaltadas forman la ruta crítica.</div>'+
    '<div class="rs-tscroll alto"><table class="rs-table"><thead><tr><th>#</th><th>Tramo</th><th>ø<small>(in)</small></th><th>V<small>(m/s)</small></th><th>L<small>(m)</small></th><th>Re<small>(—)</small></th><th>h<sub>f</sub><small>(m)</small></th>'+
    (le?'<th>f<small>(—)</small></th><th>ΣL<sub>e</sub><small>(m)</small></th>':'<th>ΣK<small>(—)</small></th>')+'<th>h<sub>m</sub><small>(m)</small></th><th>h fuente<small>(m)</small></th><th>Total<small>(m)</small></th></tr></thead><tbody>';
  var enRuta=D.crit?D.crit.ruta:[];
  P.slice().sort(function(a,b){return a.i-b.i;}).forEach(function(p){
    t+='<tr'+(enRuta.indexOf(p.i)>=0?' class="ihs-crit"':'')+'><td>'+(p.i+1)+'</td><td>'+esc(ihsTramoTxt(p))+'</td><td>'+ihsDN(p.nom)+'</td><td>'+rsF(p.v,3)+'</td><td>'+rsF(p.L,2)+'</td><td>'+nf(p.Re,0)+'</td><td>'+rsF(p.hf,4)+'</td>'+
      (le?'<td>'+rsF(p.f,4)+'</td><td>'+rsF(p.sLe,2)+'</td>':'<td>'+rsF(p.sK,2)+'</td>')+'<td>'+rsF(p.hm,4)+'</td><td>'+(p.med?rsF(p.hmed,3):'—')+'</td><td>'+rsF(p.ht,4)+'</td></tr>';});
  t+='<tr class="rs-tot"><td></td><td>Total red</td><td></td><td></td><td>'+rsF(P.reduce(function(s,p){return s+p.L;},0),2)+'</td><td></td><td>'+rsF(sf,4)+'</td>'+(le?'<td></td><td></td>':'<td></td>')+'<td>'+rsF(sm,4)+'</td><td>'+(med?rsF(med.hmed,3):'—')+'</td><td>'+rsF(sf+sm+(med?med.hmed:0),4)+'</td></tr></tbody></table></div></div>';
  h+=t;
  /* Memoria del tramo seleccionado */
  var i=ihsTramoMemo(D),p=P[i],T=(PRO.ihsTramos||[])[i]||{};
  h+='<div class="card"><div class="card-title">Parámetros de cálculo</div><div class="card-sub">La memoria de cálculo se presenta para el tramo seleccionado.</div><div class="row">'+ihsSelTramo(D)+'</div>'+rsAcciones(id,"revisionPerdidas_IHS()")+'</div>';
  var m='<table class="res-table"><thead><tr><th></th><th>VARIABLE</th><th>VALOR</th><th>UNIDAD</th></tr></thead><tbody>';
  m+=seccion("TRAMO "+(p.i+1)+": "+esc(ihsTramoTxt(p))+" · ø "+ihsDN(p.nom));
  m+=filaDato("Temperatura del agua (T)",ihsN("ihsTemp"),"°C",1,"Términos de referencia.");
  m+=fila("Viscosidad cinemática (ν)",p.nu*1e6,"×10⁻⁶ m²/s",4,"ν = 4,34565×10⁻⁵ / (T + 23,3)","4,34565×10⁻⁵ / ("+nf(ihsN("ihsTemp"),1)+" + 23,3)");
  m+=fila("Diámetro interior (D)",p.D,"m",5,"Diámetro comercial "+ihsDN(p.nom),"Caudal máximo probable y diámetros");
  m+=fila("Velocidad (V)",p.v,"m/s",4,"V = Q / A","Caudal máximo probable y diámetros");
  m+=filaDato("Longitud del tramo (L)",p.L,"m",2,"Trazado y tramos.");
  m+=fila("Número de Reynolds (Re)",p.Re,"",0,"Re = V · D / ν",nf(p.v,4)+" × "+nf(p.D,5)+" / "+p.nu.toExponential(4).replace(".",","));
  m+=fila("Pérdida por fricción (h<sub>f</sub>)",p.hf,"m",4,"h<sub>f</sub> = 0,1066 · V<sup>1,79</sup> · ν<sup>0,21</sup> · L / (D<sup>1,21</sup> · g)","0,1066 × "+nf(p.v,4)+"<sup>1,79</sup> × ν<sup>0,21</sup> × "+nf(p.L,2)+" / ("+nf(p.D,5)+"<sup>1,21</sup> × 9,81)","Fórmula Rodríguez Díaz (Darcy-Weisbach con f explícito, tubería lisa).","","final");
  var acc=DP_IHS.T.ACCESORIOS.filter(function(a){return Number(T[a[0]])>0;});
  var accTxt=acc.length?acc.map(function(a){return nf(Number(T[a[0]]),0)+" × "+a[1];}).join(" + "):"Sin accesorios";
  if(le){
    m+=fila("Coeficiente de fricción (f)",p.f,"",5,"f = 0,2131 · Re<sup>−0,2104</sup>","0,2131 × "+nf(p.Re,0)+"<sup>−0,2104</sup>");
    m+=fila("Σ longitud equivalente (ΣL<sub>e</sub>)",p.sLe,"m",2,"ΣL<sub>e</sub> = Σ n · L<sub>e</sub>(ø)",accTxt,"Longitudes equivalentes para ø "+ihsDN(p.nom)+" (Datos preliminares).");
    m+=fila("Pérdidas locales (h<sub>m</sub>)",p.hm,"m",4,"h<sub>m</sub> = f · ΣL<sub>e</sub> / D · V² / 2g",nf(p.f,5)+" × "+nf(p.sLe,2)+" / "+nf(p.D,5)+" × "+nf(p.v,4)+"² / (2 × 9,81)","","","final");}
  else{
    m+=fila("Σ coeficientes K (ΣK)",p.sK,"",2,"ΣK = Σ n · K",accTxt,"Coeficientes K (Datos preliminares).");
    m+=fila("Pérdidas locales (h<sub>m</sub>)",p.hm,"m",4,"h<sub>m</sub> = ΣK · V² / 2g",nf(p.sK,2)+" × "+nf(p.v,4)+"² / (2 × 9,81)","","","final");}
  if(p.med&&ihsEsTanque())m+=fila("Pérdida a la salida del tanque (h<sub>fuente</sub>)",p.hmed,"m",4,"h = 0,5 · V² / 2g","0,5 × "+nf(p.v,4)+"² / (2 × 9,81)","Entrada a la tubería desde el tanque (arista viva).","","final");
  if(p.med&&ihsEsMedidor()){
    if(PRO.ihsMedidor===DP_IHS.T.MEDIDORES[1])m+=fila("Pérdida en el medidor (h<sub>med</sub>)",p.hmed,"m.c.a.",4,"h<sub>med</sub> = 2,0655 · Q<sup>1,9959</sup> / D<sup>3,7374</sup>","2,0655 × "+nf(p.q/1000,6)+"<sup>1,9959</sup> / "+nf(p.D,5)+"<sup>3,7374</sup>","Medidor de volumen (disco).","","final");
    else m+=fila("Pérdida en el medidor (h<sub>med</sub>)",p.hmed,"m.c.a.",4,"h<sub>med</sub> = 1,264 · V<sup>1,8357</sup> / D<sup>0,1394</sup>","1,264 × "+nf(p.v,4)+"<sup>1,8357</sup> / "+nf(p.D,5)+"<sup>0,1394</sup>","Medidor de velocidad.","","final");}
  m+=fila("Pérdida total del tramo",p.ht,"m",4,"h = h<sub>f</sub> + h<sub>m</sub>"+(p.med?" + h<sub>med</sub>":""),nf(p.hf,4)+" + "+nf(p.hm,4)+(p.med?" + "+nf(p.hmed,4):""));
  m+='</tbody></table>';
  h+='<div class="card"><div class="card-title">Memoria de cálculo</div>'+m+'</div>';
  gid("pane-"+id).innerHTML=h;}

/* ==========================================================
   3. REVISIÓN, AVISOS Y RECALCULAR
   ========================================================== */
function revisionPerdidas_IHS(){abrirRevision("Pérdidas de energía",erroresPerdidas_IHS().concat(avisosPerdidas_IHS()));}

/* ==========================================================
   4. REGISTRO DEL MÓDULO
   ========================================================== */
MODULOS.push({
  id:"perdidas_IHS",
  titulo:"Pérdidas de energía",
  descripcion:"Fricción, pérdidas locales (K o longitud equivalente) y pérdida en la fuente.",
  grupo:"aguafria", orden:6, icono:"perd_IHS",
  iconoSvg:"<path d=\"M3 7h18M3 17h18\"/><path d=\"M7 12h10\"/><path d=\"m14 9 3 3-3 3\"/>",
  valores:{},
  indicador:true, imprimible:true,
  normalizar:function(PRO){},
  completo:function(PRO){var D=ihsTodo();return D.ok&&D.okP&&erroresPerdidas_IHS().length===0;},
  pintar:function(){pintarPerdidas_IHS(true);},
  recalcular:function(){rsRecalcular(function(){pintarPerdidas_IHS(false);},function(){return [];},"Pérdidas de energía");},
  errores:function(){return erroresPerdidas_IHS().concat(avisosPerdidas_IHS());}
});
