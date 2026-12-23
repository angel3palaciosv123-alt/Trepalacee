/* ==========================================================
   IHS · ESTILOS  (estilos_ihs.js)
   IHS usa el estilo general de css/estilos.css y los componentes compartidos de
   js/modulos/rs/comun/ (ui_rs.js y estilos_rs.js: tarjetas resumen, tablas, campos sin
   flechas, chips). Aquí solo se agregan los ajustes de la tabla ancha de tramos.
   ========================================================== */
(function(){
  /* 1. Tabla de tramos (muchas columnas) y fila de la ruta crítica */
  var st=document.createElement("style");st.id="estilos-ihs";
  st.textContent=".rs-inp.ihs-nodo{width:128px;text-align:left;text-transform:uppercase}\n.rs-inp.ihs-mini{width:46px;text-align:center}\n.ihs-ap{height:30px;max-width:230px;border:1px solid var(--borde);border-radius:7px;background:var(--blanco);font:inherit;font-size:12px;padding:0 6px}\n.ihs-ap:focus{outline:none;border-color:var(--verde);box-shadow:0 0 0 3px var(--verde-claro)}\n.rs-table thead th.ihs-acc{background:#166534}\n.rs-table tr.ihs-crit td{background:#ECFDF5!important;font-weight:700}\n.ihs-ruta{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:4px 20px 16px;font-size:12.5px}\n.ihs-ruta span{padding:4px 10px;border-radius:999px;background:var(--verde-claro);color:var(--verde-oscuro);font-weight:700}\n.ihs-ruta i{color:var(--gris);font-style:normal}\n#ihs-validar .card{box-shadow:none;border:0;margin:0}\n.ihs-lapiz{display:inline-grid;place-items:center;width:30px;height:30px;border:1px solid var(--borde);border-radius:8px;background:var(--blanco);color:var(--verde-oscuro);cursor:pointer}\n.ihs-lapiz:hover{background:var(--verde-claro);border-color:var(--verde)}\n.ihs-lapiz svg{width:16px;height:16px}\n.ihs-editor .row{gap:10px;padding-left:0;padding-right:0;margin-left:0;margin-right:0}\n.revision-modal:has(.ihs-editor) .rev-foot{display:none}\n.ihs-editor .rsu-grupo{margin:12px 0 4px;font-size:11px;font-weight:800;color:var(--gris);text-transform:uppercase;letter-spacing:.04em}\n.ihs-acc-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}\n.ihs-acc-grid .campo{margin:0}\n@media(max-width:640px){.ihs-acc-grid{grid-template-columns:1fr 1fr}}\n.ihs-editor-acc{display:flex;justify-content:flex-end;gap:10px;margin-top:14px}\n.ihs-guardar{background:var(--verde-oscuro);color:#fff;border:0;border-radius:9px;height:40px;padding:0 18px;font:inherit;font-weight:800;font-size:13px;cursor:pointer}\n.ihs-guardar:hover{background:#14532D}";
  document.head.appendChild(st);
})();

/* 2. Módulos que solo aplican a edificios de varios pisos (p. ej. tubería vertical): se muestran en el menú y en el
      inicio de IHS únicamente cuando en Términos de referencia el tipo de edificación es "Edificio de varios pisos". */
(function(){
  if(typeof modulosOrdenados!=="function"||modulosOrdenados._ihs)return;
  var orig=modulosOrdenados;
  window.modulosOrdenados=function(tipo){
    var L=orig.apply(this,arguments),t=tipo||TIPO_ACTIVO;
    if(t==="IHS"&&PRO.ihsTipoEdif!=="Edificio de varios pisos")L=L.filter(function(m){return !m.soloEdificio;});
    return L;};
  window.modulosOrdenados._ihs=true;
})();
