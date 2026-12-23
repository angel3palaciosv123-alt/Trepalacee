/* ==========================================================
   IHS · AGUA RESIDUAL — UNIDADES DE DESCARGA DE LA VIVIENDA TIPO  (unidades_descarga.js)
   Aparatos sanitarios que descargan a la trampa de grasas de cada vivienda, su cantidad y sus
   unidades de descarga (UD). Total de UD por vivienda = Σ cantidad × UD (hoja: B14 = 11 UD).
   Tabla de solo lectura con lápiz por fila, “+ Agregar aparato” y “Eliminar aparato”.
   ========================================================== */

function ihsRApEditar(i){
  var a=i>=0?(PRO.ihsRAparatos||[])[i]:{ap:"",n:1,ud:""};if(!a)return;
  var lista=DP_IHSR.T.APARATOS.map(function(x){return x[0];});
  var c='<div class="ihs-editor"><div class="rsu-grupo">Aparato sanitario</div><div class="row">'+
    '<div class="campo"><label>Aparato</label><input id="ihsrA-ap" list="ihsrA-lista" type="text" autocomplete="off" value="'+esc(a.ap||"")+'" placeholder="Escriba o elija un aparato" onchange="ihsRApSugerir()"><datalist id="ihsrA-lista">'+lista.map(function(x){return '<option value="'+esc(x)+'">';}).join("")+'</datalist></div>'+
    '<div class="campo"><label>Cantidad máxima por vivienda</label><input id="ihsrA-n" type="text" inputmode="numeric" value="'+esc(a.n)+'"></div>'+
    '<div class="campo"><label>Unidades de descarga del aparato (UD)</label><input id="ihsrA-ud" type="text" inputmode="decimal" value="'+esc(String(a.ud).replace(".",","))+'" placeholder="Según la tabla"></div></div>'+
    '<div class="aviso" id="ihsrA-err" style="display:none"></div>'+
    '<div class="ihs-editor-acc"><button type="button" class="btn-sec" onclick="cerrarRevision()">Cancelar</button><button type="button" class="ihs-guardar" onclick="ihsRApGuardar('+i+')">'+(i>=0?'Guardar cambios':'Agregar aparato')+'</button></div></div>';
  uiRevision('ok','manual',i>=0?'Editar aparato '+(i+1):'Agregar aparato','Las unidades de descarga se proponen según la tabla de Datos preliminares; puede ajustarlas.',c);
  document.querySelectorAll('.ihs-editor input').forEach(function(el){el.addEventListener('keydown',function(ev){if(ev.key==='Enter'){ev.preventDefault();ihsRApGuardar(i);}});});}
function ihsRApSugerir(){var a=gid("ihsrA-ap"),u=gid("ihsrA-ud");if(!a||!u)return;var v=DP_IHSR.ud(a.value.trim());if(isFinite(v)&&!u.value.trim())u.value=String(v);}
function ihsRApGuardar(i){
  var ap=String(gid("ihsrA-ap").value).trim(),n=ihsRNum(gid("ihsrA-n").value),ud=ihsRNum(gid("ihsrA-ud").value),e=[];
  if(!ap)e.push("Ingrese el nombre del aparato.");
  if(!(n>=1&&n%1===0))e.push("La cantidad debe ser un entero mayor o igual que 1.");
  if(!(ud>0))e.push("Las unidades de descarga deben ser un número mayor que cero.");
  if(e.length){var b=gid("ihsrA-err");b.innerHTML="<b>Revise los datos.</b> "+e.join(" ");b.style.display="";return;}
  PRO.ihsRAparatos=PRO.ihsRAparatos||[];var o={ap:ap,n:n,ud:ud};
  if(i>=0)PRO.ihsRAparatos[i]=o;else PRO.ihsRAparatos.push(o);
  guardarPro();cerrarRevision();actualizarEstados();autoEjecutar();uiToast(i>=0?"Aparato actualizado":"Aparato agregado");}
function ihsRApTipicos(){
  PRO.ihsRAparatos=[["Ducha",1],["Lavamanos",1],["Lavaplatos",1],["Lavadero",1],["Lavadora",1]].map(function(x){return {ap:x[0],n:x[1],ud:DP_IHSR.ud(x[0])};});
  guardarPro();actualizarEstados();autoEjecutar();uiToast("Vivienda tipo cargada (5 aparatos)");}
function ihsRApEliminar(){rsEliminarFilas("ihsRAparatos","Eliminar aparatos","Marque los aparatos que desea quitar de la vivienda tipo.",function(a){return a.ap+" · "+a.n+" × "+String(a.ud).replace(".",",")+" UD";});}

function pintarUD_IHSR(){
  var id="ud_residual_IHS",A=PRO.ihsRAparatos||[],tot=ihsRUDviv();
  var h='<div class="titulo"><h1>UNIDADES DE DESCARGA DE LA VIVIENDA</h1><p>Aparatos sanitarios que descargan a la trampa de grasas de cada vivienda y sus unidades de descarga. El total por vivienda es la carga de cada tramo que inicia en una trampa de grasas.</p></div>'+ihsRPasos(id)+CONV;
  if(A.length)h+=rsKpis([{t:"Aparatos por vivienda",v:nf(A.reduce(function(s,a){return s+(Number(a.n)||0);},0),0),u:"und"},
    {t:"Unidades de descarga por vivienda",v:nf(tot,1).replace(/,0$/,""),u:"UD",s:"Σ cantidad × UD"},
    {t:"Caudal de una vivienda",v:nf(Math.ceil(0.1163*Math.pow(tot,0.6875)*1e4-1e-9)/1e4,4),u:"L/s",s:"Q = 0,1163 · UD^0,6875"}]);
  h+='<div class="card"><div class="card-title">Aparatos sanitarios de la vivienda tipo</div><div class="card-sub">Use el lápiz para editar un aparato y “+ Agregar aparato” para incluir otro. “Vivienda tipo” carga ducha, lavamanos, lavaplatos, lavadero y lavadora (11 UD).</div>'+
    '<div class="rs-tscroll libre"><table class="rs-table"><thead><tr><th>#</th><th>Editar</th><th class="izq">Aparato sanitario</th><th>Cantidad máxima</th><th>UD del aparato</th><th>Total UD</th></tr></thead><tbody>';
  A.forEach(function(a,i){h+='<tr><td>'+(i+1)+'</td><td><button type="button" class="ihs-lapiz" title="Editar aparato" onclick="ihsRApEditar('+i+')">'+ico('manual')+'</button></td><td class="izq">'+esc(a.ap)+'</td><td>'+nf(Number(a.n),0)+'</td><td>'+rsF(Number(a.ud),1)+'</td><td><b>'+rsF(Number(a.n)*Number(a.ud),1)+'</b></td></tr>';});
  if(!A.length)h+='<tr><td colspan="6" style="text-align:center;color:var(--gris);padding:18px">Sin aparatos. Use “+ Agregar aparato” o “Vivienda tipo”.</td></tr>';
  else h+='<tr><td colspan="5" style="text-align:right"><b>Total unidades de descarga por vivienda</b></td><td><b>'+rsF(tot,1)+'</b></td></tr>';
  h+='</tbody></table></div><div class="rs-bar-acc"><button type="button" class="btn-sec" onclick="ihsRApEditar(-1)">+ Agregar aparato</button><button type="button" class="btn-sec" onclick="ihsRApEliminar()">Eliminar aparato</button><button type="button" class="btn-sec" onclick="ihsRApTipicos()">Vivienda tipo</button></div></div>';
  gid("pane-"+id).innerHTML=h;}

MODULOS.push({
  id:"ud_residual_IHS",
  titulo:"Unidades de descarga",
  descripcion:"Aparatos sanitarios de la vivienda tipo y unidades de descarga que llegan a cada trampa de grasas.",
  grupo:"aguaresidual", orden:21, icono:"udr_IHS",
  iconoSvg:"<path d=\"M5 4h14v6a7 7 0 0 1-14 0z\"/><path d=\"M12 17v4M8 21h8\"/>",
  valores:{ihsRAparatos:[],ihsRMat:"",ihsRVd:"",ihsRProfIni:"",ihsRT:"",ihsRLtubo:"",ihsRFiltroRamal:""},
  indicador:true, imprimible:true,
  normalizar:function(PRO){if(!Array.isArray(PRO.ihsRAparatos))PRO.ihsRAparatos=[];},
  completo:function(PRO){return ihsRUDviv()>0;},
  pintar:pintarUD_IHSR, recalcular:pintarUD_IHSR
});
