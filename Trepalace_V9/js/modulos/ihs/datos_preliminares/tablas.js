/* ==========================================================
   IHS · DATOS PRELIMINARES — tablas  (tablas.js)
   Tablas para el diseño de la red de agua potable (agua fría) de una edificación:
   se consultan como DP_IHS.T.<nombre>.
   Fuentes: Rodríguez Díaz, H. A. "Diseños hidráulicos, sanitarios y de gas en edificaciones"
   (anexos 3A y 3B, tablas de aparatos y factores de simultaneidad), NTC 1500 y RAS (dotaciones).
   ========================================================== */

/* ==========================================================
   1. OBJETO DP_IHS
   ========================================================== */
var DP_IHS={T:{},
  /* Aparato por nombre */
  aparato:function(n){var L=DP_IHS.T.APARATOS;for(var i=0;i<L.length;i++)if(L[i][0]===n)return {n:L[i][0],z:Number(L[i][1])||0,qmin:L[i][2],qrec:L[i][3],dmin:L[i][4],pmin:L[i][5],prec:L[i][6],uc:Number(L[i][7])||0};return null;},
  /* Diámetro efectivo (m) de un diámetro nominal (in) */
  dEf:function(nom){var L=DP_IHS.T.DIAMETROS;for(var i=0;i<L.length;i++)if(L[i][0]===Number(nom))return L[i][1];return NaN;},
  /* Nivel de complejidad (RAS Tabla A.3.1) */
  nivelComplejidad:function(p){p=Number(p);return p<=2500?"Bajo":p<=12500?"Medio":p<=60000?"Medio Alto":"Alto";},
  /* Longitud equivalente (m) de un accesorio para un diámetro nominal; 1 1/4" y 2 1/2" se interpolan */
  le:function(k,nom){
    var T=DP_IHS.T.LE[k],D=DP_IHS.T.LE_D;if(!T)return NaN;nom=Number(nom);
    for(var i=0;i<D.length;i++)if(D[i]===nom)return T[i]===null?NaN:T[i];
    for(var j=0;j<D.length-1;j++)if(nom>D[j]&&nom<D[j+1]&&T[j]!==null&&T[j+1]!==null)return T[j]+(T[j+1]-T[j])*(nom-D[j])/(D[j+1]-D[j]);
    return NaN;}};

/* ==========================================================
   2. TABLAS DE REFERENCIA (dato + bloque que la muestra)
   ========================================================== */
/* ================= 1. CONDICIONES DE FUNCIONAMIENTO DE LOS APARATOS =================
   [aparato, altura recomendada de la salida (m), Q mínimo (L/s), Q recomendado (L/s), ø mínimo (in),
    presión mínima (m.c.a.), presión recomendada (m.c.a.), unidades de consumo UC] */
DP_IHS.T.APARATOS=[
  ["Bañera",0.6,0.3,0.35,0.75,2,7,2],
  ["Bebedero",1.2,0.1,0.15,0.5,2.5,7,1],
  ["Bidet",0.2,0.1,0.15,0.5,3,7,1],
  ["Calentador eléctrico",1.5,0.3,0.45,0.75,2,7,3],
  ["Ducha",2,0.2,0.3,0.5,1.5,7,2],
  ["Inodoro de tanque",0.2,0.3,0.35,0.5,2,7,3],
  ["Inodoro de fluxómetro 1",0.6,1,1,1,7,14,10],
  ["Inodoro de fluxómetro 2",0.6,2,2,1.25,11,14,15],
  ["Inodoro de fluxómetro 3",0.6,2.5,2.5,1.5,14,14,17],
  ["Lavadero 1",1.2,0.2,0.3,0.5,2,7,3],
  ["Lavadero 2",1.2,0.3,0.45,0.5,2,7,3],
  ["Lavadora",0.85,0.3,0.45,0.5,2,7,3],
  ["Lavaescobas",0.6,0.3,0.3,0.5,2,7,2],
  ["Lavamanos",0.6,0.188,0.3,0.5,2,7,1],
  ["Lavaplatos 1",0.8,0.25,0.4,0.5,2,7,2],
  ["Lavaplatos 2",0.8,0.3,0.45,0.5,2,7,3],
  ["Manguera Jardín 1",0.2,0.25,0.4,0.5,10,10,3],
  ["Manguera Jardín 2",0.2,0.3,0.45,0.75,10,10,3],
  ["Nevera",0.4,0.1,0.12,0.5,1.5,7,1],
  ["Orinal sencillo",1.2,0.15,0.25,0.5,2,7,3],
  ["Orinal fluxómetro muro",1.2,2,2,0.75,10,10,5],
  ["Orinal fluxómetro pedestal",1.2,2.5,2.5,0.75,14,14,10],
  ["Surtidor grama",0.1,0.2,0.2,0.5,10,10,1],
  ["Tanque elevado",1.5,0.15,0.15,0.375,1.5,7,1],
  ["Vertedero",0.6,0.2,0.3,0.5,5,10,2],
  ["Inodoro Público con Fluxómetro",0.4,0.95,2.5,1,15,25,10],
  ["Inodoro Público con Tanque de limpieza",0.4,0.19,0.19,0.5,7,10,5],
  ["Orinal Público con Fluxómetro ø=2,5 cm",1.2,0.95,0.95,1,15,15,10],
  ["Orinal Público con Fluxómetro ø=2 cm",1.2,0.95,0.95,0.75,15,15,5],
  ["Orinal Público con Tanque de limpieza",1.2,0.19,0.19,0.5,5,10,3],
  ["Orinal Público con Llave",1.2,0.19,0.19,0.5,5,10,2],
  ["Lavamanos Público con Llave",0.85,0.19,0.19,0.5,5,10,4],
  ["Ducha Pública con Válvula Mezcladora",2,0.32,0.32,0.5,10,10,4],
  ["Fregadero de servicio Público con Llave",0.9,0.28,0.28,0.5,5,10,3],
  ["Fregadero de Cocina Hotel - Restaurante con Llave",0.9,0.28,0.28,0.5,5,10,4],
  ["Inodoro Privado con Fluxómetro",0.4,0.95,2.5,1,15,25,6],
  ["Inodoro Privado con Tanque de limpieza",0.4,0.19,0.19,0.5,7,10,3],
  ["Lavamanos Privado con Llave",0.85,0.188,0.19,0.5,5,10,1],
  ["Bidet Privado con Llave",0.4,0.15,0.2,0.5,5,10,1],
  ["Tina Privada con Llave",0.55,0.32,0.32,0.5,2,10,2],
  ["Ducha Privada con Válvula mezcladora",2,0.28,0.28,0.5,10,10,2],
  ["Fregadero de Cocina privado con Llave",0.9,0.28,0.28,0.5,5,10,3],
  ["Lavadero Privado con Llave",0.9,0.28,0.28,0.5,5,10,3],
  ["Lavadora Privada con Llave",0.9,0.28,0.28,0.5,5,10,3],
  ["Lavaplatos Privado con Llave",0.9,0.28,0.28,0.5,5,10,2],
  ["Llave de Jardín Privado con Llave",0.6,0.32,0.32,0.5,5,10,3],
  ["Calentador Privado",1.5,0.3,0.45,0.75,2,7,3],
  ["Nevera Privada",1.5,0.1,0.15,0.5,2,7,1]];
function bloqueAparatos_IHS(){
  return tablaHTML("Condiciones básicas de funcionamiento de los aparatos sanitarios",["Aparato sanitario o salida","Altura recomendada (m)","Q mínimo (L/s)","Q recomendado (L/s)","ø mínimo (in)","Presión mínima (m.c.a.)","Presión recomendada (m.c.a.)","Unidades de consumo (UC)"],
    DP_IHS.T.APARATOS.map(function(a){return [a[0],a[1]===""?"—":nf(a[1],2),nf(a[2],3),nf(a[3],2),a[4],nf(a[5],1),nf(a[6],1),a[7]===""?"—":nf(a[7],0)];}),
    nota("Unidad de consumo (UC): gasto normal de un lavamanos privado en funcionamiento normal (método de Hunter modificado). La altura es la de la salida sobre el piso terminado."));}

/* ================= 2. DIÁMETROS COMERCIALES (tubería PVC presión) ================= */
DP_IHS.T.DIAMETROS=[[0.5,0.01818],[0.75,0.02363],[1,0.0302],[1.25,0.03814],[1.5,0.04368],[2,0.05458],[2.5,0.06607],[3,0.08042],[4,0.10342],[6,0.15222]];
function bloqueDiametros_IHS(){
  var fr={0.5:"1/2",0.75:"3/4",1:"1",1.25:"1 1/4",1.5:"1 1/2",2:"2",2.5:"2 1/2",3:"3",4:"4",6:"6"};
  return tablaHTML("Diámetros comerciales de tubería PVC a presión",["Diámetro nominal (in)","Diámetro nominal (fracción)","Diámetro efectivo interior (m)","Diámetro efectivo interior (mm)"],
    DP_IHS.T.DIAMETROS.map(function(d){return [nf(d[0],2),fr[d[0]]+'"',nf(d[1],5),nf(d[1]*1000,2)];}),
    nota("El diámetro de cada tramo es el menor diámetro comercial cuyo diámetro interior es mayor o igual que el diámetro teórico requerido por la velocidad de diseño."));}

/* ================= 3. ACCESORIOS: COEFICIENTE K (tabla 3.4A) ================= */
DP_IHS.T.ACCESORIOS=[["codo","Codo 90°",0.9],["teeL","Tee salida lateral",0.9],["teeB","Tee salida bilateral",2],["teeD","Tee paso directo",0.15],
  ["check","Válvula de cheque",2.5],["comp","Válvula de compuerta",0.25],["rapida","Válvula de cierre rápido",7.7],["red1","Reducción 1\" a 3/4\"",0.3],["red34","Reducción 3/4\" a 1/2\"",0.3]];
function bloqueK_IHS(){
  return tablaHTML("Coeficiente de pérdida local K por accesorio",["Accesorio","Coeficiente K"],DP_IHS.T.ACCESORIOS.map(function(a){return [a[1],nf(a[2],2)];}),
    nota("h<sub>m</sub> = ΣK · V² / 2g. Valores de la tabla 3.4A del texto de referencia."));}

/* ================= 4. ACCESORIOS: LONGITUD EQUIVALENTE (anexo 3B) ================= */
DP_IHS.T.LE_D=[0.5,0.75,1,1.5,2,3,4];
DP_IHS.T.LE={
  codo:[0.6,0.9,1.2,1.8,2.4,3.8,5.1],
  teeL:[0.6,0.9,1.2,1.8,2.4,3.8,5.1],
  teeB:[1.2,1.9,2.6,4,5.2,8.4,11.4],
  teeD:[0.1,0.1,0.2,0.3,0.4,0.6,0.9],
  check:[1.6,2.4,3.2,5,6.6,10.5,14.2],
  comp:[0.2,0.2,0.3,0.5,0.7,1,1.4],
  rapida:[4.8,7.3,9.9,15.4,20.2,32.3,43.8],
  red1:[null,0.2,null,null,null,null,null],
  red34:[0.3,null,null,null,null,null,null]};
function bloqueLe_IHS(){
  return tablaHTML("Longitud equivalente de los accesorios (m)",["Accesorio",'ø 1/2"','ø 3/4"','ø 1"','ø 1 1/2"','ø 2"','ø 3"','ø 4"'],
    DP_IHS.T.ACCESORIOS.map(function(a){return [a[1]].concat(DP_IHS.T.LE[a[0]].map(function(v){return v===null?"—":nf(v,1);}));}),
    nota("h<sub>m</sub> = f · ΣL<sub>e</sub> / D · V² / 2g, con f = 0,2131·Re<sup>−0,2104</sup> (tubería lisa). Para 1 1/4\" y 2 1/2\" la longitud equivalente se interpola linealmente."));}

/* ================= 5. FACTOR DE SIMULTANEIDAD POR CLASE DE INSTALACIÓN ================= */
DP_IHS.T.CLASES=["Instalación hidráulica residencial","Predominio de aparatos comunes","Predominio de aparatos con fluxómetro"];
function bloqueSimultaneidad_IHS(){
  return tablaHTML("Factor de simultaneidad según la clase de instalación",["Clase de instalación","Factor de simultaneidad (n ≥ 2)"],
    [["Clase 1: predominio de aparatos comunes","F.S. = 1 / log₁₀(n)"],["Clase 2: predominio de aparatos con fluxómetro","F.S. = 1 / √(n − 1) − 0,07"],["Clase 3: instalación hidráulica residencial","F.S. = 1 / √(n − 1)"]],
    nota("n: número de aparatos servidos por el tramo. Q máximo probable = F.S. × Σ Q recomendado de los aparatos. Con un solo aparato F.S. = 1, y el factor no puede ser mayor que 1."));}

/* ================= 6. MÉTODO DE HUNTER MODIFICADO ================= */
function bloqueHunter_IHS(){
  return tablaHTML("Caudal máximo probable por unidades de consumo (Hunter modificado)",["Rango de UC","Aparatos comunes (sin fluxómetro)","Aparatos con fluxómetro"],
    [["3 < UC < 240","Q = 0,1163 · UC<sup>0,6875</sup>","Q = 0,7243 · UC<sup>0,384</sup>"],["260 < UC < 1 000","Q = 0,074 · UC<sup>0,7504</sup>","Q = 0,3356 · UC<sup>0,5281</sup>"]],
    nota("Q en L/s. Entre 240 y 260 UC se usa la ecuación del primer rango hasta 250 UC. Un tramo que alimenta un solo aparato se diseña con el caudal recomendado de ese aparato."));}

/* ================= 7. DOTACIÓN NETA MÁXIMA Y COEFICIENTES DE AFECTACIÓN ================= */
DP_IHS.T.DOTACION={"Bajo":110,"Medio":135,"Medio Alto":145,"Alto":155};
DP_IHS.T.AFECTACION=[["Nivel socioeconómico","Incierto","0,8 – 1,2"],["Temperatura","Directo","0,9 – 1,2"],["Micromedición","Inverso","0,7 – 1,1"],["Precio","Inverso","0,7 – 1,2"],["Calidad del agua y presión en la red","Directo","0,9 – 1,2"],["Desarrollo industrial","Directo","1 – 1,2"],["Población flotante","Directo","1 – 1,2"]];
function bloqueDotacion_IHS(){
  return tablaHTML("Dotación neta máxima según el nivel de complejidad",["Nivel de complejidad","Población (hab)","Dotación neta máxima (L/hab·día)"],
    [["Bajo","< 2 500","110"],["Medio","2 501 a 12 500","135"],["Medio Alto","12 501 a 60 000","145"],["Alto","> 60 000","155"]],"")+
    tablaHTML("Coeficiente de afectación de la dotación neta",["Factor","Sentido","Coeficiente"],DP_IHS.T.AFECTACION,
    nota("Dotación de diseño = dotación neta máxima × coeficiente de afectación."));}

/* ================= 8. PÉRDIDA EN EL MEDIDOR ================= */
DP_IHS.T.MEDIDORES=["Medidor de velocidad","Medidor de volumen"];
function bloqueMedidor_IHS(){
  return tablaHTML("Pérdida de carga en el medidor",["Tipo de medidor","Ecuación"],
    [["Velocidad (chorro único o múltiple)","h<sub>med</sub> = 1,264 · V<sup>1,8357</sup> / D<sup>0,1394</sup>"],["Volumen (disco)","h<sub>med</sub> = 2,0655 · Q<sup>1,9959</sup> / D<sup>3,7374</sup>"]],
    nota("V en m/s, Q en m³/s y D (diámetro del medidor, igual al del tramo de llegada) en m. Se recomienda que la pérdida no supere 10 m.c.a."));}
