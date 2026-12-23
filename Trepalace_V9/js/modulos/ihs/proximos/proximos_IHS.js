/* ==========================================================
   IHS — Redes e instalaciones hidrosanitarias — MÓDULOS PRÓXIMAMENTE  (proximos_IHS.js)
   Marcadores sin cálculo. Para activarlos: copiar plantilla/ y borrar su entrada aquí.
   ========================================================== */

/* Módulo 8 · Tubería vertical — Caudal, diámetro y pérdidas de los montantes de edificios de varios pisos. */
MODULOS.push({
  id:"tuberia_vertical_IHS", titulo:"Tubería vertical (edificios)", soloEdificio:true, descripcion:"Caudal, diámetro y pérdidas de los montantes de edificios de varios pisos.",
  grupo:"aguafria", orden:8, icono:"vert_IHS", iconoSvg:"<path d=\"M12 3v18\"/><path d=\"M8 7h4M8 12h4M8 17h4\"/><path d=\"M16 6l-4-3-4 3\"/>", valores:{}, proximamente:true});

/* Módulo 9 · Agua caliente — Demanda, calentadores y red de distribución. */
MODULOS.push({
  id:"agua_caliente_IHS", titulo:"Agua caliente", descripcion:"Demanda, calentadores y red de distribución.",
  grupo:"internas", orden:9, icono:"cal_IHS", iconoSvg:"<path d=\"M12 21a5 5 0 0 0 5-5c0-3-2-4-3-7-1 2-3 2-3 5-1-1-1.5-2-1.5-3C7 13 7 14.5 7 16a5 5 0 0 0 5 5z\"/>", valores:{}, proximamente:true});

/* Módulo 11 · Aguas lluvias — Canales, bajantes y colectores pluviales. */
MODULOS.push({
  id:"aguas_lluvias_IHS", titulo:"Aguas lluvias", descripcion:"Canales, bajantes y colectores pluviales.",
  grupo:"internas", orden:11, icono:"lluv_IHS", iconoSvg:"<path d=\"M6 14a4 4 0 0 1 .5-8A5.5 5.5 0 0 1 17 7a3.5 3.5 0 0 1 1 7z\"/><path d=\"M8 18l-1 2M12 18l-1 2M16 18l-1 2\"/>", valores:{}, proximamente:true});

/* Módulo 12 · Red de acueducto — Red de distribución por mallas o ramales. */
MODULOS.push({
  id:"red_acueducto_IHS", titulo:"Red de acueducto", descripcion:"Red de distribución por mallas o ramales.",
  grupo:"externas", orden:12, icono:"red_IHS", iconoSvg:"<circle cx=\"5\" cy=\"6\" r=\"2\"/><circle cx=\"19\" cy=\"6\" r=\"2\"/><circle cx=\"12\" cy=\"18\" r=\"2\"/><path d=\"M7 6h10M6 8l5 8.3M18 8l-5 8.3\"/>", valores:{}, proximamente:true});

/* Módulo 13 · Alcantarillado sanitario — Tramos, pendientes, velocidades y pozos de inspección. */
MODULOS.push({
  id:"alc_sanitario_IHS", titulo:"Alcantarillado sanitario", descripcion:"Tramos, pendientes, velocidades y pozos de inspección.",
  grupo:"externas", orden:13, icono:"alc_IHS", iconoSvg:"<path d=\"M3 7h18M3 7v10h18V7\"/><path d=\"M7 17v3M17 17v3M8 12h8\"/>", valores:{}, proximamente:true});

/* Módulo 14 · Alcantarillado pluvial — Método racional, tiempos de concentración y colectores. */
MODULOS.push({
  id:"alc_pluvial_IHS", titulo:"Alcantarillado pluvial", descripcion:"Método racional, tiempos de concentración y colectores.",
  grupo:"externas", orden:14, icono:"lluv_IHS", iconoSvg:"<path d=\"M6 14a4 4 0 0 1 .5-8A5.5 5.5 0 0 1 17 7a3.5 3.5 0 0 1 1 7z\"/><path d=\"M8 18l-1 2M12 18l-1 2M16 18l-1 2\"/>", valores:{}, proximamente:true});
