/* ==========================================================
   IHS · AGUA RESIDUAL — tablas de referencia  (tablas_residual.js)
   Hoja "Diseño del sistema de la red de desagüe": unidades de descarga de los aparatos,
   lista de tuberías PAVCO (diámetro nominal e interior), coeficientes de Manning,
   viscosidad del agua y tipos de accesorio de los nodos. Se consultan como DP_IHSR.T.<nombre>.
   ========================================================== */
var DP_IHSR={T:{}};

/* Unidades de descarga por aparato (hoja de Santa Rosalía; 1 UD ≈ 1 pie³/min ≈ 0,47 L/s) */
DP_IHSR.T.APARATOS=[["Ducha",2],["Lavamanos",1],["Lavaplatos",2],["Lavadero",3],["Lavadora",3],["Sanitario de tanque",4],["Sanitario con fluxómetro",8],["Orinal",2],["Sifón de piso",1],["Bañera",2]];
DP_IHSR.ud=function(ap){for(var i=0;i<DP_IHSR.T.APARATOS.length;i++)if(DP_IHSR.T.APARATOS[i][0]===ap)return DP_IHSR.T.APARATOS[i][1];return NaN;};

/* Lista PAVCO: [diámetro nominal (pulg, decimal), fraccionario, diámetro interior (m)] */
DP_IHSR.T.TUBOS=[[0.5,"1/2",0.01818],[0.75,"3/4",0.02363],[1,"1",0.0302],[1.25,"1 1/4",0.03814],[1.5,"1 1/2",0.04268],[2,"2",0.05448],[2.5,"2 1/2",0.06607],[3,"3",0.0762],[4,"4",0.1077],[6,"6",0.16004],[8,"8",0.2032]];
DP_IHSR.tubo=function(dn){for(var i=0;i<DP_IHSR.T.TUBOS.length;i++)if(Math.abs(DP_IHSR.T.TUBOS[i][0]-dn)<1e-9)return DP_IHSR.T.TUBOS[i];return null;};
DP_IHSR.fracc=function(dn){var t=DP_IHSR.tubo(dn);return t?t[1]:String(dn).replace(".",",");};
/* Diámetro nominal según el diámetro mínimo (como la hoja: 2", 3", 4", 6" y 8") */
DP_IHSR.T.ESCALA_DN=[2,3,4,6,8];
DP_IHSR.nominalPara=function(dmin){var L=DP_IHSR.T.ESCALA_DN;for(var i=0;i<L.length;i++)if(dmin<L[i]+0.01)return L[i];return null;};

/* Coeficiente de Manning (lista de la hoja + tuberías plásticas) */
DP_IHSR.T.MANNING={"PVC sanitaria (tubería plástica lisa)":0.009,"PVC / polietileno (valor conservador)":0.010,"Canal de concreto / liso":0.012,"Asfalto o pavimento":0.014,
  "Canal de concreto rugoso":0.017,"Canal de tierra (bien mantenido)":0.025,"Canal de tierra (irregular, vegetación)":0.0425,"Ríos naturales con piedras y vegetación":0.055};

/* Viscosidad cinemática del agua [°C, m²/s] */
DP_IHSR.T.VISC=[[0,1.785e-6],[5,1.519e-6],[10,1.306e-6],[15,1.141e-6],[18,1.06e-6],[20,1.003e-6],[25,8.93e-7],[30,8.0e-7],[40,6.58e-7],[50,5.53e-7],[60,4.74e-7],[70,4.13e-7],[80,3.64e-7],[90,3.26e-7],[100,2.94e-7]];
DP_IHSR.nu=function(T){var V=DP_IHSR.T.VISC;T=Number(T);if(!isFinite(T))return NaN;if(T<=V[0][0])return V[0][1];
  for(var i=1;i<V.length;i++)if(T<=V[i][0]){var a=V[i-1],b=V[i];return a[1]+(b[1]-a[1])*(T-a[0])/(b[0]-a[0]);}return V[V.length-1][1];};

/* Tipos de accesorio de los nodos (lista de la hoja) */
DP_IHSR.T.TIPOS=["TRAMPA DE GRASAS","SIFÓN 2\"","SIFÓN 3\"","SIFÓN 4\"","YE 2\"","YE 3\"","YE 4\"","YE 6\"","YE DOBLE 2\"","YE DOBLE 3\"","YE DOBLE 4\"","YE DOBLE 6\"",
  "YEES REDUCIDAS 3x2","YEES REDUCIDAS 4x2","YEES REDUCIDAS 4x3","YEES REDUCIDAS 6x4","YEES REDUCIDAS 8x4","YEES REDUCIDAS 8x6","CODO 45° 2\"","CODO 45° 3\"","CODO 45° 4\"","CODO 45° 6\"",
  "TUB. 2\"","MANHOLE","CÁMARA DE INSPECCIÓN","ENTREGA FINAL"];

/* Bloques para Datos preliminares */
function bloqueResidual_IHS(){
  return tablaHTML("Agua residual — unidades de descarga por aparato",["Aparato sanitario","Unidades de descarga (UD)"],DP_IHSR.T.APARATOS.map(function(a){return [a[0],a[1]];}),
      nota("Caudal máximo probable: Q (L/s) = 0,1163 · UD<sup>0,6875</sup>. Una unidad de descarga equivale a 1 pie³/min ≈ 0,47 L/s."))+
    tablaHTML("Agua residual — lista de tuberías (PAVCO)",["Diámetro nominal (pulg)","Fraccionario","Diámetro interior (m)"],DP_IHSR.T.TUBOS.map(function(t){return [nf(t[0],2),t[1]+"\"",nf(t[2],5)];}),
      nota("Diámetro mínimo: D = √(4Q / (π·V)) con la velocidad de diseño (2 m/s en la hoja de referencia). Se adopta el nominal de 2\", 3\", 4\", 6\" u 8\" y nunca menor que el de los tramos que llegan."))+
    tablaHTML("Agua residual — coeficiente de rugosidad de Manning",["Material o superficie","n"],Object.keys(DP_IHSR.T.MANNING).map(function(k){return [k,nf(DP_IHSR.T.MANNING[k],4)];}),
      nota("Tubería parcialmente llena: A = (D²/8)(θ − sen θ) · P = D·θ/2 · T = D·sen(θ/2) · y = (D/2)(1 − cos(θ/2)). Flujo uniforme: Q = (1/n)·A·R<sup>2/3</sup>·S<sup>1/2</sup>. Flujo crítico: Q = √(g·A³/T). Se verifica Yn ≤ 0,75·D."));}
