/* ==========================================================
   IHS · TÉRMINOS DE REFERENCIA — tarjetas  (tarjetas.js)
   Una tarjeta por grupo de parámetros. Las advertencias salen en la ventana de
   advertencia al guardar un campo y en REVISIÓN DE ERRORES, igual que en STAR.
   La tarjeta "Métodos de cálculo" es la validación del método: sin ella los módulos
   de caudales y pérdidas no calculan.
   Requiere: TR_IHS (rangos.js), DP_IHS, motor_ihs.js y rs/comun/ui_rs.js.
   ========================================================== */

/* ==========================================================
   1. FUNCIONES AUXILIARES
   ========================================================== */
function trRO_IHS(lbl,val){return '<div class="campo"><label>'+lbl+'</label><input value="'+val+'" placeholder="—" readonly></div>';}
function trFuera_IHS(claves){return claves.map(function(k){return TR_IHS.fuera(k);}).filter(Boolean);}
function trPos_IHS(k,txt){return (PRO[k]!==""&&PRO[k]!==null&&PRO[k]!==undefined&&!esPos(PRO[k]))?[txt+" debe ser un número mayor que cero."]:[];}
function trSel_IHS(lbl,k,ops,vacio){
  return '<div class="campo"><label>'+lbl+'</label><select onchange="setPro(\''+k+'\',this);autoRecalcular()">'+
    '<option value=""'+(PRO[k]===""?' selected':'')+'>'+(vacio||'Selecciona')+'</option>'+
    ops.map(function(o){return '<option'+(PRO[k]===o?' selected':'')+'>'+o+'</option>';}).join("")+'</select></div>';}
/* Tarjetas de opción (clic para adoptar), con el mismo aspecto de la adopción de población */
function trOpciones_IHS(k,ops){
  return '<div class="row">'+ops.map(function(o){
    var sel=PRO[k]===o[0];
    return '<div class="campo" style="cursor:pointer'+(sel?';border:2px solid var(--verde,#16A34A);box-shadow:0 0 0 3px rgba(22,163,74,.15)':'')+'" onclick="elegir_IHS(\''+k+'\',\''+o[0].replace(/'/g,"\\'")+'\')">'+
      '<label>'+o[0].toUpperCase()+(sel?' · ADOPTADO':'')+'</label><div style="font-size:12.5px;color:var(--texto);line-height:1.45;margin-top:4px">'+o[1]+'</div>'+
      '<div style="font-size:10.5px;color:var(--gris);margin-top:4px">'+(sel?'Seleccionado':'Clic para adoptar')+'</div></div>';}).join("")+'</div>';}
function elegir_IHS(k,v){PRO[k]=v;guardarPro();actualizarEstados();autoEjecutar();}

/* ==========================================================
   2. TARJETAS DE PARÁMETROS
   ========================================================== */
/* 2.1 Identificación */
function trCardIdentificacion_IHS(){
  return '<div class="card"><div class="card-title">Identificación del proyecto</div>'+
    '<div class="card-sub">Datos generales de la edificación cuya red de agua potable (agua fría) se diseña.</div>'+
    '<div class="row">'+campo("Diseñador","diseñador","text")+campo("Nombre del proyecto o edificación","nombrePob","text")+'</div>'+
    '<div class="rs-f" style="padding:4px 20px 0"><label>Tipo de edificación</label></div>'+
    '<div class="row">'+TIPOS_EDIF_IHS.map(function(o){var on=PRO.ihsTipoEdif===o[0];
      return '<div class="campo" style="cursor:pointer'+(on?';border:2px solid var(--verde,#16A34A);box-shadow:0 0 0 3px rgba(22,163,74,.15)':'')+'" onclick="ihsElegirEdif(\''+o[0]+'\')"><label>'+o[0].toUpperCase()+(on?' · ADOPTADO':'')+'</label><div style="font-size:12px;color:var(--gris);line-height:1.45">'+o[1]+'</div>'+(on?'':'<div style="font-size:11px;color:var(--gris);margin-top:6px">Clic para adoptar</div>')+'</div>';}).join("")+'</div></div>';}
var TIPOS_EDIF_IHS=[["Vivienda","Casa de uno o dos pisos: la red se diseña por tramos desde cada aparato hasta la fuente."],
  ["Edificio de varios pisos","Activa además el módulo de tubería vertical (montantes) para los pisos del edificio."]];
function ihsEsEdificio(){return PRO.ihsTipoEdif==="Edificio de varios pisos";}
function ihsElegirEdif(v){PRO.ihsTipoEdif=v;guardarPro();construirMenu();actualizarEstados();irVista("terminos_referencia_IHS");
  uiToast(v==="Vivienda"?"Vivienda: el módulo de tubería vertical queda oculto":"Edificio: se activa el módulo de tubería vertical");}
function trAvisosIdent_IHS(){return [];}

/* 2.2 Métodos de cálculo (validación del método) */
function trCardMetodos_IHS(){
  var h='<div class="card"><div class="card-title">Métodos de cálculo</div>'+
    '<div class="card-sub">Seleccione con un clic el método de cálculo del caudal máximo probable y el método de las pérdidas locales. Los módulos de caudales, pérdidas y energía mínima no calculan hasta que ambos estén adoptados.</div>'+
    '<div class="rs-f" style="padding:0 20px"><label>Caudal máximo probable</label></div>'+
    trOpciones_IHS("ihsMetodoQ",[[METODOS_Q_IHS[0],"Q = F.S. × Σ Q recomendado de los aparatos del tramo; F.S. según la clase de instalación."],[METODOS_Q_IHS[1],"Q en función de las unidades de consumo acumuladas: Q = a · UC<sup>b</sup> (aparatos comunes o con fluxómetro)."]]);
  if(PRO.ihsMetodoQ===METODOS_Q_IHS[0])h+='<div class="row">'+trSel_IHS("Clase de instalación (factor de simultaneidad)","ihsClase",DP_IHS.T.CLASES)+'</div>';
  if(PRO.ihsMetodoQ===METODOS_Q_IHS[1])h+='<div class="row">'+trSel_IHS("Tipo de sistema (Hunter modificado)","ihsSistema",SISTEMAS_IHS)+'</div>';
  h+='<div class="rs-f" style="padding:6px 20px 0"><label>Pérdidas locales</label></div>'+
    trOpciones_IHS("ihsMetodoLoc",[[METODOS_LOC_IHS[0],"h<sub>m</sub> = ΣK · V² / 2g con el coeficiente K de cada accesorio."],[METODOS_LOC_IHS[1],"h<sub>m</sub> = f · ΣL<sub>e</sub> / D · V² / 2g con la longitud equivalente de cada accesorio según su diámetro."]])+'</div>';
  return h;}
function trAvisosMetodos_IHS(){return [];}

/* 2.3 Parámetros hidráulicos */
function trCardHidraulica_IHS(){
  var nu=ihsViscosidad();
  return '<div class="card"><div class="card-title">Parámetros hidráulicos</div>'+
    '<div class="card-sub">Velocidad máxima para dimensionar los tramos (NTC 1500: 2 m/s hasta 3"), temperatura del agua para la viscosidad cinemática ν = 4,34565×10⁻⁵ / (T + 23,3) y presión de servicio exigida en los aparatos.</div>'+
    '<div class="row">'+rsCampo("Velocidad máxima de diseño (m/s)","ihsVdis")+rsCampo("Temperatura del agua (°C)","ihsTemp")+trRO_IHS("Viscosidad cinemática (m²/s)",isFinite(nu)&&nu>0&&PRO.ihsTemp!==""?nu.toExponential(4).replace(".",","):"")+'</div>'+
    '<div class="row">'+trSel_IHS("Presión de servicio en el aparato","ihsPresion",PRESIONES_IHS)+'</div></div>';}
function trAvisosHidraulica_IHS(){
  var e=trFuera_IHS(["ihsVdis","ihsTemp"]);
  if(esPos(PRO.ihsVdis)&&Number(PRO.ihsVdis)>2&&Number(PRO.ihsVdis)<=2.5)e.push("La velocidad máxima de diseño supera 2 m/s: la NTC 1500 limita la velocidad a 2 m/s en diámetros hasta 3\".");
  return e;}

/* 2.4 Fuente de abastecimiento y nivel de referencia */
function trCardReferencia_IHS(){
  var ap=(PRO.ihsTramos||[]).map(function(t,i){return t.ap?{i:i,t:"Tramo "+(i+1)+": "+t.ap+" ("+ihsTxt(t.ini)+" – "+ihsTxt(t.fin)+")"}:null;}).filter(Boolean);
  var F=ihsFuente();
  var h='<div class="card"><div class="card-title">Fuente de abastecimiento y nivel de referencia</div>'+
    '<div class="card-sub">Seleccione de dónde llega el agua a la red interna. La red de tramos termina en el nudo de la fuente y la energía mínima de cada aparato es P<sub>s</sub> = (Z<sub>k</sub> − Z<sub>s</sub>) + P<sub>k</sub> + Σh<sub>f</sub> + Σh<sub>m</sub> + h<sub>fuente</sub>. '+
      'Con <b>acometida</b> se compara con la presión de la red en el medidor; con <b>tanque elevado</b> (p. ej. llenado por carrotanque) P<sub>s</sub> es el nivel mínimo del agua que necesita el tanque sobre el nivel de referencia; con <b>equipo de bombeo</b> se obtiene la altura dinámica y la potencia de la bomba.</div>'+
    '<div class="rs-f" style="padding:0 20px"><label>Fuente de abastecimiento</label></div>'+
    trOpciones_IHS("ihsFuente",[[FUENTES_IHS[0],"La red se alimenta de la red pública de acueducto a través del medidor."],[FUENTES_IHS[1],"Un tanque elevado (llenado por carrotanque, pozo o acueducto) abastece por gravedad todos los aparatos."],[FUENTES_IHS[2],"Un tanque bajo o cisterna y un equipo de bombeo (hidroneumático o de presión) abastecen la red."]]);
  if(F){
    var nom=ihsEsTanque()?"Nombre del tanque en la tabla de tramos":ihsEsBombeo()?"Nombre del equipo de bombeo en la tabla de tramos":"Nombre del medidor en la tabla de tramos";
    h+='<div class="row">'+campo(nom,"ihsNR","text");
    if(ihsEsMedidor())h+=rsCampo("Altura del medidor Z<sub>s</sub> (m)","ihsZs")+rsCampo("Presión disponible en la red (m.c.a.)","ihsPdisp")+'</div><div class="row">'+trSel_IHS("Tipo de medidor","ihsMedidor",DP_IHS.T.MEDIDORES);
    if(ihsEsTanque())h+=rsCampo("Nivel mínimo del agua en el tanque sobre el nivel de referencia (m)","ihsHtanque");
    if(ihsEsBombeo())h+=rsCampo("Altura del equipo de bombeo Z<sub>s</sub> (m)","ihsZs")+rsCampo("Altura de succión (estática + pérdidas) (m)","ihsHsuc")+'</div><div class="row">'+rsCampoPct("Eficiencia del equipo de bombeo","ihsEfic");
    h+='</div>';}
  h+='<div class="row"><div class="campo"><label>Aparato más desfavorable</label><select onchange="setPro(\'ihsCritico\',this);autoRecalcular()">'+
      '<option value=""'+(PRO.ihsCritico===""?' selected':'')+'>Automático (el de mayor energía)</option>'+
      ap.map(function(a){return '<option value="'+a.i+'"'+(String(PRO.ihsCritico)===String(a.i)?' selected':'')+'>'+esc(a.t)+'</option>';}).join("")+'</select></div></div></div>';
  return h;}
function trAvisosReferencia_IHS(){
  var e=[];
  if(ihsEsMedidor()&&PRO.ihsPdisp!==""&&PRO.ihsPdisp!==null&&!(Number(PRO.ihsPdisp)>=0))e.push("La presión disponible debe ser un número mayor o igual que cero.");
  if(PRO.ihsZs!==""&&!isFinite(Number(PRO.ihsZs)))e.push("La altura del nivel de referencia debe ser un número.");
  if(ihsEsTanque()&&PRO.ihsHtanque!==""&&!(Number(PRO.ihsHtanque)>0))e.push("El nivel mínimo del agua en el tanque debe ser un número mayor que cero.");
  if(ihsEsBombeo())e=e.concat(trFuera_IHS(["ihsEfic"]));
  return e;}

/* 2.5 Consumo y almacenamiento */
function trCardConsumo_IHS(){
  var C=ihsConsumo();
  return '<div class="card"><div class="card-title">Consumo y almacenamiento</div>'+
    '<div class="card-sub">La población del municipio define el nivel de complejidad y la dotación neta máxima; la dotación de diseño se afecta por el coeficiente. El almacenamiento se reparte entre tanque subterráneo, elevado y medio (lo que no se asigne a los dos primeros).</div>'+
    '<div class="row">'+rsCampo("Población del municipio (hab)","ihsPobMun",true)+trRO_IHS("Nivel de complejidad",C.niv)+trRO_IHS("Dotación neta máxima (L/hab·día)",isFinite(C.dn)?nf(C.dn,0):"")+'</div>'+
    '<div class="row">'+rsCampo("Coeficiente de afectación de la dotación","ihsCoefDot")+trRO_IHS("Dotación de diseño (L/hab·día)",isFinite(C.dd)&&C.dd>0?nf(C.dd,1):"")+rsCampo("Habitantes de la edificación (hab)","ihsHab",true)+'</div>'+
    '<div class="row">'+rsCampo("Días de almacenamiento","ihsDiasAlm")+rsCampoPct("Repartición al tanque subterráneo","ihsPctSub")+rsCampoPct("Repartición al tanque elevado","ihsPctElev")+'</div></div>';}
function trAvisosConsumo_IHS(){
  var e=trFuera_IHS(["ihsCoefDot","ihsDiasAlm","ihsPctSub","ihsPctElev"]).concat(trPos_IHS("ihsHab","Los habitantes de la edificación"),trPos_IHS("ihsPobMun","La población del municipio"));
  if(ihsN("ihsPctSub",0)+ihsN("ihsPctElev",0)>1+1e-9)e.push("La repartición del almacenamiento entre el tanque subterráneo y el elevado supera el 100 %.");
  return e;}
