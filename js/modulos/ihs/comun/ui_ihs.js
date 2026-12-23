/* ==========================================================
   IHS · AVISOS Y VALIDACIÓN DEL MÉTODO  (ui_ihs.js)
   Los componentes de interfaz (tarjetas resumen, chips, campos sin flechas, tablas
   editables, recálculo con advertencia) son los compartidos de js/modulos/rs/comun/ui_rs.js.
   ========================================================== */

/* ==========================================================
   1. VALIDACIÓN DEL MÉTODO (ventana al abrir un módulo de cálculo sin método adoptado)
   ========================================================== */
function ihsValidarMetodo(){
  var falta=ihsFaltaMetodos().concat(ihsFaltaLoc());
  if(!falta.length){if(gid("ihs-validar"))cerrarRevision();return false;}
  var cuerpo='<div id="ihs-validar">'+trCardMetodos_IHS()+'</div>';
  if(gid("ihs-validar")){gid("ihs-validar").outerHTML=cuerpo;return true;}
  uiRevision('adv','info','Validación del método de cálculo','Antes de calcular, adopte el método del caudal máximo probable y el de las pérdidas locales. La elección queda guardada en Términos de referencia.',cuerpo);
  return true;}
/* Al elegir dentro de la ventana se actualiza su contenido; se cierra cuando todo está adoptado */
(function(){var f=elegir_IHS;window.elegir_IHS=function(k,v){f(k,v);if(gid("ihs-validar"))ihsValidarMetodo();};})();
document.addEventListener("change",function(e){if(e.target&&e.target.closest&&e.target.closest("#ihs-validar"))setTimeout(ihsValidarMetodo,0);},true);

/* ==========================================================
   2. AVISOS
   ========================================================== */
function ihsAvisoRed(e){
  return '<div class="aviso"><b>La red de tramos no está completa.</b><ul style="margin:6px 0 0 18px">'+e.map(function(x){return '<li>'+x+'</li>';}).join("")+'</ul>'+
    '<button onclick="irVista(\'tramos_IHS\')">Ir a trazado y tramos</button></div>';}
function ihsAvisoMetodo(e){
  return rsFalta(e,"terminos_referencia_IHS","Ir a términos de referencia");}
/* Estado general para los módulos de cálculo: devuelve html del aviso o "" si se puede calcular */
function ihsBloqueo(D,necesitaP){
  if(!D.ok)return D.etapa==="red"?ihsAvisoRed(D.e):ihsAvisoMetodo(D.e);
  if(necesitaP&&!D.okP)return ihsAvisoMetodo(D.eP);
  return "";}

/* ==========================================================
   3. SELECTOR DEL TRAMO DE LA MEMORIA
   ========================================================== */
function ihsSelTramo(D){
  var i=ihsTramoMemo(D);
  return '<div class="campo rs-selanio"><label>Tramo que se detalla en la memoria</label><select onchange="PRO.ihsTramoMemo=Number(this.value);guardarPro();autoRecalcular()">'+
    D.Q.map(function(c){return '<option value="'+c.i+'"'+(c.i===i?' selected':'')+'>Tramo '+(c.i+1)+': '+esc(ihsTramoTxt(c))+(c.ap?' ('+esc(c.ap)+')':'')+'</option>';}).join("")+'</select></div>';}
function ihsTramoMemo(D){
  var i=Number(PRO.ihsTramoMemo);
  if(D.Q[i])return i;
  var r=D.Q.filter(function(c){return c.fin===D.topo.NR;})[0];return r?r.i:0;}
