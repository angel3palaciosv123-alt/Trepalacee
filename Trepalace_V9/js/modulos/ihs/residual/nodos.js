/* ==========================================================
   IHS · AGUA RESIDUAL — NODOS Y TOPOGRAFÍA  (nodos.js)
   Puntos de la red: trampas de grasas (viviendas), yees, codos, pozos de inspección (manholes)
   y entrega final, con sus coordenadas planas (Este, Norte) y la cota del terreno.
   Hoja de referencia: COORDENADAS (identificador, georreferencia y altura del terreno).
   ========================================================== */

function ihsRNodoEditar(i){
  var d=i>=0?(PRO.ihsRNodos||[])[i]:nodoVacioR_IHS();if(!d)return;
  var v=function(x){return x===undefined||x===null?"":String(x).replace(".",",");};
  var inp=function(id,lbl,val,extra){return '<div class="campo"><label>'+lbl+'</label><input id="ihsrN-'+id+'" type="text" autocomplete="off" '+(extra||'inputmode="decimal"')+' value="'+esc(val)+'" placeholder="Ingrese un valor"></div>';};
  var c='<div class="ihs-editor"><div class="rsu-grupo">Identificación</div><div class="row">'+inp("id","Identificador del nodo",d.id,'style="text-transform:uppercase"')+
    '<div class="campo"><label>Tipo de accesorio</label><input id="ihsrN-tipo" list="ihsrN-tipos" type="text" autocomplete="off" value="'+esc(d.tipo||"")+'" placeholder="Escriba o elija"><datalist id="ihsrN-tipos">'+DP_IHSR.T.TIPOS.map(function(x){return '<option value="'+esc(x)+'">';}).join("")+'</datalist></div></div>'+
    '<div class="rsu-grupo">Localización (coordenadas planas)</div><div class="row">'+inp("x","Este X (m)",v(d.x))+inp("y","Norte Y (m)",v(d.y))+inp("z","Cota del terreno (m)",v(d.z))+'</div>'+
    '<div class="aviso" id="ihsrN-err" style="display:none"></div>'+
    '<div class="ihs-editor-acc"><button type="button" class="btn-sec" onclick="cerrarRevision()">Cancelar</button><button type="button" class="ihs-guardar" onclick="ihsRNodoGuardar('+i+')">'+(i>=0?'Guardar cambios':'Agregar nodo')+'</button></div></div>';
  uiRevision('ok','manual',i>=0?'Editar nodo '+esc(ihsTxt(d.id)):'Agregar nodo','Las trampas de grasas (viviendas) inician los tramos con las unidades de descarga de la vivienda tipo.',c);
  var x=gid("ihsrN-id");if(x)x.focus();
  document.querySelectorAll('.ihs-editor input').forEach(function(el){el.addEventListener('keydown',function(ev){if(ev.key==='Enter'){ev.preventDefault();ihsRNodoGuardar(i);}});});}
function ihsRNodoGuardar(i){
  var g=function(k){return String((gid("ihsrN-"+k)||{}).value||"").trim();},e=[];
  var d={id:g("id").toUpperCase(),tipo:g("tipo"),x:g("x")===""?"":ihsRNum(g("x")),y:g("y")===""?"":ihsRNum(g("y")),z:ihsRNum(g("z"))};
  if(!d.id)e.push("Ingrese el identificador del nodo.");
  if((PRO.ihsRNodos||[]).some(function(n,k){return k!==i&&ihsTxt(n.id)===d.id;}))e.push("Ya existe un nodo con el identificador «"+d.id+"».");
  if(d.x!==""&&!isFinite(d.x))e.push("La coordenada Este debe ser un número.");
  if(d.y!==""&&!isFinite(d.y))e.push("La coordenada Norte debe ser un número.");
  if(!isFinite(d.z))e.push("La cota del terreno debe ser un número.");
  if(e.length){var b=gid("ihsrN-err");b.innerHTML="<b>Revise los datos.</b> "+e.join(" ");b.style.display="";return;}
  PRO.ihsRNodos=PRO.ihsRNodos||[];
  if(i>=0){var viejo=ihsTxt(PRO.ihsRNodos[i].id);PRO.ihsRNodos[i]=d;
    if(viejo&&viejo!==d.id)(PRO.ihsRTramos||[]).forEach(function(t){if(ihsTxt(t.ini)===viejo)t.ini=d.id;if(ihsTxt(t.fin)===viejo)t.fin=d.id;});}
  else PRO.ihsRNodos.push(d);
  guardarPro();cerrarRevision();actualizarEstados();autoEjecutar();uiToast(i>=0?"Nodo "+d.id+" actualizado":"Nodo "+d.id+" agregado");}
function ihsRNodoEliminar(){
  rsEliminarFilas("ihsRNodos","Eliminar nodos","Marque los nodos que desea borrar. Los tramos que usan un nodo borrado quedarán señalados en la revisión.",
    function(n){return ihsTxt(n.id)+" · "+(n.tipo||"sin tipo")+(isFinite(ihsRNum(n.z))?" · cota "+String(ihsRNum(n.z)).replace(".",","):"");});}
function ihsRNodosCSV(){ihsRCSVTabla("Nodos_red_desagues",[["Nodo",function(n){return ihsTxt(n.id);}],["Tipo de accesorio",function(n){return n.tipo||"";}],
  ["Este X (m)",function(n){return ihsRNum(n.x);},3],["Norte Y (m)",function(n){return ihsRNum(n.y);},3],["Cota del terreno (m)",function(n){return ihsRNum(n.z);},3]],PRO.ihsRNodos||[]);}

function pintarNodos_IHSR(){
  var id="nodos_residual_IHS",N=PRO.ihsRNodos||[],q=String(PRO.ihsRBuscaNodo||"").toUpperCase(),ft=PRO.ihsRFiltroTipo||"";
  var h='<div class="titulo"><h1>NODOS Y TOPOGRAFÍA</h1><p>Puntos de la red de desagües: trampas de grasas de las viviendas, yees, codos, pozos de inspección y entrega final, con coordenadas planas y cota del terreno.</p></div>'+ihsRPasos(id)+CONV;
  var tipos={};N.forEach(function(n){var t=n.tipo||"Sin tipo";tipos[t]=(tipos[t]||0)+1;});
  if(N.length){var sinXY=N.filter(function(n){return !(isFinite(ihsRNum(n.x))&&isFinite(ihsRNum(n.y)));}).length,zs=N.map(function(n){return ihsRNum(n.z);}).filter(isFinite);
    h+=rsKpis([{t:"Nodos",v:nf(N.length,0),u:"und",s:sinXY?sinXY+" sin coordenadas":"todos con coordenadas"},
      {t:"Viviendas (trampas de grasas)",v:nf(N.filter(function(n){return ihsREsVivienda(n.tipo);}).length,0),u:"und"},
      {t:"Pozos de inspección",v:nf(N.filter(function(n){return /MANHOLE|POZO|CÁMARA/i.test(n.tipo||"");}).length,0),u:"und"},
      {t:"Cota del terreno",v:zs.length?nf(Math.min.apply(null,zs),2)+" – "+nf(Math.max.apply(null,zs),2):"—",u:"m"}]);}
  var F=N.map(function(n,i){return [n,i];}).filter(function(p){var n=p[0];return (!q||ihsTxt(n.id).indexOf(q)>=0)&&(!ft||(n.tipo||"Sin tipo")===ft);});
  h+='<div class="card"><div class="card-title">Tabla de nodos</div><div class="card-sub">Cada fila es un punto de la red. Use el lápiz para editarlo y “+ Agregar nodo” para crear uno. Los valores en azul son datos insertados.</div>'+
    '<div class="ihsr-filtros"><div class="campo"><label>Buscar nodo</label><input type="text" value="'+esc(PRO.ihsRBuscaNodo||"")+'" placeholder="Ej.: M1" onchange="PRO.ihsRBuscaNodo=this.value;guardarPro();pintarNodos_IHSR()"></div>'+
    '<div class="campo"><label>Tipo de accesorio</label><select onchange="PRO.ihsRFiltroTipo=this.value;guardarPro();pintarNodos_IHSR()"><option value="">Todos los tipos</option>'+Object.keys(tipos).sort().map(function(k){return '<option'+(k===ft?' selected':'')+' value="'+esc(k)+'">'+esc(k)+' ('+tipos[k]+')</option>';}).join("")+'</select></div>'+
    '<span style="flex:1"></span><span class="rs-cuenta" style="align-self:center">'+F.length+' de '+N.length+' nodos</span>'+ihsRBotonCSV("ihsRNodosCSV()")+'</div>'+
    '<div class="rs-tscroll libre ihsr-scroll"><table class="rs-table"><thead><tr><th>#</th><th>Editar</th><th>Nodo</th><th class="izq">Tipo de accesorio</th><th>Este X<small>(m)</small></th><th>Norte Y<small>(m)</small></th><th>Cota del terreno<small>(m)</small></th></tr></thead><tbody>';
  F.forEach(function(p){var n=p[0],i=p[1];
    h+='<tr><td>'+(i+1)+'</td><td><button type="button" class="ihs-lapiz" title="Editar nodo" onclick="ihsRNodoEditar('+i+')">'+ico('manual')+'</button></td><td><b>'+esc(ihsTxt(n.id))+'</b></td><td class="izq">'+esc(n.tipo||"")+'</td><td class="ihsr-ins">'+rsF(ihsRNum(n.x),3)+'</td><td class="ihsr-ins">'+rsF(ihsRNum(n.y),3)+'</td><td class="ihsr-ins">'+rsF(ihsRNum(n.z),2)+'</td></tr>';});
  if(!N.length)h+='<tr><td colspan="7" style="text-align:center;color:var(--gris);padding:18px">Sin nodos. Use “+ Agregar nodo” o cargue un proyecto (.json).</td></tr>';
  h+='</tbody></table></div><div class="rs-bar-acc"><button type="button" class="btn-sec" onclick="ihsRNodoEditar(-1)">+ Agregar nodo</button><button type="button" class="btn-sec" onclick="ihsRNodoEliminar()">Eliminar nodos</button></div></div>';
  gid("pane-"+id).innerHTML=h;}

MODULOS.push({
  id:"nodos_residual_IHS",
  titulo:"Nodos y topografía",
  descripcion:"Trampas de grasas, yees, pozos de inspección y entrega final con coordenadas y cota del terreno.",
  grupo:"aguaresidual", orden:22, icono:"nod_IHS",
  iconoSvg:"<circle cx=\"6\" cy=\"6\" r=\"2.5\"/><circle cx=\"18\" cy=\"9\" r=\"2.5\"/><circle cx=\"9\" cy=\"18\" r=\"2.5\"/><path d=\"M3 21l6-6 4 2 8-9\"/>",
  valores:{ihsRNodos:[],ihsRBuscaNodo:"",ihsRFiltroTipo:""},
  indicador:true, imprimible:true,
  normalizar:function(PRO){if(!Array.isArray(PRO.ihsRNodos))PRO.ihsRNodos=[];},
  completo:function(PRO){return (PRO.ihsRNodos||[]).length>1;},
  pintar:pintarNodos_IHSR, recalcular:pintarNodos_IHSR
});
