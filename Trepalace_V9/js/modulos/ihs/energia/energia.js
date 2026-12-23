/* ==========================================================
   IHS · ENERGÍA MÍNIMA Y RUTA CRÍTICA  (energia.js)
   Energía mínima requerida en la fuente para que cada aparato reciba su presión de servicio:
   P_s = (Z_k − Z_s) + P_k + Σh_f + Σh_m + h_fuente. Verificación según la fuente: presión de la
   red (medidor), nivel mínimo del tanque elevado o altura dinámica y potencia del equipo de bombeo.
   El aparato más desfavorable es el que exige la mayor energía (o el elegido en
   Términos de referencia). Hojas de referencia: CALC ENERG MIN 1 y 2.
   ========================================================== */

/* ==========================================================
   1. VALIDACIÓN
   ========================================================== */
function erroresEnergia_IHS(){
  var e=erroresPerdidas_IHS();
  if(e.length)return e;
  var D=ihsTodo();
  if(!D.R||!D.R.length)return ["No hay tramos de aparato en la red."];
  return [];}
function avisosEnergia_IHS(){
  var D=ihsTodo();if(!D.ok||!D.okP||!D.crit||!D.F)return [];
  var F=D.F,c=D.crit;
  if(F.tipo==="medidor"&&F.hay&&!F.cumple)return ["La presión disponible en la red ("+nf(F.disp,2)+" m.c.a.) es menor que la energía mínima requerida ("+nf(c.Ps,2)+" m.c.a.): se requiere un tanque elevado o un equipo de bombeo."];
  if(F.tipo==="tanque"&&F.hay&&!F.cumple)return ["El nivel mínimo del agua en el tanque ("+nf(F.disp,2)+" m) es menor que el requerido ("+nf(c.Ps,2)+" m): eleve el tanque "+nf(c.Ps-F.disp,2)+" m o aumente los diámetros de la ruta crítica."];
  return [];}

/* ==========================================================
   2. VENTANA
   ========================================================== */
function kpisFuente_IHS(D){
  var c=D.crit,F=D.F,perd={t:"Pérdidas de la ruta crítica",v:rsF(c.hf+c.hm+c.hmed,3),u:"m",s:"Fricción "+rsF(c.hf,3)+" · locales "+rsF(c.hm,3)+(F.tipo!=="bombeo"?" · fuente "+rsF(c.hmed,3):"")};
  var alt={t:"Altura del aparato crítico",v:rsF(c.Zk,2),u:"m",s:"Cota "+rsF(c.cota,2)+" + salida "+rsF(c.zAp,2)};
  if(F.tipo==="medidor")return [
    {t:"Energía mínima requerida",v:rsF(c.Ps,2),u:"m.c.a.",s:"En el medidor ("+esc(D.topo.NR)+")",est:"ok"},
    {t:"Presión disponible en la red",v:F.hay?rsF(F.disp,2):"—",u:"m.c.a.",s:F.hay?"Términos de referencia":"Sin dato",est:F.hay?(F.cumple?"ok":"err"):""},
    {t:"Verificación",v:F.hay?(F.cumple?"CUMPLE":"NO CUMPLE"):"—",s:F.hay?(F.cumple?"Sobran "+nf(F.disp-c.Ps,2)+" m.c.a.":"Faltan "+nf(c.Ps-F.disp,2)+" m.c.a."):"Ingrese la presión disponible",est:F.hay?(F.cumple?"ok":"err"):""},perd,alt];
  if(F.tipo==="tanque")return [
    {t:"Nivel mínimo requerido del agua",v:rsF(c.Ps,2),u:"m",s:"Sobre el nivel de referencia",est:"ok"},
    {t:"Nivel mínimo del agua en el tanque",v:F.hay?rsF(F.disp,2):"—",u:"m",s:F.hay?"Términos de referencia":"Sin dato",est:F.hay?(F.cumple?"ok":"err"):""},
    {t:"Verificación",v:F.hay?(F.cumple?"CUMPLE":"NO CUMPLE"):"—",s:F.hay?(F.cumple?"Sobran "+nf(F.disp-c.Ps,2)+" m":"Elevar el tanque "+nf(c.Ps-F.disp,2)+" m"):"Ingrese el nivel del tanque",est:F.hay?(F.cumple?"ok":"err"):""},perd,alt];
  return [
    {t:"Presión mínima a la descarga",v:rsF(c.Ps,2),u:"m.c.a.",s:"En el equipo ("+esc(D.topo.NR)+")",est:"ok"},
    {t:"Altura dinámica total",v:rsF(F.H,2),u:"m",s:"P<sub>s</sub> + succión "+rsF(F.hs,2)+" m"},
    {t:"Caudal de bombeo",v:rsF(F.Q,3),u:"L/s"},
    {t:"Potencia del equipo",v:isFinite(F.kW)?rsF(F.kW,3):"—",u:"kW",s:isFinite(F.HP)?rsF(F.HP,3)+" HP con η = "+nf(F.ef*100,0)+" %":"Ingrese la eficiencia"},perd];}
function pintarEnergia_IHS(conVentana){
  var id="energia_IHS",D=ihsTodo();
  var h='<div class="titulo"><h1>ENERGÍA MÍNIMA Y RUTA CRÍTICA</h1><p>Energía mínima requerida en la fuente para abastecer cada aparato con su presión de servicio, aparato más desfavorable y verificación según la fuente: presión de la red (medidor), nivel del tanque elevado o equipo de bombeo.</p></div>'+CONV;
  var b=ihsBloqueo(D,true);
  if(b){gid("pane-"+id).innerHTML=h+b+rsAcciones(id,"revisionEnergia_IHS()");if(conVentana&&(D.etapa==="metodo"||(D.ok&&!D.okP)))ihsValidarMetodo();return;}
  var e=erroresEnergia_IHS();
  if(e.length){gid("pane-"+id).innerHTML=h+rsFalta(e,"perdidas_IHS","Ir a pérdidas de energía")+rsAcciones(id,"revisionEnergia_IHS()");return;}
  var R=D.R.slice().sort(function(a,b){return b.Ps-a.Ps;}),c=D.crit,F=D.F,hayD=F.hay;
  h+='<div class="link-ok">Fuente: <b>'+ihsFuente()+'</b> · Aparato más desfavorable: <b>'+esc(c.ap)+'</b> (tramo '+(c.i+1)+') · Selección: <b>'+(D.critAuto?'Automática (mayor energía)':'Elegida en Términos de referencia')+'</b> · Presión de servicio: <b>'+(PRO.ihsPresion||PRESIONES_IHS[0])+'</b></div>';
  h+=rsKpis(kpisFuente_IHS(D));
  /* Ruta crítica */
  var I=D.topo.info;
  h+='<div class="card"><div class="card-title">Ruta crítica</div><div class="card-sub">Recorrido del agua desde '+ihsNomFuente()+' hasta el aparato más desfavorable.</div><div class="ihs-ruta">'+
    c.ruta.slice().reverse().map(function(k,j){var t=I[k];return (j===0?'<span>'+esc(t.fin)+'</span><i>→</i>':'')+'<span>'+esc(t.ap?c.ap:t.ini)+'</span>'+(j<c.ruta.length-1?'<i>→</i>':'');}).join("")+'</div>'+
    '<div class="rs-tscroll libre"><table class="rs-table"><thead><tr><th>#</th><th>Tramo</th><th>ø<small>(in)</small></th><th>Q<small>(L/s)</small></th><th>V<small>(m/s)</small></th><th>h<sub>f</sub><small>(m)</small></th><th>h<sub>m</sub><small>(m)</small></th><th>h fuente<small>(m)</small></th><th>Acumulado<small>(m)</small></th></tr></thead><tbody>';
  var acum=0;
  c.ruta.slice().reverse().forEach(function(k){var p=D.P[k];acum+=p.ht;
    h+='<tr><td>'+(k+1)+'</td><td>'+esc(ihsTramoTxt(p))+'</td><td>'+ihsDN(p.nom)+'</td><td>'+rsF(p.q,3)+'</td><td>'+rsF(p.v,3)+'</td><td>'+rsF(p.hf,4)+'</td><td>'+rsF(p.hm,4)+'</td><td>'+(p.med&&p.hmed>0?rsF(p.hmed,3):'—')+'</td><td>'+rsF(acum,4)+'</td></tr>';});
  h+='<tr class="rs-tot"><td></td><td>Total ruta</td><td></td><td></td><td></td><td>'+rsF(c.hf,4)+'</td><td>'+rsF(c.hm,4)+'</td><td>'+rsF(c.hmed,3)+'</td><td>'+rsF(c.hf+c.hm+c.hmed,4)+'</td></tr></tbody></table></div></div>';
  /* Energía por aparato */
  var uP=F.tipo==="tanque"?"m":"m.c.a.";
  h+='<div class="card"><div class="card-title">Energía mínima requerida por aparato</div><div class="card-sub">Ordenados de mayor a menor energía. La fila resaltada es el aparato más desfavorable.'+(F.tipo==="tanque"?' En tanque elevado P<sub>s</sub> es el nivel mínimo del agua que necesita cada aparato.':'')+'</div><div class="rs-tscroll alto"><table class="rs-table"><thead><tr><th>#</th><th class="izq">Aparato</th><th>Tramo</th><th>Z<sub>k</sub><small>(m)</small></th><th>P<sub>k</sub><small>(m.c.a.)</small></th><th>Σh<sub>f</sub><small>(m)</small></th><th>Σh<sub>m</sub><small>(m)</small></th><th>h fuente<small>(m)</small></th><th>P<sub>s</sub><small>('+uP+')</small></th>'+(hayD?'<th>Estado</th>':'')+'</tr></thead><tbody>';
  R.forEach(function(r){var p=D.P[r.i];
    h+='<tr'+(r.i===c.i?' class="ihs-crit"':'')+'><td>'+(r.i+1)+'</td><td class="izq">'+esc(r.ap)+'</td><td>'+esc(ihsTramoTxt(p))+'</td><td>'+rsF(r.Zk,2)+'</td><td>'+rsF(r.Pk,1)+'</td><td>'+rsF(r.hf,4)+'</td><td>'+rsF(r.hm,4)+'</td><td>'+rsF(r.hmed,3)+'</td><td>'+rsF(r.Ps,3)+'</td>'+(hayD?'<td>'+rsChip(F.disp>=r.Ps?"CUMPLE":"NO CUMPLE")+'</td>':'')+'</tr>';});
  h+='</tbody></table></div></div>';
  /* Memoria */
  h+='<div class="card"><div class="card-title">Parámetros de cálculo</div><div class="card-sub">Haz clic en cualquier fila para ver la fórmula, el reemplazo numérico y el origen del dato.</div>'+rsAcciones(id,"revisionEnergia_IHS()")+'</div>';
  var m='<table class="res-table"><thead><tr><th></th><th>VARIABLE</th><th>VALOR</th><th>UNIDAD</th></tr></thead><tbody>';
  m+=seccion("ENERGÍA MÍNIMA EN "+esc(D.topo.NR)+" PARA "+esc(c.ap).toUpperCase());
  if(F.tipo==="tanque")m+=filaDato("Nivel de referencia (Z<sub>s</sub>)",0,"m",2,"Las alturas se miden desde el nivel de referencia; P<sub>s</sub> resulta como el nivel mínimo del agua en el tanque.");
  else m+=filaDato("Altura de "+ihsNomFuente()+" (Z<sub>s</sub>)",c.Zs,"m",2,"Términos de referencia.");
  m+=fila("Altura del aparato más desfavorable (Z<sub>k</sub>)",c.Zk,"m",2,"Z<sub>k</sub> = cota del piso + altura de la salida",nf(c.cota,2)+" + "+nf(c.zAp,2),"Altura de la salida: condiciones de los aparatos (Datos preliminares).");
  m+=fila("Presión de servicio del aparato (P<sub>k</sub>)",c.Pk,"m.c.a.",1,PRO.ihsPresion||PRESIONES_IHS[0],esc(c.ap),"Condiciones de los aparatos (Datos preliminares).");
  m+=fila("Pérdidas por fricción en la ruta (Σh<sub>f</sub>)",c.hf,"m",4,"Σ h<sub>f</sub> de los tramos de la ruta",c.ruta.map(function(k){return nf(D.P[k].hf,4);}).join(" + "),"Pérdidas de energía.");
  m+=fila("Pérdidas locales en la ruta (Σh<sub>m</sub>)",c.hm,"m",4,"Σ h<sub>m</sub> de los tramos de la ruta",c.ruta.map(function(k){return nf(D.P[k].hm,4);}).join(" + "),PRO.ihsMetodoLoc+".");
  if(F.tipo!=="bombeo")m+=fila(ihsEtqFuente()+" (h<sub>fuente</sub>)",c.hmed,"m",4,F.tipo==="tanque"?"0,5 · V² / 2g":PRO.ihsMedidor,"Tramo de salida de la fuente","Pérdidas de energía.");
  var ver=F.tipo==="medidor"?(hayD?(F.cumple?"Cumple con la presión disponible ("+nf(F.disp,2)+" m.c.a.).":"No cumple con la presión disponible ("+nf(F.disp,2)+" m.c.a.)."):""):F.tipo==="tanque"?(hayD?(F.cumple?"El nivel del tanque ("+nf(F.disp,2)+" m) es suficiente.":"El nivel del tanque ("+nf(F.disp,2)+" m) no es suficiente."):""):"";
  m+=fila(F.tipo==="tanque"?"Nivel mínimo requerido del agua en el tanque (P<sub>s</sub>)":"Energía mínima requerida (P<sub>s</sub>)",c.Ps,F.tipo==="tanque"?"m":"m.c.a.",3,"P<sub>s</sub> = (Z<sub>k</sub> − Z<sub>s</sub>) + P<sub>k</sub> + Σh<sub>f</sub> + Σh<sub>m</sub>"+(F.tipo!=="bombeo"?" + h<sub>fuente</sub>":""),"("+nf(c.Zk,2)+" − "+nf(c.Zs,2)+") + "+nf(c.Pk,1)+" + "+nf(c.hf,4)+" + "+nf(c.hm,4)+(F.tipo!=="bombeo"?" + "+nf(c.hmed,4):""),ver,"","final");
  if(F.tipo==="bombeo"){
    m+=filaDato("Altura de succión (H<sub>suc</sub>)",F.hs,"m",2,"Términos de referencia (altura estática de succión + pérdidas en la succión).");
    m+=fila("Altura dinámica total (H)",F.H,"m",3,"H = P<sub>s</sub> + H<sub>suc</sub>",nf(c.Ps,3)+" + "+nf(F.hs,2),"","","final");
    m+=fila("Caudal de bombeo (Q)",F.Q,"L/s",3,"Q del tramo de salida del equipo","Caudal máximo probable y diámetros");
    if(isFinite(F.kW))m+=fila("Potencia del equipo (P)",F.kW,"kW",3,"P = γ · Q · H / η","9,81 × "+nf(F.Q/1000,6)+" × "+nf(F.H,3)+" / "+nf(F.ef,2),"= "+nf(F.HP,3)+" HP","","final");}
  m+='</tbody></table>';
  h+='<div class="card"><div class="card-title">Memoria de cálculo</div>'+m+'</div>';
  gid("pane-"+id).innerHTML=h;}

/* ==========================================================
   3. REVISIÓN, AVISOS Y RECALCULAR
   ========================================================== */
function revisionEnergia_IHS(){abrirRevision("Energía mínima",erroresEnergia_IHS().concat(avisosEnergia_IHS()));}

/* ==========================================================
   4. REGISTRO DEL MÓDULO
   ========================================================== */
MODULOS.push({
  id:"energia_IHS",
  titulo:"Energía mínima y ruta crítica",
  descripcion:"Energía requerida, aparato más desfavorable y verificación con la fuente (red, tanque o bombeo).",
  grupo:"aguafria", orden:7, icono:"ener_IHS",
  iconoSvg:"<path d=\"M13 2 4 14h7l-1 8 9-12h-7z\"/>",
  valores:{},
  indicador:true, imprimible:true,
  normalizar:function(PRO){},
  completo:function(PRO){return erroresEnergia_IHS().length===0;},
  pintar:function(){pintarEnergia_IHS(true);},
  recalcular:function(){rsRecalcular(function(){pintarEnergia_IHS(false);},function(){return [];},"Energía mínima");},
  errores:function(){return erroresEnergia_IHS().concat(avisosEnergia_IHS());}
});
