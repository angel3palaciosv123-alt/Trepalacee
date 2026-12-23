/* ==========================================================
   IHS · TÉRMINOS DE REFERENCIA — rangos  (rangos.js)
   Rangos de validación (se consultan como TR_IHS.R.<clave>) y registro de tarjetas.
   ========================================================== */

/* ==========================================================
   1. RANGOS Y REGISTRO DE TARJETAS
   ========================================================== */
var TR_IHS={
  /* clave de PRO: [mínimo, máximo, etiqueta, unidad, decimales] */
  R:{
    ihsVdis:[0.5,2.5,"Velocidad máxima de diseño","m/s",2],
    ihsTemp:[0,40,"Temperatura del agua","°C",1],
    ihsCoefDot:[0.7,1.2,"Coeficiente de afectación de la dotación","",2],
    ihsDiasAlm:[0.5,3,"Días de almacenamiento","días",1],
    ihsPctSub:[0,1,"Repartición al tanque subterráneo","",2],
    ihsPctElev:[0,1,"Repartición al tanque elevado","",2],
    ihsEfic:[0.3,0.95,"Eficiencia del equipo de bombeo","",2]
  },
  fuera:function(k){
    var r=TR_IHS.R[k];if(!r||PRO[k]===""||PRO[k]===null||PRO[k]===undefined)return null;
    var v=Number(PRO[k]);
    if(!isFinite(v)||v<r[0]-1e-12||v>r[1]+1e-12)return r[2]+" = "+nf(v,r[4])+(r[3]?" "+r[3]:"")+" está fuera del rango "+nf(r[0],r[4])+" – "+nf(r[1],r[4])+(r[3]?" "+r[3]:"")+".";
    return null;},
  tarjetas:[],
  registrarTarjeta:function(def){TR_IHS.tarjetas.push(def);}
};
