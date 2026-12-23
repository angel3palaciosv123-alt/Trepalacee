/* ==========================================================
   RSU · AVISOS Y SELECTORES PROPIOS  (ui_rsu.js)
   Los componentes de interfaz (tarjetas resumen, tablas con filtros y CSV, gráficos,
   campos sin flechas, tablas editables, recálculo con advertencia) son los compartidos
   de js/modulos/rs/comun/ui_rs.js. Aquí solo van los avisos que apuntan a ventanas de RSU.
   ========================================================== */

/* ==========================================================
   1. AVISOS
   ========================================================== */
function rsuFaltaProy(){
  return '<div class="aviso"><b>Aún no hay población de diseño.</b> La caracterización y la proyección de residuos se calculan con la serie anual de población. Genere la proyección en la ventana <i>Proyección poblacional</i> o ingrese la población manualmente en <i>Términos de referencia</i>.'+
    '<br><button onclick="irVista(\'proyeccion_poblacional_RSU\')">Ir a proyección poblacional</button> <button onclick="irVista(\'terminos_referencia_RSU\')">Ir a términos de referencia</button></div>';}

/* ==========================================================
   2. SELECTOR DEL AÑO DE LA MEMORIA
   ========================================================== */
function rsuSelAnio(D){
  var a=rsuAnioMemo(D);
  return '<div class="campo rs-selanio"><label>Año que se detalla en la memoria</label><select onchange="PRO.rsuAnioMemo=Number(this.value);guardarPro();autoRecalcular()">'+
    D.serie.map(function(r){return '<option value="'+r.anio+'"'+(r.anio===a?' selected':'')+'>'+r.anio+' (año '+r.t+')</option>';}).join("")+'</select></div>';}
