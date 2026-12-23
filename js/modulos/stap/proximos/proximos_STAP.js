/* ==========================================================
   STAP — Sistemas de tratamiento de agua potable (PTAP) — MÓDULOS PRÓXIMAMENTE  (proximos_STAP.js)
   Marcadores sin cálculo. Para activarlos: copiar plantilla/ y borrar su entrada aquí.
   ========================================================== */

/* Módulo 7 · Filtración — Filtros rápidos: lecho, lavado y pérdidas. */
MODULOS.push({
  id:"filtracion_STAP", titulo:"Filtración", descripcion:"Filtros rápidos: lecho, lavado y pérdidas.",
  grupo:"tratamiento", orden:12, icono:"fil_STAP", iconoSvg:"<rect x=\"5\" y=\"3\" width=\"14\" height=\"18\" rx=\"2\"/><path d=\"M5 9h14M5 13h14M8 17h.01M12 17h.01M16 17h.01\"/>", valores:{}, proximamente:true});

/* Módulo 8 · Desinfección — Tanque de contacto y dosificación de cloro. */
MODULOS.push({
  id:"desinfeccion_STAP", titulo:"Desinfección", descripcion:"Tanque de contacto y dosificación de cloro.",
  grupo:"tratamiento", orden:13, icono:"sol_STAP", iconoSvg:"<circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4\"/>", valores:{}, proximamente:true});

/* Módulo 9 · Almacenamiento — Volumen del tanque de compensación. */
MODULOS.push({
  id:"almacenamiento_STAP", titulo:"Almacenamiento", descripcion:"Volumen del tanque de compensación.",
  grupo:"tratamiento", orden:14, icono:"tan_STAP", iconoSvg:"<path d=\"M5 6c0-1.7 3.1-3 7-3s7 1.3 7 3v12c0 1.7-3.1 3-7 3s-7-1.3-7-3z\"/><path d=\"M5 6c0 1.7 3.1 3 7 3s7-1.3 7-3M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3\"/>", valores:{}, proximamente:true});
