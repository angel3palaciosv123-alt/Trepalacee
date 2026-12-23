/* ==========================================================
   RSU · TÉRMINOS DE REFERENCIA — rangos  (rangos.js)
   Rangos de validación (se consultan como TR_RSU.R.<clave>) y registro de tarjetas.
   ========================================================== */

/* ==========================================================
   1. RANGOS Y REGISTRO DE TARJETAS
   ========================================================== */
var TR_RSU={
  /* clave de PRO: [mínimo, máximo, etiqueta, unidad, decimales] */
  R:{
    duracion:[1,60,"Período de proyección","años",0],
    rsuError:[0.01,0.5,"Error aceptado e","",3],
    rsuP:[0.05,0.95,"Probabilidad de éxito p","",2],
    rsuHabViv:[1,15,"Habitantes por vivienda","hab",1],
    rsuDias:[1,8,"Días de generación y almacenamiento","días",0]
  },
  /* Mensaje si PRO[k] está lleno y fuera de rango */
  fuera:function(k){
    var r=TR_RSU.R[k];if(!r||PRO[k]===""||PRO[k]===null||PRO[k]===undefined)return null;
    var v=Number(PRO[k]);
    if(!isFinite(v)||v<r[0]-1e-12||v>r[1]+1e-12)return r[2]+" = "+nf(v,r[4])+(r[3]?" "+r[3]:"")+" está fuera del rango "+nf(r[0],r[4])+" – "+nf(r[1],r[4])+(r[3]?" "+r[3]:"")+".";
    return null;},
  tarjetas:[],
  registrarTarjeta:function(def){TR_RSU.tarjetas.push(def);}
};
