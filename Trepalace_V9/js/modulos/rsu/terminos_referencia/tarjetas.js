/* ==========================================================
   RSU · TÉRMINOS DE REFERENCIA — tarjetas  (tarjetas.js)
   Una tarjeta por grupo de parámetros. Las advertencias no se muestran en la hoja:
   salen en la ventana de advertencia al guardar un campo (Enter o al salir del campo)
   y en REVISIÓN DE ERRORES, igual que en STAR y RS.
   Requiere: TR_RSU (rangos.js), DP_RSU, motor_rsu.js y rs/comun/ui_rs.js.
   ========================================================== */

/* ==========================================================
   1. FUNCIONES AUXILIARES
   ========================================================== */
function trRO_RSU(lbl,val){return '<div class="campo"><label>'+lbl+'</label><input value="'+val+'" placeholder="—" readonly></div>';}
function trFuera_RSU(claves){return claves.map(function(k){return TR_RSU.fuera(k);}).filter(Boolean);}
function trPos_RSU(k,txt){return (PRO[k]!==""&&PRO[k]!==null&&PRO[k]!==undefined&&!esPos(PRO[k]))?[txt+" debe ser un número mayor que cero."]:[];}

/* ==========================================================
   2. TARJETAS DE PARÁMETROS
   ========================================================== */
/* 2.1 Identificación y horizonte */
function trCardIdentificacion_RSU(){
  var af=esPos(PRO.anioIni)&&esPos(PRO.duracion)?Number(PRO.anioIni)+Number(PRO.duracion):"";
  return '<div class="card"><div class="card-title">Identificación del proyecto</div>'+
    '<div class="card-sub">El año inicial y el período de proyección definen el horizonte de la proyección de residuos. Al cargar la proyección poblacional se toman los valores definidos en esa ventana.</div>'+
    '<div class="row">'+campo("Diseñador","diseñador","text")+campo("Nombre de la población","nombrePob","text")+'</div>'+
    '<div class="row">'+rsCampo("Período de proyección (años)","duracion",true)+rsCampo("Año inicial del proyecto","anioIni",true)+trRO_RSU("Año final del proyecto (calculado)",af)+'</div></div>';}
function trAvisosIdent_RSU(){
  var e=trFuera_RSU(["duracion"]).concat(trPos_RSU("anioIni","El año inicial"));
  var s=rsuPobDeProyeccion()?rsuSerie():[];
  if(s.length&&esPos(PRO.anioIni)&&esPos(PRO.duracion)&&(s[0].anio!==Number(PRO.anioIni)||s[s.length-1].anio!==Number(PRO.anioIni)+Number(PRO.duracion)))
    e.push("El horizonte no coincide con la proyección cargada ("+s[0].anio+" – "+s[s.length-1].anio+"). Cargue de nuevo los datos en Proyección poblacional con el nuevo horizonte.");
  return e;}

/* 2.2 Población de diseño (igual a STAR: se adopta el método con un clic o se digita la población) */
function tomarPob_RSU(valor,metodo){
  PRO.rsuPobProy=valor;PRO.rsuMetodo=metodo;
  guardarPro();actualizarEstados();pintarTerminosReferencia_RSU();}
function trCardPoblacion_RSU(){
  var h='';
  var disp=moduloApi("proyeccion_poblacional_RSU").poblaciones;disp=typeof disp==="function"?disp():[];
  if(disp.length){
    h+='<div class="card"><div class="card-title">Población de diseño</div>'+
       '<div class="card-sub">Resultados disponibles en el módulo de proyección para el año '+disp[0].anio+'.</div><div class="row">';
    disp.forEach(function(d){
      var sel=esPos(PRO.rsuPobProy)&&Math.round(Number(PRO.rsuPobProy))===Math.round(d.valor)&&PRO.rsuMetodo===d.metodo;
      h+='<div class="campo" style="cursor:pointer'+(sel?';border:2px solid var(--verde,#16A34A);box-shadow:0 0 0 3px rgba(22,163,74,.15)':'')+'" onclick="tomarPob_RSU('+d.valor+',\''+d.metodo+'\')"><label>'+d.metodo.toUpperCase()+' · '+(d.aplica?'APLICA (RAS)':'NO APLICA')+'</label>'+
         '<div style="font-size:17px;font-weight:700;color:'+(d.aplica?'var(--verde-oscuro)':'#B45309')+'">'+nf(d.valor,0)+' hab</div>'+
         '<div style="font-size:10.5px;color:var(--gris)">Nivel '+DP_RSU.nivelComplejidad(d.valor)+' — clic para adoptar</div></div>';});
    h+='</div></div>';
  }else{
    h+='<div class="aviso"><b>Aún no hay proyección generada.</b> Ve a la ventana <i>Proyección poblacional</i>, carga los datos del municipio y ejecuta los cálculos; luego vuelve aquí para adoptar la población de diseño. También puedes digitarla manualmente abajo.'+
       '<br><button onclick="irVista(\'proyeccion_poblacional_RSU\')">Ir a proyección poblacional</button></div>';}
  var met=rsuPobDeProyeccion()?(PRO.rsuMetodo||""):(esPos(PRO.rsuPobProy)?"Manual":"");
  h+='<div class="card"><div class="row">'+rsCampo("Población proyectada (hab)","rsuPobProy",true)+
     '<div class="campo"><label>Método adoptado</label><input value="'+met+'" placeholder="Manual" readonly></div>'+
     '<div class="campo"><label>Nivel de complejidad (RAS)</label><input value="'+(esPos(PRO.rsuPobProy)?DP_RSU.nivelComplejidad(Number(PRO.rsuPobProy)):"")+'" placeholder="—" readonly></div></div></div>';
  return h;}
function trAvisosPob_RSU(){
  var e=trPos_RSU("rsuPobProy","La población proyectada");
  if(esPos(PRO.rsuPobProy)&&!rsuPobDeProyeccion()&&(!esPos(PRO.anioIni)||!esPos(PRO.duracion)))e.push("Para usar la población digitada se requieren el año inicial y el período de proyección.");
  return e;}

/* 2.3 Parámetros del muestreo */
function trCardMuestreo_RSU(){
  var s=rsuSerie();
  var opsAnio=s.map(function(r){return '<option value="'+r.anio+'"'+(Number(PRO.rsuAnioEstudio)===r.anio?' selected':'')+'>'+r.anio+'</option>';}).join("");
  return '<div class="card"><div class="card-title">Parámetros del muestreo</div>'+
    '<div class="card-sub">Parámetros estadísticos para el tamaño de la muestra (población finita): n = N·Zα²·p·q / [e²·(N − 1) + Zα²·p·q], y número de viviendas a muestrear = personas asumidas / habitantes por vivienda.</div>'+
    '<div class="row"><div class="campo"><label>Año de estudio (población N)</label><select onchange="setPro(\'rsuAnioEstudio\',this,true);autoRecalcular()">'+
      '<option value="">Año inicial</option>'+opsAnio+'</select></div>'+
    '<div class="campo"><label>Nivel de confianza (%)</label><select onchange="setPro(\'rsuConfianza\',this,true);autoRecalcular()"><option value=""'+(PRO.rsuConfianza===""?' selected':'')+'>Selecciona</option>'+
      DP_RSU.T.CONFIANZA.map(function(r){return '<option value="'+r[0]+'"'+(Number(PRO.rsuConfianza)===r[0]&&PRO.rsuConfianza!==""?' selected':'')+'>'+nf(r[0],1)+' % (Zα = '+nf(r[1],3)+')</option>';}).join("")+'</select></div>'+
    rsCampoPct("Error aceptado e","rsuError")+rsCampo("Probabilidad de éxito p","rsuP")+'</div>'+
    '<div class="row">'+rsCampo("Personas asumidas para el estudio","rsuPersonas",true)+rsCampo("Habitantes por vivienda","rsuHabViv")+'</div></div>';}
function trAvisosMuestreo_RSU(){
  return trFuera_RSU(["rsuError","rsuP","rsuHabViv"]).concat(trPos_RSU("rsuPersonas","Las personas asumidas para el estudio"));}

/* 2.4 Datos de la muestra y PPC */
function trCardMuestra_RSU(){
  var Pm=rsuN("rsuPesoMuestra"),Vm=rsuN("rsuVolMuestra"),h=rsuN("rsuHabMuestra"),d=rsuN("rsuDias");
  var ppc=Pm/(h*d),rho=Pm/Vm,s=rsuSerie(),niv=s.length?DP_RSU.nivelComplejidad(s[s.length-1].pob):null,r=niv?DP_RSU.T.PPC[niv]:null;
  return '<div class="card"><div class="card-title">Datos de la muestra y producción per cápita</div>'+
    '<div class="card-sub">Datos de campo de la muestra recolectada. La producción per cápita del proyecto se calcula como PPC = peso total / (habitantes de la muestra × días de generación y almacenamiento). '+(r?'Rango de la tabla F.1.1 para el nivel '+niv+': '+nf(r[0],2)+' – '+nf(r[1],2)+' kg/hab·día.':'')+'</div>'+
    '<div class="row">'+rsCampo("Peso total de la muestra (kg)","rsuPesoMuestra")+rsCampo("Volumen total de la muestra (m³)","rsuVolMuestra")+trRO_RSU("Densidad de la muestra (kg/m³)",isFinite(rho)&&rho>0?nf(rho,2):"")+'</div>'+
    '<div class="row">'+rsCampo("Habitantes de la muestra (hab)","rsuHabMuestra",true)+rsCampo("Días de generación y almacenamiento","rsuDias",true)+trRO_RSU("PPC del proyecto (kg/hab·día)",isFinite(ppc)&&ppc>0?nf(ppc,3):"")+'</div></div>';}
function trAvisosMuestra_RSU(){
  var e=trFuera_RSU(["rsuDias"]).concat(trPos_RSU("rsuPesoMuestra","El peso total de la muestra"),trPos_RSU("rsuVolMuestra","El volumen total de la muestra"),trPos_RSU("rsuHabMuestra","Los habitantes de la muestra"));
  var ppc=rsuN("rsuPesoMuestra")/(rsuN("rsuHabMuestra")*rsuN("rsuDias")),s=rsuSerie();
  if(isFinite(ppc)&&ppc>0&&s.length){var niv=DP_RSU.nivelComplejidad(s[s.length-1].pob),r=DP_RSU.T.PPC[niv];
    if(ppc<r[0]||ppc>r[1])e.push("La PPC calculada con la muestra ("+nf(ppc,3)+" kg/hab·día) está fuera del rango de la tabla F.1.1 para el nivel "+niv+" ("+nf(r[0],2)+" – "+nf(r[1],2)+"). Revise el peso, los habitantes o los días de la muestra.");}
  return e;}
