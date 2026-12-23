/* ==========================================================
   STAP · FLOCULADOR — tarjeta de Términos de referencia  (tr_floculador.js)
   Parámetros generales del floculador hidráulico de tabiques (Clases No. 6 y 7).
   Las secciones (velocidad, tiempo y gradiente de los ensayos de jarras) se editan
   en el módulo Floculador, en su tabla con lápiz.
   Requiere: TR_STAP (rangos.js), DP_STAP (tablas_ptap.js)
   ========================================================== */

var FLO_TIPOS_STAP=["Flujo horizontal","Flujo vertical"];

function trCardFloculador_STAP(){
  var e=avisosParametrosFloculador_STAP(),ver=PRO.floTipo==="Flujo vertical";
  var mats=Object.keys(DP_STAP.T.N_TABIQUE);
  var n=DP_STAP.T.N_TABIQUE[PRO.floMat];
  return '<div class="card"><div class="card-title">Parámetros del Floculador</div>'+
    '<div class="card-sub">Floculador hidráulico de tabiques. Flujo horizontal para caudales hasta 50 L/s y flujo vertical para caudales de 50 a 1 000 L/s. Las secciones con sus velocidades, tiempos y gradientes (resultados de los ensayos de jarras) se definen en el módulo Floculador.</div>'+
    (e.length?tarjetaErrores("Revisa estos valores:",e):'')+
    '<div class="row">'+selec("Tipo de floculador","floTipo",[""].concat(FLO_TIPOS_STAP))+
      campo("Número de unidades en paralelo","floNu","number",'step="1" min="1"')+
      campo("Temperatura del agua (°C)","floT","number",'step="0.5"')+
      '<div class="campo"><label>Viscosidad cinemática ν (m²/s)</label><input value="'+(isFinite(DP_STAP.nu(PRO.floT))&&PRO.floT!==""?DP_STAP.nu(PRO.floT).toExponential(3).replace(".",","):"")+'" placeholder="—" readonly></div></div>'+
    '<div class="row">'+selec("Material de los tabiques","floMat",[""].concat(mats)).replace('class="campo"','class="campo" style="flex:2"')+
      '<div class="campo"><label>Coeficiente de Manning n</label><input value="'+(n?nf(n,3):"")+'" placeholder="—" readonly></div>'+
      campo("Espesor de los tabiques e (m)","floEsp","number",'step="0.005"')+'</div>'+
    '<div class="row">'+campo("Alto del tabique (m)","floHt","number",'step="0.01"')+
      campo("Largo del tabique (m)","floLt","number",'step="0.01"')+
      campo("Borde libre bl (m)","floBL","number",'step="0.05"')+
      (ver?campo("Sumergencia de los tabiques h1 (m)","floH1","number",'step="0.05"')+
           campo("Factor de fricción en los pasos f","floF","number",'step="0.01"'):
           campo("Coeficiente k de pérdidas en los giros","floK","number",'step="0.1"'))+'</div></div>';}

/* Avisos de rango de la tarjeta (no bloquean) */
function avisosParametrosFloculador_STAP(){
  var e=[],v=function(k){return !(PRO[k]===""||PRO[k]===null||PRO[k]===undefined);},R=DP_STAP.T;
  var ver=PRO.floTipo==="Flujo vertical",C=ver?R.FLOC_V:R.FLOC_H;
  if(v("floNu")&&!(Number(PRO.floNu)>=1&&Number(PRO.floNu)%1===0))e.push("El número de unidades debe ser un entero mayor o igual que 1.");
  else if(v("floNu")&&Number(PRO.floNu)<2)e.push("Se recomiendan al menos 2 unidades en paralelo (en plantas muy pequeñas puede aceptarse una sola).");
  if(v("floT")&&!(Number(PRO.floT)>=0&&Number(PRO.floT)<=40))e.push("La temperatura del agua debe estar entre 0 y 40 °C.");
  if(v("floEsp")&&!(Number(PRO.floEsp)>0&&Number(PRO.floEsp)<=0.2))e.push("El espesor de los tabiques debe ser mayor que 0 y no mayor que 0,20 m.");
  if(v("floHt")&&v("floBL")){var J=Number(PRO.floHt)-Number(PRO.floBL);
    if(!(J>0))e.push("El alto del tabique debe ser mayor que el borde libre.");
    else if(J<C.J[0]||J>C.J[1])e.push("La profundidad útil J = alto del tabique − borde libre = "+nf(J,2)+" m está fuera del rango "+nf(C.J[0],1)+" – "+nf(C.J[1],1)+" m del floculador de "+(ver?"flujo vertical":"flujo horizontal")+".");}
  if(!ver&&v("floK")&&!(Number(PRO.floK)>0))e.push("El coeficiente k debe ser mayor que cero (generalmente cercano a 3).");
  if(ver&&v("floH1")){var h1=Number(PRO.floH1);if(h1<R.FLOC_V.H1[0]||h1>R.FLOC_V.H1[1])e.push("La sumergencia h1 = "+nf(h1,2)+" m está fuera del rango 0,30 – 0,60 m.");}
  if(ver&&v("floF")&&!(Number(PRO.floF)>0))e.push("El factor de fricción en los pasos debe ser mayor que cero (0,04 en ventanas angulosas; 0,03 en orificios redondeados).");
  if(PRO.Q&&PRO.floTipo){var q=Number(PRO.Q.QD)/(Number(PRO.floNu)||1);
    if(!ver&&q>R.FLOC_H.Q[1])e.push("El caudal por unidad ("+nf(q,2)+" L/s) supera 50 L/s: el floculador de flujo horizontal se usa para caudales hasta 50 L/s. Considere flujo vertical o más unidades.");
    if(ver&&q<R.FLOC_V.Q[0])e.push("El caudal por unidad ("+nf(q,2)+" L/s) es menor que 50 L/s: el floculador de flujo vertical se usa para caudales de 50 a 1 000 L/s. Considere flujo horizontal.");}
  return e;}

function trFloCompleto_STAP(PRO){
  var ver=PRO.floTipo==="Flujo vertical";
  return !!(PRO.floTipo&&esPos(PRO.floNu)&&PRO.floT!==""&&PRO.floMat&&esPos(PRO.floEsp)&&esPos(PRO.floHt)&&esPos(PRO.floLt)&&PRO.floBL!==""&&
    (ver?esPos(PRO.floH1)&&esPos(PRO.floF):esPos(PRO.floK)));}

TR_STAP.registrarTarjeta({id:"floculador",orden:8,pintar:trCardFloculador_STAP});
TR_AVISOS_STAP.floculador={titulo:"Parámetros del Floculador",f:function(){return avisosParametrosFloculador_STAP();}};
