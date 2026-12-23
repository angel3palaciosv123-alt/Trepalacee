/* ==========================================================
   IHS · AGUA RESIDUAL — ajustes de arranque y componentes comunes  (comun_residual.js)
   - Grupo del menú "Agua residual (desagües)" (se agrega en tiempo de carga; no se toca configuracion.js).
   - Estilos propios de las tablas largas de nodos y tramos.
   - Tarjeta de Términos de referencia "Agua residual (red de desagües)".
   - Ventana para pegar tablas desde Excel (nodos y tramos).
   Requiere: TR_IHS, DP_IHSR, motor_residual.js y los componentes de rs/comun/ui_rs.js.
   ========================================================== */
(function(){
  if(typeof GRUPOS!=="undefined"&&!GRUPOS.some(function(g){return g.id==="aguaresidual";})){
    var i=GRUPOS.findIndex(function(g){return g.id==="aguafria";});
    GRUPOS.splice(i+1,0,{id:"aguaresidual",menu:"Agua residual (desagües)",inicio:"Agua residual (red de desagües)"});}
  var st=document.createElement("style");st.id="estilos-ihs-residual";
  st.textContent=[
    ".ihsr-scroll{max-height:560px;overflow:auto}",
    ".ihsr-scroll thead th{position:sticky;top:0;z-index:2}",
    ".ihsr-filtros{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end;padding:0 20px 12px}",
    ".ihsr-filtros .campo{min-width:170px;flex:0 1 220px}",
    ".ihsr-ok{color:var(--verde-oscuro);font-weight:700}.ihsr-mal{color:#B91C1C;font-weight:700}",
    ".ihsr-tag{display:inline-block;padding:1px 7px;border-radius:999px;font-size:10.5px;background:var(--verde-muy-claro);color:var(--verde-oscuro);border:1px solid var(--borde)}",
    ".ihsr-tag.man{background:#FEF3C7;color:#92400E;border-color:#FDE68A}",
    ".ihsr-svg{border:1px solid var(--borde);border-radius:12px;background:#FBFDFC;overflow:hidden;touch-action:none}",
    ".ihsr-svg .tr{cursor:pointer}.ihsr-svg .tr:hover{stroke-width:5!important}",
    ".ihsr-ley{display:flex;flex-wrap:wrap;gap:12px;padding:8px 20px;font-size:12px;color:var(--gris)}",
    ".ihsr-ley i{display:inline-block;width:22px;height:4px;border-radius:2px;margin-right:6px;vertical-align:middle}",
    ".ihsr-pasos{display:flex;align-items:center;flex-wrap:wrap;gap:4px;margin:0 20px 14px;padding:6px;background:var(--blanco);border:1px solid var(--borde);border-radius:14px;box-shadow:var(--sombra-sm)}",
    ".ihsr-paso{display:flex;align-items:center;gap:8px;height:38px;padding:0 12px;border:0;border-radius:10px;background:none;font:inherit;font-size:12.5px;font-weight:600;color:var(--gris);cursor:pointer}",
    ".ihsr-paso:hover{background:var(--verde-muy-claro);color:var(--verde-oscuro)}",
    ".ihsr-paso .n{display:grid;place-items:center;width:22px;height:22px;border-radius:50%;border:1.5px solid var(--borde);font-size:11px;font-weight:800;background:var(--blanco)}",
    ".ihsr-paso.ok .n{background:var(--verde-claro);border-color:var(--verde);color:var(--verde-oscuro)}",
    ".ihsr-paso.on{background:var(--verde-oscuro);color:#fff}.ihsr-paso.on .n{border-color:#fff;color:var(--verde-oscuro);background:#fff}",
    ".ihsr-flecha{color:var(--borde);font-size:18px;font-weight:700}",
    ".ihsr-resumen{display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;margin:0 20px 14px;padding:12px 16px;background:#FFFBEB;border:1px solid #FDE68A;border-left:4px solid #F59E0B;border-radius:12px;font-size:12.5px;color:#78350F}",
    ".ihsr-resumen-t{flex:1 1 100%}.ihsr-chips{display:flex;flex-wrap:wrap;gap:6px;flex:1}",
    ".ihsr-chip{padding:4px 10px;border-radius:999px;background:#fff;border:1px solid #FDE68A;font-size:11.5px}",
    ".rs-table td.ihsr-ins{color:#1D4ED8!important;font-weight:700}.rs-table td.ihsr-cal{color:#15803D!important;font-weight:600}",
    ".ihsr-esq{display:grid;grid-template-columns:minmax(260px,1fr) minmax(320px,1.5fr);gap:14px;padding:0 20px 18px;align-items:center}.ihsr-esq>div{background:#F8FAFC;border:1px solid var(--borde);border-radius:12px;padding:10px;display:flex;justify-content:center}",
    ".ihsr-esq .ihsr-svg{border:0;background:none;width:100%;height:auto}",
    "@media(max-width:900px){.ihsr-esq{grid-template-columns:1fr}}",
    ".ihsr-tram{white-space:nowrap}.ihsr-tram b{color:var(--texto)}.ihsr-tram i{font-style:normal;color:var(--gris);margin:0 4px}"].join("\n");
  document.head.appendChild(st);
})();

/* Colores por diámetro (planta de la red y leyenda) */
var IHSR_COL={2:"#16A34A",2.5:"#65A30D",3:"#0891B2",4:"#2563EB",6:"#7C3AED",8:"#DB2777"};
function ihsRCol(dn){return IHSR_COL[dn]||"#475569";}

/* ==========================================================
   1. TARJETA DE TÉRMINOS DE REFERENCIA
   ========================================================== */
function trCardResidual_IHS(){
  var n=ihsRn(),nu=DP_IHSR.nu(PRO.ihsRT);
  return '<div class="card"><div class="card-title">Agua residual (red de desagües)</div>'+
    '<div class="card-sub">Parámetros de la red de desagües de las viviendas hasta los pozos de inspección y la entrega final: material de la tubería (coeficiente de Manning), velocidad de diseño para el diámetro mínimo, profundidad de la batea a la salida de las trampas de grasas y longitud del tubo comercial.</div>'+
    '<div class="row">'+trSel_IHS("Material de la tubería (Manning)","ihsRMat",Object.keys(DP_IHSR.T.MANNING))+trRO_IHS("Coeficiente de Manning n",n>0?nf(n,4):"")+
      rsCampo("Velocidad de diseño para el diámetro mínimo (m/s)","ihsRVd")+'</div>'+
    '<div class="row">'+rsCampo("Profundidad de la batea a la salida de la trampa de grasas (m)","ihsRProfIni")+rsCampo("Temperatura del agua (°C)","ihsRT")+
      trRO_IHS("Viscosidad cinemática (m²/s)",isFinite(nu)&&PRO.ihsRT!==""?nu.toExponential(3).replace(".",","):"")+rsCampo("Longitud del tubo comercial (m)","ihsRLtubo")+'</div></div>';}
function trAvisosResidual_IHS(){
  var e=[],v=function(k){return !(PRO[k]===""||PRO[k]===null||PRO[k]===undefined);};
  if(v("ihsRVd")&&!(Number(PRO.ihsRVd)>=0.5&&Number(PRO.ihsRVd)<=5))e.push("La velocidad de diseño debe estar entre 0,5 y 5 m/s (la hoja de referencia usa 2 m/s).");
  if(v("ihsRProfIni")&&!(Number(PRO.ihsRProfIni)>=0&&Number(PRO.ihsRProfIni)<=2))e.push("La profundidad de la batea a la salida de la trampa debe estar entre 0 y 2 m.");
  if(v("ihsRT")&&!(Number(PRO.ihsRT)>=0&&Number(PRO.ihsRT)<=40))e.push("La temperatura del agua debe estar entre 0 y 40 °C.");
  if(v("ihsRLtubo")&&!(Number(PRO.ihsRLtubo)>0))e.push("La longitud del tubo comercial debe ser mayor que cero.");
  return e;}
TR_IHS.registrarTarjeta({id:"residual",orden:6,pintar:trCardResidual_IHS,avisos:trAvisosResidual_IHS,titulo:"Agua residual (red de desagües)"});

/* ==========================================================
   2. AVISO DE BLOQUEO COMÚN
   ========================================================== */
function ihsRBloqueo(D){
  if(D.ok)return "";
  return '<div class="aviso"><b>La red de desagües no se puede calcular todavía.</b><ul style="margin:6px 0 0 18px">'+D.e.slice(0,12).map(function(x){return '<li>'+esc(x)+'</li>';}).join("")+(D.e.length>12?'<li>… y '+(D.e.length-12)+' más (vea REVISIÓN DE ERRORES).</li>':'')+'</ul>'+
    '<button onclick="irVista(\'terminos_referencia_IHS\')">Términos de referencia</button> <button onclick="irVista(\'nodos_residual_IHS\')">Nodos</button> <button onclick="irVista(\'tramos_residual_IHS\')">Tramos</button></div>';}
function ihsRAvisos(av,max){
  if(!av.length)return "";max=max||8;
  return '<div class="aviso"><b>Verificaciones y advertencias ('+av.length+').</b><ul style="margin:6px 0 0 18px">'+av.slice(0,max).map(function(x){return '<li>'+esc(x)+'</li>';}).join("")+(av.length>max?'<li>… y '+(av.length-max)+' más (vea REVISIÓN DE ERRORES).</li>':'')+'</ul></div>';}

/* ==========================================================
   3. RUTA DE TRABAJO (pasos de la red de desagües)
   Barra con los cinco pasos, su estado (● listo / ○ pendiente) y acceso con un clic.
   ========================================================== */
var IHSR_PASOS=[["ud_residual_IHS","Unidades de descarga"],["nodos_residual_IHS","Nodos"],["tramos_residual_IHS","Tramos"],["hidraulica_residual_IHS","Cálculo hidráulico"],["red_residual_IHS","Planta y cantidades"]];
function ihsRPasos(actual){
  var D=null;try{D=ihsRTodo();}catch(_){}
  var ok={ud_residual_IHS:ihsRUDviv()>0,nodos_residual_IHS:(PRO.ihsRNodos||[]).length>1,tramos_residual_IHS:!!(D&&D.ok&&D.tramos.length),hidraulica_residual_IHS:!!(D&&D.ok&&D.tramos.length),red_residual_IHS:!!(D&&D.ok&&D.tramos.length)};
  return '<div class="ihsr-pasos">'+IHSR_PASOS.map(function(p,i){var cls=(p[0]===actual?' on':'')+(ok[p[0]]?' ok':'');
    return '<button type="button" class="ihsr-paso'+cls+'" onclick="irVista(\''+p[0]+'\')"><span class="n">'+(ok[p[0]]?'✓':(i+1))+'</span><span class="t">'+p[1]+'</span></button>';}).join('<span class="ihsr-flecha">›</span>')+'</div>';}

/* ==========================================================
   4. RESUMEN DE ADVERTENCIAS (compacto; el detalle en REVISIÓN DE ERRORES)
   ========================================================== */
function ihsRResumenAvisos(av){
  if(!av.length)return '<div class="link-ok">Sin advertencias en los datos de la red.</div>';
  var g=[["Nodos con más de un tramo de salida",/salen \d+ tramos/],["Longitudes distintas a la distancia entre coordenadas",/difiere de la distancia/],
    ["Tramos con Yn mayor que 0,75·D",/supera 0,75/],["Tramos sin capacidad (caudal mayor que tubo lleno)",/supera la capacidad/],["Diámetros menores que el de llegada",/menor que el de un tramo que llega/]];
  var filas=g.map(function(x){return [x[0],av.filter(function(a){return x[1].test(a);}).length];}).filter(function(x){return x[1];});
  var otros=av.length-filas.reduce(function(s,x){return s+x[1];},0);if(otros>0)filas.push(["Otras advertencias",otros]);
  return '<div class="ihsr-resumen"><div class="ihsr-resumen-t"><b>'+av.length+' advertencia'+(av.length>1?'s':'')+' en los datos</b> · no impiden el cálculo, pero conviene revisarlas.</div>'+
    '<div class="ihsr-chips">'+filas.map(function(x){return '<span class="ihsr-chip">'+esc(x[0])+' <b>'+x[1]+'</b></span>';}).join("")+'</div>'+
    '<button type="button" class="btn-sec" onclick="revisionResidual_IHS()">Ver el detalle</button></div>';}

/* ==========================================================
   5. EXPORTAR UNA TABLA A CSV (Excel)
   cols: [[título, función(fila) → valor, decimales]] · filas: arreglo
   ========================================================== */
function ihsRCSVTabla(nombre,cols,filas){
  var q=function(s){return '"'+String(s===undefined||s===null?"":s).replace(/<[^>]*>/g,"").replace(/"/g,'""')+'"';};
  var L=[cols.map(function(c){return q(c[0]);}).join(";")].concat(filas.map(function(f){return cols.map(function(c){var v=c[1](f);
    return typeof v==="number"?(isFinite(v)?String(c[2]===undefined?v:rnd(v,c[2])).replace(".",","):""):q(v);}).join(";");}));
  var a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+L.join("\r\n")],{type:"text/csv;charset=utf-8"}));
  a.download=nombre+"_"+String(PRO.nombrePob||"proyecto").replace(/[^\wáéíóúñÁÉÍÓÚÑ-]+/g,"_")+".csv";document.body.appendChild(a);a.click();
  setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);uiToast("Tabla exportada a CSV (se abre en Excel)");}
function ihsRBotonCSV(fn){return '<button type="button" class="btn-sec rs-csv" onclick="'+fn+'">'+ico('bajar')+'CSV</button>';}

/* Selector de ramal (filtro común de las tablas largas) */
function ihsRRamales(){var s={};(PRO.ihsRTramos||[]).forEach(function(t){var r=String(t.ramal===undefined?"":t.ramal).trim();if(r!=="")s[r]=1;});
  return Object.keys(s).sort(function(a,b){return (Number(a)-Number(b))||a.localeCompare(b);});}
function ihsRSelRamal(onchange){
  var R=ihsRRamales(),v=PRO.ihsRFiltroRamal||"";
  return '<div class="campo"><label>Ramal</label><select onchange="PRO.ihsRFiltroRamal=this.value;guardarPro();'+onchange+'()"><option value="">Todos los ramales</option>'+R.map(function(r){return '<option'+(r===v?' selected':'')+'>'+esc(r)+'</option>';}).join("")+'</select></div>';}
function ihsRPasaRamal(t){var v=PRO.ihsRFiltroRamal||"";return !v||String(t.ramal).trim()===v;}
