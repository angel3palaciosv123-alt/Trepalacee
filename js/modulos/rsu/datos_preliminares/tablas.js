/* ==========================================================
   RSU · DATOS PRELIMINARES — tablas  (tablas.js)
   Tablas de caracterización y proyección de residuos: se consultan como DP_RSU.T.<nombre>
   Fuente principal: RAS — Título F (Sistemas de aseo urbano) y Título A (A.3.1).
   Las tablas marcadas como "valores de referencia" no son del RAS: son valores
   típicos y rangos usuales de literatura que solo sirven para validar.
   ========================================================== */

/* ==========================================================
   1. OBJETO DP_RSU
   ========================================================== */
var DP_RSU={T:{},
  tabla:function(nombre){return DP_RSU.T[nombre];},
  /* Nivel de complejidad según población (Tabla A.3.1) */
  nivelComplejidad:function(p){p=Number(p);return p<=2500?"Bajo":p<=12500?"Medio":p<=60000?"Medio Alto":"Alto";},
  /* Zα según nivel de confianza (%) */
  zAlfa:function(nc){var t=DP_RSU.T.CONFIANZA;for(var i=0;i<t.length;i++)if(Number(t[i][0])===Number(nc))return t[i][1];return null;}};

/* ==========================================================
   2. TABLAS DE REFERENCIA (dato + bloque que la muestra)
   ========================================================== */
/* ================= 1. NIVEL DE COMPLEJIDAD (RAS Tabla A.3.1) ================= */
DP_RSU.T.COMPLEJIDAD=[["Bajo","< 2 500","Baja"],["Medio","2 501 a 12 500","Baja"],["Medio Alto","12 501 a 60 000","Media"],["Alto","> 60 000","Alta"]];
function bloqueComplejidad_RSU(){
  return tablaHTML("Tabla A.3.1 — Nivel de complejidad del sistema",["Nivel de complejidad","Población en la zona urbana (hab) (1)","Capacidad económica de los usuarios (2)"],DP_RSU.T.COMPLEJIDAD,
    nota("(1) Proyectado al período de diseño, incluida la población flotante. (2) Incluye la capacidad económica de la población flotante; se evalúa con la metodología del DNP."));}

/* ================= 2. PRODUCCIÓN PER CÁPITA (RAS Tabla F.1.1) ================= */
DP_RSU.T.PPC={"Bajo":[0.30,0.75,0.45],"Medio":[0.30,0.95,0.45],"Medio Alto":[0.30,1.00,0.53],"Alto":[0.44,1.10,0.79]};
function bloquePPC_RSU(){
  return tablaHTML("Tabla F.1.1 — Valores indicativos de la producción per cápita (kg/hab·día)",["Nivel de complejidad","Valor mínimo","Valor máximo","Valor promedio"],
    Object.keys(DP_RSU.T.PPC).map(function(k){var v=DP_RSU.T.PPC[k];return [k,nf(v[0],2),nf(v[1],2),nf(v[2],2)];}),
    nota("La PPC del proyecto se calcula con la muestra (peso / habitantes / días); la plataforma avisa si queda fuera de este rango."));}

/* ================= 3. MÉTODOS DE CÁLCULO DE POBLACIÓN (RAS Tabla F.1.2) ================= */
DP_RSU.T.METODOS=[["Aritmético","X","X","",""],["Geométrico","X","X","X","X"],["Wappus","X","X","X","X"],["Gráfico","X(1)","X","X",""],["Exponencial","X(1)","X(1)","X(2)",""],["Detallar por zonas","","X","X","X"],["Detallar densidades","","X","X","X"]];
function bloqueMetodos_RSU(){
  return tablaHTML("Tabla F.1.2 — Métodos de cálculo permitidos según el nivel de complejidad",["Método de cálculo","Bajo","Medio","Medio Alto","Alto"],DP_RSU.T.METODOS,
    nota("(1) Optativo, sujeto a disponibilidad de datos. (2) Solo como método de comprobación."));}

/* ================= 4. CARACTERIZACIÓN SIN APROVECHAMIENTO (RAS Tabla F.1.3) ================= */
DP_RSU.T.CARAC_SIN=[
  ["Recolección y transporte, barrido y limpieza","Peso específico","X1","X1","X","X","D5057-90 (2006)"],
  ["","Contenido de humedad","X1","X1","X","X",""],
  ["Disposición final","Peso específico","X1","X1","X","X","D5057-90 (2006)"],
  ["","Contenido de humedad","X1","X1","X","X",""],
  ["","Permeabilidad de residuos compactados","X","X","X","X",""],
  ["","Metales (cadmio, cobre, mercurio, plomo y níquel)","","","X","X",""],
  ["","Capacidad de campo","","","X","X",""]];
function bloqueCaracSin_RSU(){
  return tablaHTML("Tabla F.1.3 — Caracterización física, química y biológica para sistemas de aseo sin aprovechamiento",["Sistema de tratamiento","Tipo de caracterización","Bajo","Medio","Medio Alto","Alto","Norma ASTM"],DP_RSU.T.CARAC_SIN,
    nota("X1: se puede usar información secundaria o de municipios similares. X: caracterización obligatoria."));}

/* ================= 5. CARACTERIZACIÓN CON APROVECHAMIENTO (RAS Tabla F.1.4) ================= */
DP_RSU.T.CARAC_CON=[
  ["Recolección y transporte, barrido y limpieza","Peso específico","X1","X1","X","X","D5057-90 (2007)"],
  ["","Contenido de humedad","X1","X1","X","X",""],
  ["Compostaje aeróbico, digestión anaeróbica","Peso específico","X1","X1","X","X","D5057-90 (2007)"],
  ["","Contenido de humedad","X1","X1","X","X",""],
  ["","Tamaño de partículas","","","X","X","E726-01 (2006)"],
  ["","Distribución del tamaño","","","X","X",""],
  ["","Nutrientes esenciales","X1","X1","X","X",""],
  ["","Biodegradabilidad","X1","X1","X1","X1",""],
  ["","Coliformes","X","X","X","X",""],
  ["","Metales (cadmio, cobre, mercurio, plomo y níquel)","","","X","X",""],
  ["Tratamiento térmico – recuperación de energía","Peso específico","X1","X1","X","X","D5057-90 (2007)"],
  ["","Contenido de humedad","X1","X1","X","X",""],
  ["","Tamaño de partículas","","","X","X","E726-01 (2006)"],
  ["","Materia volátil combustible","","","X","X",""],
  ["","Ceniza","","","X","X",""],
  ["","Punto de fusión de las cenizas","X1","X1","X","X","D5468-02 (2007)"],
  ["","Análisis elemental (C, H, O, N, S, cenizas)","X1","X1","X","X","E1279-89 / E778-08"],
  ["","Contenido de energía","X1","X1","X","X",""],
  ["","Carbono fijo","X1","X1","X","X",""],
  ["Reciclaje y reutilización","Tipo de residuo a reciclar","X1","X1","X","X",""],
  ["","Peso específico por tipo","","X1","X","X","D5057"],
  ["","Tamaño de partícula y distribución","","","X","X","E726-01 (2006)"],
  ["","Posibilidades de reúso y reciclaje","X","X","X","X",""],
  ["Tratamiento y disposición final","Peso específico","X1","X1","X","X","D5057-90 (2007)"],
  ["","Contenido de humedad","X1","X1","X","X",""],
  ["","Permeabilidad de residuos compactados","X","X","X","X",""],
  ["","Análisis elemental (C, H, O, N, S, cenizas)","X1","X1","X","X","E1279-89 / E778-08"],
  ["","Metales (cadmio, cobre, mercurio, plomo y níquel)","","","X","X",""],
  ["","Capacidad de campo","","","X","X",""]];
function bloqueCaracCon_RSU(){
  return tablaHTML("Tabla F.1.4 — Caracterización física, química y biológica para sistemas de aseo con aprovechamiento",["Sistema de tratamiento","Tipo de caracterización","Bajo","Medio","Medio Alto","Alto","Norma ASTM"],DP_RSU.T.CARAC_CON,
    nota("X1: se puede usar información secundaria o de municipios similares. X: caracterización obligatoria."));}

/* ================= 6. PESO UNITARIO Y HUMEDAD (RAS Tabla F.1.5) =================
   [nombre, rango peso unitario (kg/m³), típico, rango humedad (%), típico, fuente]
   Las filas con fuente "D" son datos aportados por el diseñador (no vienen en la tabla del RAS). */
DP_RSU.T.F15=[
  ["Residuos de comida mezclados","131 – 481",291,"50 – 80",70,"RAS"],
  ["Papel","42 – 131",89,"4 – 10",6,"RAS"],
  ["Cartón","42 – 80",50,"4 – 8",5,"RAS"],
  ["Plásticos","42 – 131",65,"1 – 4",2,"RAS"],
  ["Textiles","42 – 101",65,"6 – 15",10,"RAS"],
  ["Goma","101 – 202",131,"1 – 4",2,"RAS"],
  ["Cuero","101 – 261",160,"8 – 12",10,"RAS"],
  ["Residuos de jardín","59 – 225",101,"30 – 80",60,"RAS"],
  ["Madera","131 – 320",237,"15 – 40",20,"RAS"],
  ["Vidrio","160 – 481",196,"1 – 4",2,"RAS"],
  ["Latas de hojalata","50 – 160",89,"2 – 4",3,"RAS"],
  ["Aluminio","65 – 240",160,"2 – 4",2,"RAS"],
  ["Otros metales","131 – 1 151",320,"2 – 4",3,"RAS"],
  ["Suciedad, cenizas, etc.","320 – 1 000",481,"6 – 12",8,"RAS"],
  ["Cenizas","650 – 831",745,"6 – 12",6,"RAS"],
  ["Residuos de comida (húmedos)","475 – 950",540,"50 – 80",70,"RAS"],
  ["Tetrapack","42 – 80",50,"4 – 8",5,"D"],
  ["Tapabocas","42 – 101",65,"6 – 15",10,"D"],
  ["Plásticos de mecato","42 – 131",65,"1 – 4",2,"D"],
  ["Residuos hospitalarios","42 – 131",65,"1 – 4",2,"D"],
  ["ACU (aceite de cocina usado)","—",900,"—",1,"D"],
  ["RAEE","—",350,"—",2,"D"],
  ["RCD","—",1600,"—",5,"D"],
  ["RESPEL","—",800,"—",15,"D"]];
/* Valor típico por nombre: {rho, hum} */
DP_RSU.tipico=function(nombre){
  var n=String(nombre||"").toLowerCase();
  for(var i=0;i<DP_RSU.T.F15.length;i++){var f=DP_RSU.T.F15[i],m=f[0].toLowerCase();if(m===n||m.indexOf(n+" ")===0||n.indexOf(m+" ")===0)return {rho:f[2],hum:f[4]};}
  return null;};
function bloqueF15_RSU(){
  return tablaHTML("Tabla F.1.5 — Peso unitario y contenido de humedad de los residuos sólidos",["Tipo de residuo","Peso unitario — rango (kg/m³)","Peso unitario — típico (kg/m³)","Humedad — rango (% en peso)","Humedad — típico (%)","Fuente"],
    DP_RSU.T.F15.map(function(f){return [f[0],f[1],nf(f[2],0),f[3],nf(f[4],0),f[5]==="RAS"?"RAS F.1.5":"Dato del diseñador"];}),
    nota("Domésticos no compactados. Las filas marcadas como dato del diseñador (tetrapack, tapabocas, plásticos de mecato, hospitalarios, ACU, RAEE, RCD y RESPEL) fueron investigadas o aportadas de manera experimental por el diseñador; en la caracterización se pueden reemplazar por valores medidos."));}

/* ================= 7. NIVELES DE CONFIANZA ================= */
DP_RSU.T.CONFIANZA=[[99.7,3],[99,2.58],[98,2.33],[96,2.05],[95,1.96],[90,1.645],[80,1.28],[50,0.674]];
function bloqueConfianza_RSU(){
  return tablaHTML("Niveles de confianza para el tamaño de la muestra",["Nivel de confianza (%)","Zα"],DP_RSU.T.CONFIANZA.map(function(r){return [nf(r[0],1),nf(r[1],3)];}),
    nota("n = N·Zα²·p·q / [e²·(N − 1) + Zα²·p·q]"));}
