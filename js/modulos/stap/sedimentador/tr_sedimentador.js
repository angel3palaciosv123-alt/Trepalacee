/* ==========================================================
   STAP · SEDIMENTADOR DE ALTA TASA — tarjeta de Términos de referencia  (tr_sedimentador.js)
   Clase No. 8 (paso a paso) y guía de sedimentación (Reynolds entre placas).
   Requiere: TR_STAP (rangos.js), DP_STAP (tablas_ptap.js)
   ========================================================== */

var SED_PLACAS_STAP=["Placas angostas","Placas profundas"];

function trCardSedimentador_STAP(){
  var e=avisosParametrosSedimentador_STAP(),cs=PRO.sedPlaca==="Placas profundas"?DP_STAP.T.SED.CS_PRO:DP_STAP.T.SED.CS_ANG;
  return '<div class="card"><div class="card-title">Parámetros del Sedimentador de alta tasa</div>'+
    '<div class="card-sub">Sedimentación acelerada con placas inclinadas. La carga superficial depende del tipo de placa: '+cs[0]+' – '+cs[1]+' m³/m²·día. El ancho y la profundidad se ajustan hasta cumplir el tiempo de detención.</div>'+
    (e.length?tarjetaErrores("Revisa estos valores:",e):'')+
    '<div class="row">'+campo("Número de unidades","sedNu","number",'step="1" min="1"')+
      selec("Tipo de placa","sedPlaca",[""].concat(SED_PLACAS_STAP))+
      campo("Carga superficial Cs (m³/m²·día)","sedCs","number",'step="5"')+
      campo("Temperatura del agua (°C)","sedT","number",'step="0.5"')+'</div>'+
    '<div class="row">'+campo("Ancho adoptado de la unidad B (m)","sedB","number",'step="0.1"')+
      campo("Profundidad de la unidad H (m)","sedH","number",'step="0.1"')+
      campo("Agua sobre el bloque de placas (m)","sedHs","number",'step="0.05"')+
      campo("Inclinación de la tolva de lodos (°)","sedTolva","number",'step="1"')+'</div>'+
    '<div class="row">'+campo("Inclinación de las placas θ (°)","sedTh","number",'step="1"')+
      campo("Longitud inclinada de las placas Lp (m)","sedLp","number",'step="0.05"')+
      campo("Separación entre placas e (m)","sedE","number",'step="0.005"')+
      campo("Espesor de las placas (m)","sedEp","number",'step="0.001"')+'</div></div>';}

function avisosParametrosSedimentador_STAP(){
  var e=[],v=function(k){return !(PRO[k]===""||PRO[k]===null||PRO[k]===undefined);},S=DP_STAP.T.SED;
  if(v("sedNu")){var n=Number(PRO.sedNu);if(!(n>=1&&n%1===0))e.push("El número de unidades debe ser un entero mayor o igual que 1.");else if(n<S.NMIN)e.push("El RAS exige mínimo 2 unidades de sedimentación de alta tasa para todos los niveles de complejidad.");}
  if(v("sedCs")&&PRO.sedPlaca){var cs=PRO.sedPlaca==="Placas profundas"?S.CS_PRO:S.CS_ANG,c=Number(PRO.sedCs);
    if(c<cs[0]||c>cs[1])e.push("Carga superficial = "+nf(c,0)+" m³/m²·día fuera del rango "+cs[0]+" – "+cs[1]+" m³/m²·día para "+PRO.sedPlaca.toLowerCase()+".");}
  if(v("sedH")){var H=Number(PRO.sedH);if(H<S.H[0]||H>S.H[1])e.push("Profundidad H = "+nf(H,2)+" m fuera del rango "+nf(S.H[0],1)+" – "+nf(S.H[1],1)+" m.");}
  if(v("sedHs")&&Number(PRO.sedHs)<S.SOBRE)e.push("El agua sobre el bloque de placas debe ser mínimo 1,0 m.");
  if(v("sedTh")){var t=Number(PRO.sedTh);if(t<S.TH[0]||t>S.TH[1])e.push("Inclinación de placas θ = "+nf(t,0)+"° fuera del rango 45° – 60°.");}
  if(v("sedLp")){var l=Number(PRO.sedLp);if(l<S.LP[0]||l>S.LP[1])e.push("Longitud inclinada de placas = "+nf(l,2)+" m fuera del rango 1 – 2 m.");}
  if(v("sedE")&&Math.abs(Number(PRO.sedE)-S.E)>0.0051)e.push("La separación entre placas recomendada es 5 cm (valor ingresado: "+nf(Number(PRO.sedE)*100,1)+" cm).");
  if(v("sedEp")&&!(Number(PRO.sedEp)>0))e.push("El espesor de las placas debe ser mayor que cero (8 – 10 mm en placas de asbesto-cemento).");
  if(v("sedTolva")&&Number(PRO.sedTolva)<S.TOLVA)e.push("La extracción de lodos por superficies inclinadas requiere un ángulo no menor de 45°.");
  if(v("sedT")&&!(Number(PRO.sedT)>=0&&Number(PRO.sedT)<=40))e.push("La temperatura del agua debe estar entre 0 y 40 °C.");
  return e;}

function trSedCompleto_STAP(PRO){
  return !!(esPos(PRO.sedNu)&&PRO.sedPlaca&&esPos(PRO.sedCs)&&PRO.sedT!==""&&esPos(PRO.sedB)&&esPos(PRO.sedH)&&esPos(PRO.sedHs)&&
    esPos(PRO.sedTh)&&esPos(PRO.sedLp)&&esPos(PRO.sedE)&&esPos(PRO.sedEp)&&esPos(PRO.sedTolva));}

TR_STAP.registrarTarjeta({id:"sedimentador",orden:9,pintar:trCardSedimentador_STAP});
TR_AVISOS_STAP.sedimentador={titulo:"Parámetros del Sedimentador",f:function(){return avisosParametrosSedimentador_STAP();}};
