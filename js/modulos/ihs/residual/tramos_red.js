/* ==========================================================
   IHS · AGUA RESIDUAL — TRAMOS DE LA RED DE DESAGÜES  (tramos_red.js)
   Cada tramo une un punto inicial y uno final (nodos), con su ramal, su longitud (o la distancia
   entre coordenadas) y las cotas de batea de la tubería. Las unidades de descarga se acumulan
   solas hacia aguas abajo; la cota de batea inicial se toma sola (trampa: terreno − profundidad
   de salida; nudo: la menor cota de batea de los tramos que llegan) salvo que se ingrese.
   Hoja de referencia: CÁLCULOS, columnas A a V (análisis del tramo).
   ========================================================== */

function ihsRTramoEditar(i){
  var t=i>=0?(PRO.ihsRTramos||[])[i]:tramoVacioR_IHS();if(!t)return;
  var v=function(x){return x===undefined||x===null?"":String(x).replace(".",",");};
  var inp=function(id,lbl,val,extra,ph){return '<div class="campo"><label>'+lbl+'</label><input id="ihsrT-'+id+'" type="text" autocomplete="off" '+(extra||'inputmode="decimal"')+' value="'+esc(val)+'" placeholder="'+(ph||"Ingrese un valor")+'"></div>';};
  var dl='<datalist id="ihsrT-nodos">'+(PRO.ihsRNodos||[]).slice(0,1500).map(function(n){return '<option value="'+esc(ihsTxt(n.id))+'">'+esc(n.tipo||"")+'</option>';}).join("")+'</datalist>';
  var dn='<div class="campo"><label>Diámetro nominal adoptado</label><select id="ihsrT-dn"><option value="">Automático (cálculo)</option>'+DP_IHSR.T.TUBOS.filter(function(x){return x[0]>=2;}).map(function(x){return '<option value="'+x[0]+'"'+(Number(t.dn)===x[0]?' selected':'')+'>'+x[1]+'"</option>';}).join("")+'</select></div>';
  var c='<div class="ihs-editor">'+dl+'<div class="rsu-grupo">Identificación del tramo</div><div class="row">'+inp("ramal","Ramal",v(t.ramal),'inputmode="text"')+
      inp("ini","Punto inicial",ihsTxt(t.ini),'list="ihsrT-nodos" style="text-transform:uppercase"')+inp("fin","Punto final",ihsTxt(t.fin),'list="ihsrT-nodos" style="text-transform:uppercase"')+'</div>'+
    '<div class="rsu-grupo">Tubería</div><div class="row">'+inp("L","Longitud (m)",v(t.L),null,"Vacío: distancia entre coordenadas")+
      inp("zi","Cota de batea inicial (m)",v(t.zi),null,"Vacío: automática")+inp("zf","Cota de batea final (m)",v(t.zf),null,"O ingrese la profundidad final")+inp("pf","Profundidad final de la batea (m)",v(t.pf),null,"Si no hay cota final")+'</div>'+
    '<div class="rsu-grupo">Ajustes del diseñador (opcionales)</div><div class="row">'+inp("ud","Unidades de descarga del tramo",v(t.ud),null,"Vacío: acumuladas")+dn+'</div>'+
    '<div class="card-sub" style="padding:0">La cota de batea inicial automática es la del terreno menos la profundidad de salida en las trampas de grasas, y en los demás nodos la menor cota de batea de los tramos que llegan. El diámetro automático nunca es menor que el de los tramos que llegan.</div>'+
    '<div class="aviso" id="ihsrT-err" style="display:none"></div>'+
    '<div class="ihs-editor-acc"><button type="button" class="btn-sec" onclick="cerrarRevision()">Cancelar</button><button type="button" class="ihs-guardar" onclick="ihsRTramoGuardar('+i+')">'+(i>=0?'Guardar cambios':'Agregar tramo')+'</button></div></div>';
  uiRevision('ok','manual',i>=0?'Editar tramo '+(i+1):'Agregar tramo',i>=0?'Tramo '+esc(ihsTxt(t.ini)+' – '+ihsTxt(t.fin))+'. Modifique los valores y guarde.':'Ingrese los datos del nuevo tramo.',c);
  var x=gid(i>=0?"ihsrT-zf":"ihsrT-ini");if(x)x.focus();
  document.querySelectorAll('.ihs-editor input').forEach(function(el){el.addEventListener('keydown',function(ev){if(ev.key==='Enter'){ev.preventDefault();ihsRTramoGuardar(i);}});});}
function ihsRTramoGuardar(i){
  var g=function(k){return String((gid("ihsrT-"+k)||{}).value||"").trim();},num=function(k){return g(k)===""?"":ihsRNum(g(k));},e=[];
  var t={ramal:g("ramal"),ini:g("ini").toUpperCase(),fin:g("fin").toUpperCase(),L:num("L"),zi:num("zi"),zf:num("zf"),pf:num("pf"),ud:num("ud"),dn:g("dn")===""?"":Number(g("dn"))};
  if(!t.ini||!t.fin)e.push("Ingrese el punto inicial y el punto final.");else if(t.ini===t.fin)e.push("El punto inicial y el final no pueden ser iguales.");
  var nodos={};(PRO.ihsRNodos||[]).forEach(function(n){nodos[ihsTxt(n.id)]=1;});
  if(t.ini&&!nodos[t.ini])e.push("El nodo «"+t.ini+"» no existe en la tabla de nodos.");
  if(t.fin&&!nodos[t.fin])e.push("El nodo «"+t.fin+"» no existe en la tabla de nodos.");
  ["L","zi","zf","pf","ud"].forEach(function(k){if(t[k]!==""&&!isFinite(t[k]))e.push("Revise el valor numérico de "+{L:"la longitud",zi:"la cota inicial",zf:"la cota final",pf:"la profundidad final",ud:"las unidades de descarga"}[k]+".");});
  if(t.L!==""&&!(t.L>0))e.push("La longitud debe ser mayor que cero.");
  if(t.zf===""&&t.pf==="")e.push("Ingrese la cota de batea final o la profundidad final de la tubería.");
  if(t.pf!==""&&!(t.pf>=0))e.push("La profundidad final no puede ser negativa.");
  if(t.ud!==""&&!(t.ud>0))e.push("Las unidades de descarga deben ser mayores que cero.");
  if(e.length){var b=gid("ihsrT-err");b.innerHTML="<b>Revise los datos.</b> "+e.join(" ");b.style.display="";return;}
  PRO.ihsRTramos=PRO.ihsRTramos||[];
  if(i>=0)PRO.ihsRTramos[i]=t;else PRO.ihsRTramos.push(t);
  guardarPro();cerrarRevision();actualizarEstados();autoEjecutar();uiToast(i>=0?"Tramo "+(i+1)+" actualizado":"Tramo "+PRO.ihsRTramos.length+" agregado");}
function ihsRTramoEliminar(){
  rsEliminarFilas("ihsRTramos","Eliminar tramos","Marque los tramos que desea eliminar de la red de desagües.",
    function(t){return "Ramal "+t.ramal+" · "+ihsTxt(t.ini)+" → "+ihsTxt(t.fin)+(t.L!==""?" · "+String(t.L).replace(".",",")+" m":"");});}
function ihsRTramosCSV(){
  var D=ihsRTodo(),T=(PRO.ihsRTramos||[]).map(function(t,i){return D.tramos[i]||{i:i,ini:ihsTxt(t.ini),fin:ihsTxt(t.fin),ramal:t.ramal};}).filter(ihsRPasaRamal);
  ihsRCSVTabla("Tramos_red_desagues",[["Tramo",function(c){return c.i+1;}],["Ramal",function(c){return c.ramal;}],["Punto inicial",function(c){return c.ini;}],["Punto final",function(c){return c.fin;}],
    ["Longitud (m)",function(c){return c.L;},2],["Cota terreno inicial (m)",function(c){return c.zTi;},3],["Cota terreno final (m)",function(c){return c.zTf;},3],
    ["Batea inicial (m)",function(c){return c.zi;},3],["Batea final (m)",function(c){return c.zf;},3],["Profundidad inicial (m)",function(c){return c.dTi;},3],["Profundidad final (m)",function(c){return c.dTf;},3],
    ["Pendiente (%)",function(c){return c.S*100;},3],["Unidades de descarga",function(c){return c.UD;},0],["Q (L/s)",function(c){return c.Q;},4],["Diámetro (pulg)",function(c){return c.Dfr||"";}]],T);}

function pintarTramos_IHSR(){
  var id="tramos_residual_IHS",T=PRO.ihsRTramos||[],D=ihsRTodo(),gris='<span style="color:var(--gris)">—</span>';
  var h='<div class="titulo"><h1>TRAMOS DE LA RED DE DESAGÜES</h1><p>Trazado de la red: punto inicial y final de cada tramo, ramal, longitud y cotas de batea. Las unidades de descarga se acumulan automáticamente desde las trampas de grasas hacia la entrega final.</p></div>'+ihsRPasos(id)+CONV;
  if(T.length&&D.tramos.length)
    h+=rsKpis([{t:"Tramos",v:nf(T.length,0),u:"und",s:ihsRRamales().length+" ramales"},{t:"Longitud total",v:nf(D.Ltot||0,2),u:"m"},
      {t:"Viviendas conectadas",v:nf(D.viviendas||0,0),u:"und",s:nf(D.UDviv,0)+" UD por vivienda"},{t:"Entregas finales",v:nf((D.salidas||[]).length,0),u:"und",s:(D.salidas||[]).join(", ")}]);
  h+=D.ok?ihsRResumenAvisos(D.av):ihsRBloqueo(D);
  var col=function(v,d,man){return '<td class="'+(man?'ihsr-ins':'ihsr-cal')+'">'+rsF(v,d)+'</td>';},n=0,F=PRO.ihsRFiltroRamal||"";
  h+='<div class="card"><div class="card-title">Tabla de tramos</div><div class="card-sub">Use el lápiz para editar un tramo y “+ Agregar tramo” para crear uno. <b style="color:#1D4ED8">Azul</b>: dato insertado por el diseñador · <b style="color:var(--verde-oscuro)">verde</b>: valor calculado por la página (batea inicial, unidades de descarga, caudal y diámetro).</div>'+
    '<div class="ihsr-filtros">'+ihsRSelRamal("pintarTramos_IHSR")+'<span style="flex:1"></span><span class="rs-cuenta" style="align-self:center">'+T.filter(ihsRPasaRamal).length+' de '+T.length+' tramos</span>'+ihsRBotonCSV("ihsRTramosCSV()")+'</div>'+
    '<div class="rs-tscroll libre ihsr-scroll"><table class="rs-table"><thead><tr><th>#</th><th>Editar</th><th>Ramal</th><th>Tramo</th><th>Longitud<small>(m)</small></th><th>Batea inicial<small>(m)</small></th><th>Batea final<small>(m)</small></th><th>Pendiente<small>(%)</small></th><th>UD</th><th>Q<small>(L/s)</small></th><th>Diámetro</th></tr></thead><tbody>';
  T.forEach(function(t,i){if(!ihsRPasaRamal(t))return;var c=D.tramos[i]||{};
    h+='<tr><td>'+(i+1)+'</td><td><button type="button" class="ihs-lapiz" title="Editar tramo '+(i+1)+'" onclick="ihsRTramoEditar('+i+')">'+ico('manual')+'</button></td><td>'+esc(String(t.ramal))+'</td>'+
      '<td class="ihsr-tram"><b>'+esc(ihsTxt(t.ini))+'</b><i>→</i><b>'+esc(ihsTxt(t.fin))+'</b></td>'+col(c.L,2,c.Lorigen!=="coordenadas")+col(c.zi,3,c.ziOrigen==="ingresada")+col(c.zf,3,true)+
      '<td>'+(isFinite(c.S)?'<span class="'+(c.S>0?'':'ihsr-mal')+'">'+nf(c.S*100,2)+'</span>':gris)+'</td>'+col(c.UD,0,c.UDorigen==="manual")+col(c.Q,4,false)+
      '<td class="'+(c.DnOrigen==="adoptado"?'ihsr-ins':'ihsr-cal')+'"><b>'+(c.Dfr?c.Dfr+'"':'—')+'</b></td></tr>';});
  if(!T.length)h+='<tr><td colspan="11" style="text-align:center;color:var(--gris);padding:18px">Sin tramos. Use “+ Agregar tramo” o cargue un proyecto (.json).</td></tr>';
  h+='</tbody></table></div><div class="rs-bar-acc"><button type="button" class="btn-sec" onclick="ihsRTramoEditar(-1)">+ Agregar tramo</button><button type="button" class="btn-sec" onclick="ihsRTramoEliminar()">Eliminar tramos</button></div></div>';
  h+='<div class="card"><div class="card-title">Revisión</div>'+rsAcciones(id,"revisionResidual_IHS()")+'</div>';
  gid("pane-"+id).innerHTML=h;}

function revisionResidual_IHS(){var D=ihsRTodo();abrirRevision("Red de desagües",D.e.concat(D.av).concat(trAvisosResidual_IHS()));}

MODULOS.push({
  id:"tramos_residual_IHS",
  titulo:"Tramos de la red",
  descripcion:"Trazado de la red de desagües: ramales, longitudes, cotas de batea y unidades de descarga acumuladas.",
  grupo:"aguaresidual", orden:23, icono:"trr_IHS",
  iconoSvg:"<path d=\"M3 6h6l3 6h9\"/><path d=\"M12 12l-3 6H3\"/><circle cx=\"3\" cy=\"6\" r=\"1.5\"/><circle cx=\"3\" cy=\"18\" r=\"1.5\"/><circle cx=\"21\" cy=\"12\" r=\"1.5\"/>",
  valores:{ihsRTramos:[]},
  indicador:true, imprimible:true,
  normalizar:function(PRO){if(!Array.isArray(PRO.ihsRTramos))PRO.ihsRTramos=[];},
  completo:function(PRO){return (PRO.ihsRTramos||[]).length>0&&ihsRTodo().ok;},
  pintar:pintarTramos_IHSR, recalcular:pintarTramos_IHSR,
  errores:function(){return [];}
});
