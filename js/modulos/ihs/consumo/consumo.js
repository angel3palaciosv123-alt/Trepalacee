/* ==========================================================
   IHS · CONSUMO DIARIO Y CAUDAL MÁXIMO POSIBLE  (consumo.js)
   Dotación de diseño, consumo diario, volumen de almacenamiento y su repartición,
   inventario de aparatos (desde la tabla de tramos) y caudal máximo posible.
   Hoja de referencia: CONSUMO DIARIO Y QMAXPOS (hoja del profesor).
   ========================================================== */

/* ==========================================================
   1. VALIDACIÓN
   ========================================================== */
function faltaConsumo_IHS(){
  var e=[];
  if(!esPos(PRO.ihsPobMun))e.push("Falta la población del municipio (Términos de referencia).");
  if(!esPos(PRO.ihsCoefDot))e.push("Falta el coeficiente de afectación de la dotación (Términos de referencia).");
  if(!esPos(PRO.ihsHab))e.push("Faltan los habitantes de la edificación (Términos de referencia).");
  if(!esPos(PRO.ihsDiasAlm))e.push("Faltan los días de almacenamiento (Términos de referencia).");
  return e;}
function erroresConsumo_IHS(){return faltaConsumo_IHS().concat(trAvisosConsumo_IHS());}

/* ==========================================================
   2. VENTANA
   ========================================================== */
function pintarConsumo_IHS(){
  var id="consumo_IHS",C=ihsConsumo(),fal=faltaConsumo_IHS();
  var h='<div class="titulo"><h1>CONSUMO DIARIO Y CAUDAL MÁXIMO POSIBLE</h1><p>Dotación de diseño, consumo diario de la edificación, volumen de almacenamiento y su repartición entre tanques, inventario de aparatos sanitarios y caudal máximo posible (todos los aparatos funcionando a la vez).</p></div>'+CONV;
  if(fal.length){gid("pane-"+id).innerHTML=h+rsFalta(fal,"terminos_referencia_IHS","Ir a términos de referencia")+rsAcciones(id,"revisionConsumo_IHS()");return;}
  h+='<div class="link-ok">Nivel de complejidad: <b>'+C.niv+'</b> · Dotación neta máxima: <b>'+nf(C.dn,0)+' L/hab·día</b> · Coeficiente de afectación: <b>'+nf(C.k,2)+'</b></div>';
  h+=rsKpis([
    {t:"Dotación de diseño",v:rsF(C.dd,1),u:"L/hab·día"},
    {t:"Consumo diario",v:rsF(C.C,3),u:"m³/día",s:nf(C.hab,0)+" habitantes"},
    {t:"Volumen de almacenamiento",v:rsF(C.Va,3),u:"m³",s:nf(C.dias,1)+" días de almacenamiento"},
    {t:"Caudal máximo posible",v:C.nAp?rsF(C.qpos,2):"—",u:"L/s",s:C.nAp?nf(C.nAp,0)+" aparatos · "+nf(C.uc,0)+" UC":"Ingrese los tramos de la red"},
    {t:"Unidades de consumo",v:C.nAp?nf(C.uc,0):"—",u:"UC"}]);
  h+='<div class="card"><div class="card-title">Repartición del almacenamiento</div><div class="rs-tscroll libre"><table class="rs-table"><thead><tr><th class="izq">Sistema</th><th>Repartición<small>(%)</small></th><th>Volumen de diseño<small>(m³)</small></th></tr></thead><tbody>'+
    [["Tanque subterráneo",C.ps,C.Vsub],["Tanque elevado",C.pe,C.Velev],["Tanque medio",C.pm,C.Vmed]].map(function(r){return '<tr><td class="izq">'+r[0]+'</td><td>'+rsF(r[1]*100,1)+'</td><td>'+rsF(r[2],3)+'</td></tr>';}).join("")+
    '<tr class="rs-tot"><td class="izq">Total</td><td>'+rsF((C.ps+C.pe+C.pm)*100,1)+'</td><td>'+rsF(C.Va,3)+'</td></tr></tbody></table></div></div>';
  if(C.nAp){
    h+='<div class="card"><div class="card-title">Inventario de aparatos y caudal máximo posible</div><div class="card-sub">Inventario tomado de la tabla de tramos. Caudal máximo posible = Σ (número de aparatos × Q mínimo).</div><div class="rs-tscroll libre"><table class="rs-table"><thead><tr><th class="izq">Aparato</th><th>Cantidad<small>(und)</small></th><th>Q mínimo<small>(L/s)</small></th><th>Q recomendado<small>(L/s)</small></th><th>UC<small>(und)</small></th><th>Caudal posible<small>(L/s)</small></th><th>UC totales<small>(und)</small></th></tr></thead><tbody>'+
      C.inv.map(function(x){return '<tr><td class="izq">'+esc(x.a.n)+'</td><td>'+nf(x.n,0)+'</td><td>'+rsF(x.a.qmin,3)+'</td><td>'+rsF(x.a.qrec,2)+'</td><td>'+nf(x.a.uc,0)+'</td><td>'+rsF(x.n*x.a.qmin,3)+'</td><td>'+nf(x.n*x.a.uc,0)+'</td></tr>';}).join("")+
      '<tr class="rs-tot"><td class="izq">Total</td><td>'+nf(C.nAp,0)+'</td><td></td><td></td><td></td><td>'+rsF(C.qpos,3)+'</td><td>'+nf(C.uc,0)+'</td></tr></tbody></table></div></div>';}
  else h+='<div class="aviso"><b>Sin inventario de aparatos.</b> El inventario y el caudal máximo posible se toman de la tabla de tramos.<br><button onclick="irVista(\'tramos_IHS\')">Ir a trazado y tramos</button></div>';
  h+='<div class="card"><div class="card-title">Parámetros de cálculo</div><div class="card-sub">Haz clic en cualquier fila para ver la fórmula, el reemplazo numérico y el origen del dato.</div>'+rsAcciones(id,"revisionConsumo_IHS()")+'</div>';
  var m='<table class="res-table"><thead><tr><th></th><th>VARIABLE</th><th>VALOR</th><th>UNIDAD</th></tr></thead><tbody>';
  m+=seccion("1. DOTACIÓN Y CONSUMO DIARIO");
  m+=filaDato("Población del municipio",C.Pm,"hab",0,"Términos de referencia.");
  m+=fila("Dotación neta máxima",C.dn,"L/hab·día",0,"Tabla de dotación por nivel de complejidad (A.3.1)",nf(C.Pm,0)+" hab → nivel "+C.niv,"Datos preliminares.");
  m+=filaDato("Coeficiente de afectación (k)",C.k,"",2,"Términos de referencia.");
  m+=fila("Dotación de diseño",C.dd,"L/hab·día",1,"D<sub>d</sub> = D<sub>neta</sub> × k",nf(C.dn,0)+" × "+nf(C.k,2));
  m+=filaDato("Habitantes de la edificación",C.hab,"hab",0,"Términos de referencia.");
  m+=fila("Consumo diario",C.C,"m³/día",3,"C = D<sub>d</sub> × hab / 1 000",nf(C.dd,1)+" × "+nf(C.hab,0)+" / 1 000","","","final");
  m+=seccion("2. ALMACENAMIENTO");
  m+=filaDato("Días de almacenamiento",C.dias,"días",1,"Términos de referencia.");
  m+=fila("Volumen de almacenamiento",C.Va,"m³",3,"V = C × días",nf(C.C,3)+" × "+nf(C.dias,1),"","","final");
  m+=fila("Tanque subterráneo",C.Vsub,"m³",3,"V<sub>sub</sub> = V × %<sub>sub</sub>",nf(C.Va,3)+" × "+nf(C.ps,2));
  m+=fila("Tanque elevado",C.Velev,"m³",3,"V<sub>elev</sub> = V × %<sub>elev</sub>",nf(C.Va,3)+" × "+nf(C.pe,2));
  m+=fila("Tanque medio",C.Vmed,"m³",3,"V<sub>medio</sub> = V × (1 − %<sub>sub</sub> − %<sub>elev</sub>)",nf(C.Va,3)+" × "+nf(C.pm,2));
  if(C.nAp){m+=seccion("3. CAUDAL MÁXIMO POSIBLE");
    m+=fila("Caudal máximo posible",C.qpos,"L/s",3,"Q<sub>posible</sub> = Σ n<sub>i</sub> × Q<sub>mín,i</sub>",C.inv.map(function(x){return nf(x.n,0)+" × "+nf(x.a.qmin,3);}).join(" + "),"Inventario de la tabla de tramos.","","final");}
  m+='</tbody></table>';
  h+='<div class="card"><div class="card-title">Memoria de cálculo</div>'+m+'</div>';
  gid("pane-"+id).innerHTML=h;}

/* ==========================================================
   3. REVISIÓN, AVISOS Y RECALCULAR
   ========================================================== */
function revisionConsumo_IHS(){abrirRevision("Consumo diario",erroresConsumo_IHS());}

/* ==========================================================
   4. REGISTRO DEL MÓDULO
   ========================================================== */
MODULOS.push({
  id:"consumo_IHS",
  titulo:"Consumo y caudal máximo posible",
  descripcion:"Dotación, consumo diario, almacenamiento e inventario de aparatos.",
  grupo:"aguafria", orden:3, icono:"cons_IHS",
  iconoSvg:"<path d=\"M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z\"/><path d=\"M9 14h6\"/>",
  valores:{},
  indicador:true, imprimible:true,
  normalizar:function(PRO){},
  completo:function(PRO){return erroresConsumo_IHS().length===0;},
  pintar:pintarConsumo_IHS,
  recalcular:function(){rsRecalcular(pintarConsumo_IHS,function(){return [];},"Consumo diario");},
  errores:erroresConsumo_IHS
});
