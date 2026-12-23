/* ==========================================================
   STAP · ESTILOS Y AJUSTES DE ARRANQUE  (estilos_stap.js)
   Para no modificar archivos fuera de js/modulos/stap/:
     - la proyección poblacional de STAP usa las mismas reglas visuales de la de STAR
       (copiadas aquí con el id de STAP: mismo motor y misma pantalla);
     - el estado "DISPONIBLE" del tipo STAP se ajusta en tiempo de carga
       (no se toca js/nucleo/base/configuracion.js);
     - los botones EXPORTAR PDF / DWG de las unidades de STAP se registran en EXPORTAR_STAR
       con claves propias (rejilla_STAP, aduccion_STAP, ...), sin tocar js/nucleo/planos/exportar.js.
   ========================================================== */
(function(){
  /* 1. Estilos de la proyección poblacional (copia de los de STAR con el id de STAP) */
  var st=document.createElement("style");st.id="estilos-stap";
  st.textContent="#v-proyeccion_poblacional_STAP.on{display:flex;flex-direction:column;height:calc(100vh - var(--top-h));height:calc(100dvh - var(--top-h));}\n#v-proyeccion_poblacional_STAP .content-full{flex:1;min-height:0;height:auto;}\n#v-proyeccion_poblacional_STAP .subbar{margin:4px 20px 10px;padding:5px;gap:4px;width:fit-content;max-width:calc(100% - 40px);background:var(--blanco);border:1px solid var(--borde);border-radius:13px;box-shadow:var(--sombra-sm)}\n#v-proyeccion_poblacional_STAP .subtab-btn{display:inline-flex;align-items:center;gap:8px;height:38px;padding:0 16px;border-radius:9px;color:var(--gris);font-size:12px;letter-spacing:.03em}\n#v-proyeccion_poblacional_STAP .subtab-btn svg{width:17px;height:17px;flex:none}\n#v-proyeccion_poblacional_STAP .subtab-btn:hover{background:var(--verde-muy-claro);color:var(--verde-oscuro)}\n#v-proyeccion_poblacional_STAP .subtab-btn.active{background:var(--verde-oscuro);color:#fff;box-shadow:0 2px 8px rgba(21,128,61,.28)}\n#v-proyeccion_poblacional_STAP .content-full{padding:6px 20px 60px}\n#v-proyeccion_poblacional_STAP .opciones-datos{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;padding:0 0 12px}\n@media(max-width:760px){#v-proyeccion_poblacional_STAP .opciones-datos{grid-template-columns:1fr}}\n#v-proyeccion_poblacional_STAP .opcion-btn{height:auto;min-height:158px;padding:22px 16px;gap:6px;background:var(--blanco);color:var(--texto);border:1px solid var(--borde);border-radius:16px;box-shadow:var(--sombra-sm);font-size:13.5px;letter-spacing:.03em}\n#v-proyeccion_poblacional_STAP .opcion-btn .emoji{display:grid;place-items:center;width:54px;height:54px;margin-bottom:6px;border-radius:16px;background:var(--verde-claro);color:var(--verde-oscuro);font-size:0}\n#v-proyeccion_poblacional_STAP .opcion-btn .emoji svg{width:26px;height:26px}\n#v-proyeccion_poblacional_STAP .opcion-btn small{font-size:12px;font-weight:500;letter-spacing:0;color:var(--gris);line-height:1.4}\n#v-proyeccion_poblacional_STAP .opcion-btn:hover{background:var(--verde-muy-claro);border-color:var(--verde);transform:translateY(-2px);box-shadow:0 10px 24px rgba(21,128,61,.14)}\n#v-proyeccion_poblacional_STAP .opcion-btn:hover .emoji{background:var(--verde);color:#fff}\n#v-proyeccion_poblacional_STAP .info-fuente{background:var(--blanco);border:1px solid var(--borde);border-left:4px solid var(--verde);border-radius:12px;padding:14px 18px;margin:6px 0 14px;box-shadow:var(--sombra-sm)}\n#v-proyeccion_poblacional_STAP .info-fuente .txt{font-size:13px;line-height:1.6}\n#v-proyeccion_poblacional_STAP .field-block label{font-size:12px;font-weight:700;color:var(--gris);margin-bottom:5px}\n#v-proyeccion_poblacional_STAP select.big-select,#v-proyeccion_poblacional_STAP input.big-input{height:40px;border-radius:9px;margin-bottom:16px}\n#v-proyeccion_poblacional_STAP .anios-box{border-radius:12px;max-height:150px;padding:10px 16px}\n#v-proyeccion_poblacional_STAP .anios-box label{padding:4px 0;font-weight:500}\n#v-proyeccion_poblacional_STAP .table-scroll{border-radius:12px;margin:0 20px 18px}\n#v-proyeccion_poblacional_STAP table.datatable thead th{position:sticky;top:0;z-index:1;padding:11px 8px;letter-spacing:.03em}\n#v-proyeccion_poblacional_STAP table.datatable tbody td{padding:9px 8px;font-variant-numeric:tabular-nums}\n#v-proyeccion_poblacional_STAP .manual-table{border-radius:12px;background:var(--blanco)}\n#v-proyeccion_poblacional_STAP .manual-table th{padding:10px 8px;color:var(--verde-oscuro);background:var(--verde-muy-claro);letter-spacing:.03em}\n#v-proyeccion_poblacional_STAP .manual-table input{height:36px;border-radius:8px}\n#v-proyeccion_poblacional_STAP .manual-table input:focus{outline:none;border-color:var(--verde);box-shadow:0 0 0 3px var(--verde-claro)}\n#v-proyeccion_poblacional_STAP .param-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;background:none;border:0;border-radius:0;overflow:visible}\n#v-proyeccion_poblacional_STAP .param-col{background:var(--verde-muy-claro);border:1px solid var(--borde);border-radius:12px;padding:14px 10px}\n#v-proyeccion_poblacional_STAP .param-col .lbl{font-size:10.5px;letter-spacing:.05em;text-transform:uppercase;color:var(--gris)}\n#v-proyeccion_poblacional_STAP .param-col .val{font-size:21px;color:var(--verde-oscuro);margin-top:6px}\n#v-proyeccion_poblacional_STAP .controles-card{padding:14px 20px;gap:12px}\n#v-proyeccion_poblacional_STAP .controles-card label.chk{padding:6px 13px;border:1px solid var(--borde);border-radius:999px;background:var(--blanco);transition:background-color .15s,border-color .15s}\n#v-proyeccion_poblacional_STAP .controles-card label.chk:has(input:checked){background:var(--verde-claro);border-color:var(--verde);color:var(--verde-oscuro)}\n#v-proyeccion_poblacional_STAP .grafico-card{border-radius:14px;padding:16px;box-shadow:var(--sombra-sm)}\n#v-proyeccion_poblacional_STAP .valores-panel{background:var(--verde-muy-claro);border:1px solid var(--borde);border-radius:12px;padding:14px}\n#v-proyeccion_poblacional_STAP .valores-row{gap:12px}\n#v-proyeccion_poblacional_STAP .valor-item{background:var(--blanco);border:1px solid var(--borde);border-radius:10px;padding:9px 16px}\n#v-proyeccion_poblacional_STAP .mensaje-vacio{padding:56px 20px;background:var(--blanco);border:1px dashed var(--borde);border-radius:14px;margin:8px 0}\n#stap-encabezado-proyeccion .titulo.con-imp{position:relative;padding-right:150px}\n@media(max-width:600px){#stap-encabezado-proyeccion .titulo.con-imp{padding-right:0;padding-top:42px}}\n.flo-tipo .campo{transition:box-shadow .15s,border-color .15s}";
  document.head.appendChild(st);
  /* 2. Estado del tipo de proyecto en la pantalla principal */
  if(typeof TIPOS!=="undefined")TIPOS.forEach(function(T){if(T.id==="STAP")T.estado="DISPONIBLE";});
  /* 3. Descripción del encabezado de inicio solo para STAP (no se modifica navegacion.js) */
  if(typeof pintarInicio==="function"&&!pintarInicio._stap){
    var orig=pintarInicio;
    window.pintarInicio=function(){
      orig.apply(this,arguments);
      var T=typeof tipoActivo==="function"?tipoActivo():null;if(!T||T.id!=="STAP")return;
      var p=document.querySelector("#pane-inicio .dash-hero p");if(!p)return;
      var usr=String((typeof SES!=="undefined"&&SES&&SES.u)||PRO.diseñador||"").trim();
      p.textContent="Bienvenido"+(usr?", "+usr:"")+". Dimensiona la planta de potabilización según la Resolución 0330 de 2017: proyección de población, caudal de diseño, rejilla, aducción, desarenador, canaleta Parshall como mezclador rápido, floculador hidráulico y sedimentador de alta tasa.";};
    window.pintarInicio._stap=true;}
})();

/* 4. Exportar planos (PDF y DWG) de las unidades de STAP.
      Mismas ventanas y datos de construcción que en STAR; cada clave llama al generador de STAP. */
(function(){
  if(typeof EXPORTAR_STAR==="undefined")return;
  var copia=function(k){var o=EXPORTAR_STAR[k];return o?JSON.parse(JSON.stringify({titulo:o.titulo,campos:o.campos})):{titulo:k,campos:[]};};
  var reg=function(clave,base,gen){var o=copia(base);o.generar=gen;EXPORTAR_STAR[clave]=o;};
  reg("rejilla_STAP","rejilla",function(m){return exportarRejilla_STAP(m);});
  reg("aduccion_STAP","aduccion",function(m,p){return exportarAduccion_STAP(m,p);});
  reg("desarenador_STAP","desarenador",function(m){return exportarDesarenador_STAP(m);});
  reg("parshall_STAP","parshall",function(m){return exportarParshall_STAP(m);});
  EXPORTAR_STAR.floculador_STAP={titulo:"Floculador",generar:function(m){return exportarFloculador_STAP(m);},
    campos:[{id:"floTmuro",et:"Espesor de muros (m)",def:0.20},{id:"floTlosa",et:"Espesor de losa de fondo (m)",def:0.20}]};
  EXPORTAR_STAR.sedimentador_STAP={titulo:"Sedimentador de alta tasa",generar:function(m){return exportarSedimentador_STAP(m);},
    campos:[{id:"sedTmuro",et:"Espesor de muros (m)",def:0.25},{id:"sedTlosa",et:"Espesor de losa de fondo (m)",def:0.25},
            {id:"sedLent",et:"Zona de entrada (m)",def:0.80},{id:"sedLsal",et:"Canal de salida (m)",def:0.60}]};
})();
