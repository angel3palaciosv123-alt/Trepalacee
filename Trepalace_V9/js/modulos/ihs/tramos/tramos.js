/* ==========================================================
   IHS · TRAZADO Y TRAMOS  (tramos.js)
   Tabla editable de la red de agua fría: cada tramo con su punto inicial y final,
   el aparato que alimenta (si es un tramo de aparato), la cota del piso, la longitud
   y los accesorios. La tabla es de solo lectura: cada tramo se edita con el lápiz.
   Con ella se arma la red (acumulación hacia la fuente) y la ruta de cada aparato. Hoja de referencia: APOYO 1 (tramos y accesorios).
   ========================================================== */

/* ==========================================================
   1. VALIDACIÓN
   ========================================================== */
function erroresTramos_IHS(){
  var e=[],T=PRO.ihsTramos||[];
  T.forEach(function(t,i){
    var lb="Tramo "+(i+1);
    if(t.L!==""&&!(typeof t.L==="number"&&t.L>=0))e.push(lb+": la longitud debe ser un número mayor o igual que cero.");
    if(t.ap&&!(Number(t.n)>=1))e.push(lb+": el número de aparatos debe ser un entero mayor o igual que 1.");
    if(t.cota!==""&&!isFinite(Number(t.cota)))e.push(lb+": la cota del piso debe ser un número.");
    CLAVES_ACC_IHS.forEach(function(k){if(t[k]!==""&&!(Number(t[k])>=0&&Number(t[k])%1===0))e.push(lb+": la cantidad de accesorios debe ser un entero mayor o igual que cero.");});});
  return e.concat(ihsTopologia().e);}
function avisosTramos_IHS(){
  var T=PRO.ihsTramos||[],e=[];
  T.forEach(function(t,i){if(!(Number(t.L)>0))e.push("Tramo "+(i+1)+": sin longitud. Las pérdidas por fricción de este tramo serán cero.");});
  return e;}

/* ==========================================================
   2. TABLA DE TRAMOS (solo lectura) Y EDITOR CON LÁPIZ
   La tabla no se edita directamente: cada fila tiene un lápiz que abre la ventana
   "Editar tramo" con todas sus variables; "+ Agregar tramo" abre la misma ventana vacía.
   ========================================================== */
function tablaTramos_IHS(){
  var T=PRO.ihsTramos||[],gris='<span style="color:var(--gris)">—</span>';
  var h='<div class="card"><div class="card-title">Tramos de la red de agua fría</div>'+
    '<div class="card-sub">Cada fila es un tramo. Use el lápiz para editar sus datos y “+ Agregar tramo” para crear uno nuevo. Un <b>tramo de aparato</b> tiene el aparato que alimenta (su punto inicial es el nombre de la salida y su punto final el nudo al que llega); un <b>tramo de red</b> no tiene aparato y su punto inicial es el nudo al que llegan otros tramos. Todos los tramos deben terminar en el nudo de referencia de la fuente ('+esc(ihsNodoRef()||"sin definir")+').</div>'+
    '<div class="rs-tscroll libre"><table class="rs-table"><thead><tr><th>#</th><th>Editar</th><th>Punto inicial</th><th>Punto final</th><th class="izq">Aparato que alimenta</th><th>N.° aparatos</th><th>Cota del piso<small>(m)</small></th><th>Longitud<small>(m)</small></th>'+
    DP_IHS.T.ACCESORIOS.map(function(a){return '<th class="ihs-acc">'+a[1].replace("Válvula de ","Válv. ").replace("Reducción ","Red. ")+'<small>(und)</small></th>';}).join("")+'</tr></thead><tbody>';
  T.forEach(function(t,i){
    h+='<tr><td>'+(i+1)+'</td><td><button type="button" class="ihs-lapiz" title="Editar tramo '+(i+1)+'" aria-label="Editar tramo '+(i+1)+'" onclick="ihsEditarTramo('+i+')">'+ico('manual')+'</button></td>'+
      '<td>'+esc(ihsTxt(t.ini))+'</td><td>'+esc(ihsTxt(t.fin))+'</td><td class="izq">'+(t.ap?esc(t.ap):'<span style="color:var(--gris)">Tramo de red</span>')+'</td>'+
      '<td>'+(t.ap?nf(Number(t.n)||1,0):gris)+'</td><td>'+(t.ap?rsF(Number(t.cota)||0,2):gris)+'</td><td>'+rsF(Number(t.L)||0,2)+'</td>'+
      CLAVES_ACC_IHS.map(function(k){var v=Number(t[k])||0;return '<td>'+(v?'<b>'+nf(v,0)+'</b>':'<span style="color:var(--gris)">0</span>')+'</td>';}).join("")+'</tr>';});
  if(!T.length)h+='<tr><td colspan="'+(8+CLAVES_ACC_IHS.length)+'" style="text-align:center;color:var(--gris);padding:18px">Sin tramos. Use “+ Agregar tramo”.</td></tr>';
  h+='</tbody></table></div><div class="rs-bar-acc">'+
    '<button type="button" class="btn-sec" onclick="ihsEditarTramo(-1)">+ Agregar tramo</button>'+
    '<button type="button" class="btn-sec" onclick="ihsEliminarTramos()">Eliminar tramo</button></div></div>';
  return h;}

/* Eliminar tramos: ventana común con selección uno por uno o "Seleccionar todo" */
function ihsEliminarTramos(){
  rsEliminarFilas("ihsTramos","Eliminar tramos","Marque los tramos de la red de agua fría que desea eliminar.",
    function(t){return ihsTxt(t.ini)+" – "+ihsTxt(t.fin)+(t.ap?" · "+t.ap:" · tramo de red");});}

/* Ventana de edición de un tramo (i = −1: tramo nuevo) */
function ihsEditarTramo(i){
  var t=i>=0?(PRO.ihsTramos||[])[i]:tramoVacio_IHS();if(!t)return;
  var v=function(x){return x===undefined||x===null?"":String(x).replace(".",",");};
  var inp=function(id,lbl,val,extra){return '<div class="campo"><label>'+lbl+'</label><input id="ihsE-'+id+'" type="text" autocomplete="off" '+(extra||'inputmode="decimal"')+' value="'+esc(val)+'" placeholder="Ingrese un valor"></div>';};
  var ops='<option value="">— Tramo de red (sin aparato)</option>'+DP_IHS.T.APARATOS.map(function(a){return '<option'+(a[0]===t.ap?' selected':'')+'>'+esc(a[0])+'</option>';}).join("");
  var c='<div class="ihs-editor">'+
    '<div class="rsu-grupo">Identificación del tramo</div><div class="row">'+inp("ini","Punto inicial",ihsTxt(t.ini),'style="text-transform:uppercase"')+inp("fin","Punto final",ihsTxt(t.fin),'style="text-transform:uppercase"')+'</div>'+
    '<div class="row"><div class="campo"><label>Aparato que alimenta</label><select id="ihsE-ap" onchange="ihsEditorTipo()">'+ops+'</select></div></div>'+
    '<div class="row" id="ihsE-apdatos">'+inp("n","Número de aparatos",v(t.n||1),'inputmode="numeric"')+inp("cota","Cota del piso del aparato (m)",v(t.cota))+'</div>'+
    '<div class="rsu-grupo">Tubería</div><div class="row">'+inp("L","Longitud del tramo (m)",v(t.L))+'</div>'+
    '<div class="rsu-grupo">Accesorios del tramo (cantidad)</div><div class="ihs-acc-grid">'+
      DP_IHS.T.ACCESORIOS.map(function(a){return inp(a[0],a[1],v(Number(t[a[0]])||0),'inputmode="numeric"');}).join("")+'</div>'+
    '<div class="aviso" id="ihsE-err" style="display:none"></div>'+
    '<div class="ihs-editor-acc"><button type="button" class="btn-sec" onclick="cerrarRevision()">Cancelar</button><button type="button" class="ihs-guardar" onclick="ihsGuardarTramo('+i+')">'+(i>=0?'Guardar cambios':'Agregar tramo')+'</button></div></div>';
  uiRevision('ok','manual',i>=0?'Editar tramo '+(i+1):'Agregar tramo',i>=0?'Tramo '+esc(ihsTxt(t.ini)+' – '+ihsTxt(t.fin))+'. Modifique los valores y guarde.':'Ingrese los datos del nuevo tramo.',c);
  ihsEditorTipo();
  var x=gid("ihsE-ini");if(x)x.focus();
  document.querySelectorAll('.ihs-editor input').forEach(function(el){el.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();ihsGuardarTramo(i);}});});}
function ihsEditorTipo(){var a=gid("ihsE-ap"),d=gid("ihsE-apdatos");if(a&&d)d.style.display=a.value?"":"none";}
function ihsGuardarTramo(i){
  var val=function(id){var el=gid("ihsE-"+id);return el?String(el.value).trim():"";};
  var num=function(id){var s=val(id).replace(/\s/g,"").replace(",",".");return s===""?NaN:Number(s);};
  var e=[],t=tramoVacio_IHS();
  t.ini=val("ini").toUpperCase();t.fin=val("fin").toUpperCase();t.ap=val("ap");
  if(!t.ini||!t.fin)e.push("Ingrese el punto inicial y el punto final.");
  else if(t.ini===t.fin)e.push("El punto inicial y el punto final no pueden ser iguales.");
  var L=num("L");if(val("L")==="")L=0;
  if(!(L>=0))e.push("La longitud debe ser un número mayor o igual que cero.");t.L=L;
  if(t.ap){var n=num("n");if(!(n>=1&&n%1===0))e.push("El número de aparatos debe ser un entero mayor o igual que 1.");t.n=n;
    var c=num("cota");if(val("cota")==="")c=0;if(!isFinite(c))e.push("La cota del piso debe ser un número.");t.cota=c;}
  else{t.n=1;t.cota="";}
  DP_IHS.T.ACCESORIOS.forEach(function(a){var k=num(a[0]);if(val(a[0])==="")k=0;if(!(k>=0&&k%1===0))e.push(a[1]+": la cantidad debe ser un entero mayor o igual que cero.");t[a[0]]=k;});
  if(e.length){var b=gid("ihsE-err");b.innerHTML='<b>Revise los datos.</b> '+e.join(" ");b.style.display="";return;}
  PRO.ihsTramos=PRO.ihsTramos||[];
  if(i>=0)PRO.ihsTramos[i]=t;else PRO.ihsTramos.push(t);
  guardarPro();cerrarRevision();actualizarEstados();autoEjecutar();
  uiToast(i>=0?"Tramo "+(i+1)+" actualizado":"Tramo "+PRO.ihsTramos.length+" agregado");}

/* ==========================================================
   3. VENTANA
   ========================================================== */
function pintarTramos_IHS(){
  var id="tramos_IHS",topo=ihsTopologia(),T=PRO.ihsTramos||[];
  var h='<div class="titulo"><h1>TRAZADO Y TRAMOS DE LA RED</h1><p>Definición de los tramos de la red de agua potable (agua fría) de la edificación, desde cada aparato sanitario hasta la fuente de abastecimiento (medidor, tanque elevado o equipo de bombeo), con su longitud y sus accesorios.</p></div>'+CONV;
  var nAp=T.filter(function(t){return t.ap;}).reduce(function(s,t){return s+Math.max(1,Math.round(Number(t.n)||1));},0);
  var nodos={};T.forEach(function(t){if(!t.ap&&t.ini)nodos[ihsTxt(t.ini)]=1;if(t.fin)nodos[ihsTxt(t.fin)]=1;});
  var Ltot=T.reduce(function(s,t){return s+(Number(t.L)||0);},0);
  if(T.length){
    h+=topo.ok?'<div class="link-ok">Red completa: todos los tramos llegan al nudo de referencia <b>'+esc(topo.NR)+'</b>.</div>':'';
    h+=rsKpis([
      {t:"Tramos",v:nf(T.length,0),u:"und",s:nf(T.filter(function(t){return t.ap;}).length,0)+" de aparato · "+nf(T.filter(function(t){return !t.ap;}).length,0)+" de red"},
      {t:"Aparatos servidos",v:nf(nAp,0),u:"und"},
      {t:"Nudos",v:nf(Object.keys(nodos).length,0),u:"und"},
      {t:"Longitud total de tubería",v:rsF(Ltot,2),u:"m"}]);}
  if(!topo.ok&&T.length)h+='<div class="aviso"><b>Revise el trazado.</b><ul style="margin:6px 0 0 18px">'+topo.e.map(function(x){return '<li>'+esc(x)+'</li>';}).join("")+'</ul></div>';
  h+=tablaTramos_IHS();
  h+='<div class="card"><div class="card-title">Revisión</div>'+rsAcciones(id,"revisionTramos_IHS()")+'</div>';
  gid("pane-"+id).innerHTML=h;}

/* ==========================================================
   4. REVISIÓN, AVISOS Y RECALCULAR
   ========================================================== */
function revisionTramos_IHS(){abrirRevision("Trazado y tramos",erroresTramos_IHS().concat(avisosTramos_IHS()));}
function recalcularTramos_IHS(){rsRecalcular(pintarTramos_IHS,function(){return [];},"Trazado y tramos");}

/* ==========================================================
   5. REGISTRO DEL MÓDULO
   ========================================================== */
MODULOS.push({
  id:"tramos_IHS",
  titulo:"Trazado y tramos",
  descripcion:"Tramos de la red desde cada aparato hasta la fuente, con longitudes y accesorios.",
  grupo:"aguafria", orden:4, icono:"tram_IHS",
  iconoSvg:"<circle cx=\"5\" cy=\"6\" r=\"2\"/><circle cx=\"19\" cy=\"6\" r=\"2\"/><circle cx=\"12\" cy=\"18\" r=\"2\"/><path d=\"M7 6h10M6 8l5 8.3M18 8l-5 8.3\"/>",
  valores:{ihsTramos:[],ihsTramoMemo:""},
  indicador:true, imprimible:true,
  normalizar:function(PRO){if(!Array.isArray(PRO.ihsTramos))PRO.ihsTramos=[];PRO.ihsTramos.forEach(function(t){var v=tramoVacio_IHS();Object.keys(v).forEach(function(k){if(!(k in t))t[k]=v[k];});});},
  completo:function(PRO){return (PRO.ihsTramos||[]).length>0&&erroresTramos_IHS().length===0;},
  pintar:pintarTramos_IHS,
  recalcular:recalcularTramos_IHS,
  errores:function(){return erroresTramos_IHS().concat(avisosTramos_IHS());}
});
