/* ==========================================================
   VENTANA 1 — TÉRMINOS DE REFERENCIA · rangos  (rangos.js)
   Rangos y criterios normativos: se consultan como TR_STAP.R.<nombre>
   ========================================================== */

/* ==========================================================
   1. RANGOS Y REGISTRO DE TARJETAS
   ========================================================== */

var TR_STAP={
  R:{
    PERD_MAX:0.25,            /* pérdidas del sistema (máximo, Clase No. 1) */
    K1:[1.2,1.4],             /* coeficiente de consumo máximo diario */
    K2:[1.2,1.8],             /* coeficiente de consumo máximo horario */
    R_RANGO:[0.7,0.9],
    VF_RANGO:[0,0.15],        /* velocidad efectiva del flujo en la rejilla Vf (m/s) */
    PEND_ADU:[0.14,0.16],     /* pendiente de aducción S (m/m) */
    BL_ADU:[0.30,0.50],       /* borde libre de aducción BL (m) */
    VO_MIN:0.5                /* velocidad horizontal mínima Vo (m/s) */
  },
  rango:function(nombre){ return TR_STAP.R[nombre]; },

  /* Registro de tarjetas de parámetros. Cada tarjeta recoge los términos de referencia de una unidad. */
  tarjetas:[],
  registrarTarjeta:function(def){ TR_STAP.tarjetas.push(def); }
};
