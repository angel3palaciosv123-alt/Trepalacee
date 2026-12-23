/* ==========================================================
   STAP · DATOS PRELIMINARES — tablas propias de potabilización  (tablas_ptap.js)
   Clase No. 1 (caudal), Clases No. 6 y 7 (floculadores hidráulicos) y Clase No. 8
   (sedimentadores de alta tasa). Se consultan como DP_STAP.T.<nombre>.
   ========================================================== */

/* ---------- Caudal de diseño (Clase No. 1) ---------- */
DP_STAP.T.CONSUMO=[["Pérdidas del sistema (%P)","—","25","%","DB = DN / (1 − %P)"],
  ["Coeficiente de consumo máximo diario K1","1,2","1,4","—","Mayor en poblaciones pequeñas. QMD = Qmd × K1"],
  ["Coeficiente de consumo máximo horario K2","1,2","1,8","—","Mayor en poblaciones pequeñas. QMH = QMD × K2"]];
function bloqueConsumo_STAP(){return tablaHTML("Pérdidas y coeficientes de consumo",["Parámetro","Mínimo","Máximo","Unidad","Uso"],DP_STAP.T.CONSUMO,
  nota("Caudal de diseño: QD = QMD si la población cuenta con almacenamiento en las viviendas (tanques elevados o albercas); en caso contrario QD = QMH."));}

/* ---------- Floculadores (Clases No. 6 y 7) ---------- */
DP_STAP.T.FLOC_GEN=[["Número mínimo de secciones con gradientes distintos","2 (hidráulicos) · 3 (mecánicos)"],
  ["Gradientes óptimos de mezcla","20 – 60 s⁻¹"],["Tiempo de retención hidráulica","10 – 40 min"],
  ["Número de Camp (G·T)","20 000 – 150 000"],["Número mínimo de unidades","2 (plantas pequeñas) · 3 (plantas grandes)"]];
DP_STAP.T.FLOC_H={Q:[0,50],G:[20,60],SEC:[2,4],T:[10,40],J:[1.0,2.0],V:[0.15,0.60],VG:0.15,CAMP:[20000,150000]};
DP_STAP.T.FLOC_V={Q:[50,1000],G:[20,90],SEC:[2,4],T:[20,40],J:[2.0,4.0],V:[0.15,0.80],S:[1,2],H1:[0.3,0.6],CAMP:[20000,150000]};
/* Coeficiente de Manning de los tabiques (Clase No. 6) */
DP_STAP.T.N_TABIQUE={"Acrílico y vidrio (prototipos de laboratorio)":0.009,"PVC y fibra de vidrio":0.010,"Madera pulida, acero y plástico de alta densidad":0.011,
  "Hormigón liso":0.013,"Hormigón irregular":0.017};
/* Coeficiente de sumergencia α (flujo vertical): filas h2/h1 = 0,0…0,9; columnas +0,00…+0,09 */
DP_STAP.T.ALFA=[
 [1.000,1.004,1.006,1.006,1.007,1.007,1.006,1.006,1.006,1.005],
 [1.005,1.003,1.002,1.000,0.998,0.996,0.994,0.992,0.989,0.987],
 [0.985,0.982,0.980,0.977,0.975,0.972,0.970,0.967,0.964,0.961],
 [0.959,0.956,0.953,0.950,0.947,0.944,0.941,0.938,0.935,0.932],
 [0.929,0.926,0.922,0.919,0.915,0.912,0.908,0.904,0.900,0.896],
 [0.892,0.888,0.884,0.880,0.875,0.871,0.866,0.861,0.856,0.851],
 [0.846,0.841,0.836,0.830,0.824,0.818,0.813,0.806,0.800,0.794],
 [0.787,0.780,0.773,0.766,0.758,0.750,0.742,0.732,0.723,0.714],
 [0.703,0.692,0.681,0.669,0.656,0.644,0.631,0.618,0.604,0.590],
 [0.574,0.557,0.539,0.520,0.498,0.471,0.441,0.402,0.352,0.275]];
/* α por interpolación lineal en la tabla (r = h2/h1, 0 ≤ r < 1) */
DP_STAP.alfa=function(r){
  if(!(r>=0))return NaN; if(r>=0.99)return DP_STAP.T.ALFA[9][9];
  var x=r*100,i=Math.floor(x),f=x-i,a=function(k){return DP_STAP.T.ALFA[Math.floor(k/10)][k%10];};
  return i>=99?a(99):a(i)+(a(i+1)-a(i))*f;};
/* Viscosidad cinemática ν (m²/s) por interpolación en DP_STAP.T.VISC (°C, ×10⁻⁶) */
DP_STAP.nu=function(T){
  var V=DP_STAP.T.VISC;T=Number(T);if(!isFinite(T))return NaN;
  if(T<=V[0][0])return V[0][1]*1e-6;
  for(var i=1;i<V.length;i++){if(T<=V[i][0]){var a=V[i-1],b=V[i];return (a[1]+(b[1]-a[1])*(T-a[0])/(b[0]-a[0]))*1e-6;}}
  return V[V.length-1][1]*1e-6;};
function bloqueFloculadores_STAP(){
  var H=DP_STAP.T.FLOC_H,V=DP_STAP.T.FLOC_V,r=function(a,u){return nf(a[0],2).replace(/,00$/,"")+" – "+nf(a[1],2).replace(/,00$/,"")+(u?" "+u:"");};
  return tablaHTML("Floculadores — criterios generales de diseño",["Parámetro","Valor o rango"],DP_STAP.T.FLOC_GEN)+
    tablaHTML("Floculadores hidráulicos de tabiques — parámetros de diseño",["Parámetro","Flujo horizontal","Flujo vertical"],[
      ["Caudal de diseño","≤ 50 L/s","50 – 1 000 L/s"],["Gradientes óptimos de mezcla",r(H.G,"s⁻¹"),r(V.G,"s⁻¹")],
      ["Número de secciones con gradientes diferentes",r(H.SEC),r(V.SEC)],["Tiempo de retención hidráulica",r(H.T,"min"),r(V.T,"min")],
      ["Profundidad de la unidad",r(H.J,"m")+" (usualmente 1,6)",r(V.J,"m")],["Velocidad de flujo entre tabiques",r(H.V,"m/s"),r(V.V,"m/s")],
      ["Velocidad en los giros","≤ 0,15 m/s","—"],["Sumergencia de los tabiques h1","—",r(V.H1,"m")],
      ["Pendiente del fondo","Igual a la pérdida de carga calculada",r(V.S,"%")]],
      nota("Horizontal: L = V·T·60 · H = h1 + h2 · h1 = k·N·V²/2g (k ≈ 3) · h2 = (n·V/Rh<sup>2/3</sup>)²·L · G = √(g·H/(ν·T)) · E = 1,5·b.<br>Vertical: H = G²·ν·T/g · M = V·T/J · N = M − 1 · hf = H/N · h2 = h1 − hf · q = 1,84·α·h1<sup>3/2</sup> · B = Q/q · E = Q/(B·V) · A = Q/√(Cd²·2g·hf) (Cd = 0,71) · a = A/B · Vp = Q/A · G = √(f·Vp³/(8·Rh·ν)).<br>Número de Camp: N<sub>Camp</sub> = Σ G·T."))+
    tablaHTML("Coeficiente de Manning de los tabiques",["Tipo de superficie o revestimiento","n"],Object.keys(DP_STAP.T.N_TABIQUE).map(function(k){return [k,nf(DP_STAP.T.N_TABIQUE[k],3)];}))+
    tablaHTML("Coeficiente de sumergencia α (floculador de flujo vertical)",["h2/h1"].concat([0,1,2,3,4,5,6,7,8,9].map(function(c){return "+0,0"+c;})),
      DP_STAP.T.ALFA.map(function(f,i){return [nf(i/10,1)].concat(f.map(function(v){return nf(v,3);}));}));}

/* ---------- Sedimentador de alta tasa (Clase No. 8, RAS Título C) ---------- */
DP_STAP.T.SED={T:[10,25],H:[3.0,5.5],CS_ANG:[120,185],CS_PRO:[200,300],RE:500,RE_REC:250,TH:[45,60],LP:[1,2],E:0.05,ESP:[0.008,0.010],
  V:[0.05,0.13],SOBRE:1.0,BAJO:0.5,TIRANTE:0.08,TOLVA:45,NMIN:2};
function bloqueSedimentador_STAP(){
  return tablaHTML("Sedimentador de alta tasa — parámetros de diseño",["Parámetro","Límite o criterio"],[
    ["Tiempo de detención general","10 a 15 min"],["Profundidad general del tanque","4,0 a 5,5 m"],
    ["Carga superficial con placas angostas","120 a 185 m³/m²·día"],["Carga superficial con placas profundas","200 a 300 m³/m²·día"],
    ["Número de Reynolds","100 a 500 (recomendado < 250)"],["Inclinación de placas","45° a 60°"],["Longitud inclinada de placas","1 a 2 m"],
    ["Espaciamiento entre placas","5 cm"],["Espesor de placas de asbesto-cemento","8 a 10 mm"],["Velocidad promedio entre placas","0,05 a 0,13 m/min"],
    ["Profundidad indicada para sedimentadores con placas","3 a 5 m"],["Tiempo de detención indicado para sedimentadores con placas","15 a 25 min"],
    ["Número mínimo de unidades","2"],["Tirante mínimo en canaletas o tuberías de salida","8 cm"],["Agua sobre el bloque de placas","mínimo 1,0 m"],
    ["Agua debajo del bloque de placas","mínimo 0,50 m"],["Extracción de lodos","continua (superficies inclinadas ≥ 45°)"]],
    nota("Placa angosta ≈ 1,20 m de alto × 2,40 m de ancho · placa profunda ≈ 1,2 – 1,5 m de ancho × 2,4 – 3,2 m de profundidad. Pandeo máximo de las placas 0,05 m.<br>Q<sub>día</sub> = Q<sub>L/s</sub> × 86,4 · A = Q/Cs · L = A/B · t = V/Q · v = Q/A<sub>flujo</sub> · Re = 2e·Vo/ν."));}
