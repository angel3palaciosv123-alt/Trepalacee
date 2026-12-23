/* ==========================================================
   STAP · SEDIMENTADOR DE ALTA TASA  (sedimentador.js)
   Clase No. 8 — Paso a paso: caudal por unidad, carga superficial, área, dimensiones en
   planta, profundidad, volumen y tiempo de detención, placas, velocidad entre placas,
   número de Reynolds, salida y extracción de lodos.
   Requiere: PRO.Q (caudal_STAP), DP_STAP (tablas_ptap.js), tr_sedimentador.js, sedimentador_svg.js
   ========================================================== */

/* ==========================================================
   1. CÁLCULO
   ========================================================== */
function calcularSedimentador_STAP(){
  var S=DP_STAP.T.SED,QLs=Number(PRO.Q.QD),Nu=Math.max(1,Math.round(Number(PRO.sedNu)||1));
  var R={QLs:QLs,Nu:Nu,Cs:Number(PRO.sedCs),B:Number(PRO.sedB),H:Number(PRO.sedH),Hs:Number(PRO.sedHs),th:Number(PRO.sedTh),
         Lp:Number(PRO.sedLp),e:Number(PRO.sedE),ep:Number(PRO.sedEp),T:Number(PRO.sedT),tolva:Number(PRO.sedTolva),placa:PRO.sedPlaca};
  R.nu=DP_STAP.nu(R.T);
  R.Qd=QLs*86.4;                        // m³/día
  R.Qu=R.Qd/Nu;                         // m³/día por unidad
  R.A=R.Qu/R.Cs;                        // área superficial (m²)
  R.L=R.A/R.B;                          // largo (m)
  R.V=R.A*R.H;                          // volumen (m³)
  R.Qmin=R.Qu/1440;                     // m³/min
  R.t=R.V/R.Qmin;                       // tiempo de detención (min)
  var rad=R.th*Math.PI/180;R.sen=Math.sin(rad);R.cos=Math.cos(rad);
  R.Af=R.A*R.sen*R.e/(R.e+R.ep);        // área libre de flujo entre placas (m²)
  R.Qs=R.Qu/86400;                      // m³/s por unidad
  R.Vo=R.Qs/R.Af;                       // velocidad entre placas (m/s)
  R.Vmin=R.Vo*60;                       // m/min
  R.Dh=2*R.e;                           // diámetro hidráulico entre placas
  R.Re=R.Dh*R.Vo/R.nu;                  // número de Reynolds
  R.Lr=R.Lp/R.e;                        // longitud relativa
  R.Vsc=R.Vo/(R.sen+R.Lr*R.cos)*86400;  // velocidad crítica de sedimentación (m/día), Yao con S = 1
  R.Hp=R.Lp*R.sen;                      // altura del bloque de placas
  R.Lx=R.Lp*R.cos;                      // proyección horizontal de una placa
  R.paso=(R.e+R.ep)/R.sen;              // separación horizontal entre placas
  R.Np=R.L>R.Lx?Math.floor((R.L-R.Lx)/R.paso)+1:0;   // número de placas por unidad
  R.Hb=R.H-R.Hs-R.Hp;                   // agua debajo del bloque de placas (zona de lodos)
  R.Atot=R.A*Nu;
  return R;}

function faltaSedimentador_STAP(){
  var e=[];
  if(!PRO.Q)e.push("Falta el caudal de diseño (ventana Caudal de diseño).");
  if(!trSedCompleto_STAP(PRO))e.push("Complete los parámetros del sedimentador en Términos de referencia (unidades, tipo de placa, carga superficial, ancho, profundidad, placas y temperatura).");
  return e;}
function erroresSedimentador_STAP(){
  var e=[];
  if(PRO.sedNu!==""&&!(Number(PRO.sedNu)>=1&&Number(PRO.sedNu)%1===0))e.push("El número de unidades debe ser un entero mayor o igual que 1.");
  if(PRO.sedTh!==""&&!(Number(PRO.sedTh)>0&&Number(PRO.sedTh)<90))e.push("La inclinación de las placas debe estar entre 0° y 90°.");
  return e;}

function avisosResultadosSedimentador_STAP(R){
  var e=[],S=DP_STAP.T.SED;
  if(R.t<S.T[0]||R.t>S.T[1])e.push("Tiempo de detención = "+nf(R.t,1)+" min fuera del rango "+S.T[0]+" – "+S.T[1]+" min (10 – 15 min general; 15 – 25 min con placas). Ajuste el ancho, la profundidad o la carga superficial.");
  if(R.Vmin<S.V[0]||R.Vmin>S.V[1])e.push("Velocidad promedio entre placas = "+nf(R.Vmin,3)+" m/min fuera del rango 0,05 – 0,13 m/min. Aumente el área de paso o el número de placas.");
  if(R.Re>S.RE)e.push("Número de Reynolds = "+nf(R.Re,0)+" mayor que 500: el flujo entre placas debe ser laminar.");
  else if(R.Re>S.RE_REC)e.push("Número de Reynolds = "+nf(R.Re,0)+": se recomienda menor que 250.");
  if(R.Hb<S.BAJO)e.push("Agua debajo del bloque de placas = "+nf(R.Hb,2)+" m: debe ser mínimo 0,50 m. Aumente la profundidad H o reduzca la longitud de las placas.");
  if(!(R.Np>=1))e.push("El largo de la unidad ("+nf(R.L,2)+" m) es menor que la proyección horizontal de una placa ("+nf(R.Lx,2)+" m).");
  if(R.Nu<S.NMIN)e.push("El RAS exige mínimo 2 unidades.");
  return e;}

/* ==========================================================
   2. VENTANA
   ========================================================== */
function pintarSedimentador_STAP(){
  var id="pane-sedimentador_STAP";
  var h='<div class="titulo"><h1>SEDIMENTADOR DE ALTA TASA</h1><p>Sedimentación acelerada con placas inclinadas: área superficial por carga superficial, dimensiones, tiempo de detención, número de placas, velocidad entre placas, número de Reynolds y zona de lodos (RAS Título C).</p></div>'+CONV;
  if(!PRO.Q){h+='<div class="aviso"><b>Falta el caudal de diseño.</b> Calcule primero la ventana <i>Caudal de diseño</i>.<br><button onclick="irVista(\'caudal_STAP\')">Ir a caudal de diseño</button></div>';gid(id).innerHTML=h;return;}
  h+='<div class="card"><div class="card-title">Revisión</div><div class="acciones"><button class="btn-revision" onclick="revisionSedimentador_STAP()">REVISIÓN DE ERRORES</button>'+
     '<button class="btn-sec" onclick="abrirTodo(\''+id+'\',true)">VER TODA LA MEMORIA DE CÁLCULO</button><button class="btn-sec" onclick="abrirTodo(\''+id+'\',false)">CONTRAER TODO</button>'+
     '<button class="btn-sec" onclick="irVista(\'terminos_referencia_STAP\')">PARÁMETROS EN TÉRMINOS DE REFERENCIA</button></div></div>';
  var falta=faltaSedimentador_STAP(),err=erroresSedimentador_STAP();
  if(falta.length){h+=rsFalta(falta,"terminos_referencia_STAP","Ir a términos de referencia");gid(id).innerHTML=h;return;}
  if(err.length){h+=tarjetaErrores("Revise los datos:",err);gid(id).innerHTML=h;return;}
  var R=calcularSedimentador_STAP(),av=avisosResultadosSedimentador_STAP(R);
  PRO.SED={A:R.A,L:R.L,B:R.B,H:R.H,Np:R.Np,Nu:R.Nu};guardarPro();actualizarEstados();
  h+='<div class="link-ok">Caudal de diseño <b>'+nf(R.QLs,2)+' L/s</b> = '+nf(R.Qd,1)+' m³/día · '+R.Nu+' unidades de <b>'+nf(R.Qu,1)+' m³/día</b> · '+esc(R.placa||"")+' · Cs = '+nf(R.Cs,0)+' m³/m²·día</div>';
  h+=rsKpis([
    {t:"Dimensiones de cada unidad",v:nf(R.L,2)+" × "+nf(R.B,2),u:"m",s:"Área "+nf(R.A,2)+" m² · H = "+nf(R.H,2)+" m"},
    {t:"Tiempo de detención",v:nf(R.t,1),u:"min",s:"Volumen "+nf(R.V,1)+" m³"},
    {t:"Placas por unidad",v:nf(R.Np,0),u:"und",s:"θ = "+nf(R.th,0)+"° · Lp = "+nf(R.Lp,2)+" m · e = "+nf(R.e*100,1)+" cm"},
    {t:"Reynolds entre placas",v:nf(R.Re,0),u:"",s:"v = "+nf(R.Vmin,3)+" m/min"}]);
  if(av.length)h+='<div class="aviso"><b>Verificaciones fuera de rango.</b><ul style="margin:6px 0 0 18px">'+av.map(function(x){return '<li>'+esc(x)+'</li>';}).join("")+'</ul></div>';
  h+='<div class="card"><div class="card-title">Esquemas del sedimentador</div><div class="card-sub">Ilustraciones con las medidas calculadas de una unidad. El cuadro de cada esquema lista solo las medidas acotadas en el dibujo.</div>'+
     sedEsquemas_STAP(R)+barraExportar_STAR('sedimentador_STAP')+'</div>';
  h+=sedMemoria_STAP(R);
  gid(id).innerHTML=h;}

function sedMemoria_STAP(R){
  var t='<table class="res-table"><thead><tr><th></th><th>VARIABLE</th><th>VALOR</th><th>UNIDAD</th></tr></thead><tbody>';
  t+=seccion("DATOS INSERTADOS Y LEÍDOS");
  t+=filaDato("Tipo de placa",R.placa,"",0,"Insertado en Términos de referencia.");
  t+=filaDato("Carga superficial (Cs)",R.Cs,"m³/m²·día",0,"Insertado en Términos de referencia.");
  t+=filaDato("Ancho adoptado (B)",R.B,"m",2,"Insertado en Términos de referencia.");
  t+=filaDato("Profundidad de la unidad (H)",R.H,"m",2,"Insertado en Términos de referencia.");
  t+=seccion("1. CAUDAL DE DISEÑO");
  t+=fila("Caudal de diseño diario (Q día)",R.Qd,"m³/día",1,"Q<sub>día</sub> = Q<sub>L/s</sub> × 86,4",nf(R.QLs,3)+" × 86,4","QD de la ventana Caudal de diseño.");
  t+=seccion("2. NÚMERO DE UNIDADES");
  t+=fila("Caudal por unidad (Q unidad)",R.Qu,"m³/día",1,"Q<sub>unidad</sub> = Q<sub>total</sub> / N",nf(R.Qd,1)+" / "+R.Nu,"El RAS exige mínimo dos unidades.",R.Nu<2?"Menos de 2 unidades.":"");
  t+=seccion("3 Y 4. CARGA SUPERFICIAL Y ÁREA");
  t+=fila("Área superficial por unidad (A)",R.A,"m²",2,"A = Q / Cs",nf(R.Qu,1)+" / "+nf(R.Cs,0),"Área mínima según la carga superficial adoptada.");
  t+=seccion("5. DIMENSIONES EN PLANTA");
  t+=fila("Largo de la unidad (L)",R.L,"m",2,"L = A / B",nf(R.A,2)+" / "+nf(R.B,2),"Se ajusta según la entrada, la salida, la zona de lodos y los módulos de placas.");
  t+=seccion("6 Y 7. PROFUNDIDAD, VOLUMEN Y TIEMPO DE DETENCIÓN");
  t+=fila("Volumen de la unidad (V)",R.V,"m³",2,"V = A × H",nf(R.A,2)+" × "+nf(R.H,2),"");
  t+=fila("Caudal por unidad (Q min)",R.Qmin,"m³/min",4,"Q = Q<sub>unidad</sub> / 1 440",nf(R.Qu,1)+" / 1 440","1 440 minutos en un día.");
  t+=fila("Tiempo de detención (t)",R.t,"min",1,"t = V / Q",nf(R.V,2)+" / "+nf(R.Qmin,4),"El diseñador ajusta la geometría hasta cumplir los límites de tiempo de detención.",(R.t<10||R.t>25)?"Fuera del rango 10 – 25 min.":"");
  t+=seccion("8. PLACAS");
  t+=filaDato("Inclinación de las placas (θ)",R.th,"°",0,"45° – 60°.");
  t+=filaDato("Longitud inclinada (Lp)",R.Lp,"m",2,"1 – 2 m.");
  t+=filaDato("Separación entre placas (e)",R.e,"m",3,"5 cm.");
  t+=fila("Altura del bloque de placas (hp)",R.Hp,"m",3,"hp = Lp · sen θ",nf(R.Lp,2)+" × sen "+nf(R.th,0)+"°","");
  t+=fila("Separación horizontal entre placas",R.paso,"m",4,"x = (e + espesor) / sen θ","("+nf(R.e,3)+" + "+nf(R.ep,3)+") / sen "+nf(R.th,0)+"°","");
  t+=fila("Número de placas por unidad (Np)",R.Np,"und",0,"Np = (L − Lp · cos θ) / x + 1","("+nf(R.L,2)+" − "+nf(R.Lx,3)+") / "+nf(R.paso,4)+" + 1","Se toma la parte entera.");
  t+=fila("Agua debajo del bloque de placas",R.Hb,"m",2,"h = H − agua sobre placas − hp",nf(R.H,2)+" − "+nf(R.Hs,2)+" − "+nf(R.Hp,3),"Mínimo 0,50 m (zona de lodos).",R.Hb<0.5?"Menor que 0,50 m.":"");
  t+=seccion("9. VELOCIDAD ENTRE PLACAS");
  t+=fila("Área libre de flujo (A flujo)",R.Af,"m²",3,"A<sub>flujo</sub> = A · sen θ · e / (e + espesor)",nf(R.A,2)+" × sen "+nf(R.th,0)+"° × "+nf(R.e,3)+" / ("+nf(R.e,3)+" + "+nf(R.ep,3)+")","Área disponible entre placas, normal al flujo.");
  t+=fila("Velocidad entre placas (v)",R.Vmin,"m/min",3,"v = Q / A<sub>flujo</sub>",nf(R.Qs,5)+" m³/s / "+nf(R.Af,3)+" × 60","RAS: 0,05 – 0,13 m/min.",(R.Vmin<0.05||R.Vmin>0.13)?"Fuera del rango 0,05 – 0,13 m/min.":"");
  t+=seccion("10. NÚMERO DE REYNOLDS");
  t+=fila("Viscosidad cinemática (ν)",R.nu*1e6,"×10⁻⁶ m²/s",3,"Tabla de viscosidad del agua","T = "+nf(R.T,1)+" °C","Datos preliminares.");
  t+=fila("Diámetro hidráulico (Dh)",R.Dh,"m",3,"Dh ≈ 2e","2 × "+nf(R.e,3),"Placas paralelas.");
  t+=fila("Número de Reynolds (Re)",R.Re,"",0,"Re = 2e · Vo / ν",nf(R.Dh,3)+" × "+nf(R.Vo,5)+" / "+R.nu.toExponential(3).replace(".",","),"Entre 100 y 500; se recomienda menor que 250.",R.Re>500?"Mayor que 500.":R.Re>250?"Mayor que el recomendado (250).":"");
  t+=fila("Velocidad crítica de sedimentación (Vsc)",R.Vsc,"m/día",1,"Vsc = Vo / (sen θ + (Lp/e) · cos θ)","Lp/e = "+nf(R.Lr,1),"Verificación complementaria (placas paralelas, S = 1).");
  t+=seccion("11 Y 12. SALIDA Y EXTRACCIÓN DE LODOS");
  t+=filaDato("Tirante mínimo en canaletas o tuberías de salida",0.08,"m",2,"El sistema de salida cubre toda el área de sedimentación (RAS).");
  t+=filaDato("Inclinación de la tolva de lodos",R.tolva,"°",0,"Mínimo 45° (lodos pesados) y hasta 60° (lodos livianos); extracción continua.");
  t+=fila("ÁREA TOTAL DE SEDIMENTACIÓN",R.Atot,"m²",2,"A<sub>total</sub> = A × N",nf(R.A,2)+" × "+R.Nu,"","","final");
  t+='</tbody></table>';
  return '<div class="card"><div class="card-title">Memoria de cálculo</div><div class="card-sub">Haga clic en cualquier fila para ver la fórmula, el reemplazo numérico y el origen del dato.</div>'+t+'</div>';}

/* ==========================================================
   3. REVISIÓN Y RECALCULAR
   ========================================================== */
function revisionSedimentador_STAP(){
  var e=faltaSedimentador_STAP().concat(erroresSedimentador_STAP()).concat(avisosParametrosSedimentador_STAP());
  if(!faltaSedimentador_STAP().length&&!erroresSedimentador_STAP().length){try{e=e.concat(avisosResultadosSedimentador_STAP(calcularSedimentador_STAP()));}catch(_){}}
  abrirRevision("Sedimentador de alta tasa",e);}
function recalcularSedimentador_STAP(){pintarSedimentador_STAP();}

/* ==========================================================
   4. REGISTRO DEL MÓDULO
   ========================================================== */
MODULOS.push({
  id:"sedimentador_STAP",
  titulo:"Sedimentador de alta tasa",
  tituloMenu:"Sedimentador",
  descripcion:"Área por carga superficial, dimensiones, tiempo de detención, placas inclinadas, velocidad entre placas y Reynolds.",
  grupo:"tratamiento", orden:11, icono:"sed_STAP",
  iconoSvg:"<path d=\"M3 5h18v8l-4 6H7l-4-6z\"/><path d=\"M8 7l3 5M12 7l3 5M16 7l2 3\"/>",
  valores:{sedNu:"",sedPlaca:"",sedCs:"",sedT:"",sedB:"",sedH:"",sedHs:"",sedTolva:"",sedTh:"",sedLp:"",sedE:"",sedEp:"",SED:null},
  indicador:true, imprimible:true,
  normalizar:function(PRO){if(SED_PLACAS_STAP.indexOf(PRO.sedPlaca)<0)PRO.sedPlaca="";},
  completo:function(PRO){return !!PRO.Q&&!faltaSedimentador_STAP().length&&!erroresSedimentador_STAP().length;},
  pintar:pintarSedimentador_STAP,
  recalcular:recalcularSedimentador_STAP,
  errores:function(){return erroresSedimentador_STAP();}
});
