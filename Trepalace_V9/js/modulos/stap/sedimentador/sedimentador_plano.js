/* ==========================================================
   STAP · SEDIMENTADOR DE ALTA TASA — planos PDF/DWG  (sedimentador_plano.js)
   Láminas: SED-01 planta · SED-02 corte longitudinal A-A · SED-03 corte transversal B-B · SED-04 3D
   Coordenadas: x = sentido del flujo (zona de entrada, zona de placas, canal de salida), y = transversal (0 a B),
   z = cota (N.A. = 0). La tolva de lodos es un canal en "V" bajo la zona de placas con la inclinación adoptada.
   Requiere: calcularSedimentador_STAP(), núcleo de planos (plano_dxf.js, plano_comun.js)
   ========================================================== */

function sedGeom_STAP(R){
  var g={tm:Number(PRO.sedTmuro)||0.25,ts:Number(PRO.sedTlosa)||0.25,Le:Number(PRO.sedLent)||0.80,Ls:Number(PRO.sedLsal)||0.60,bl:0.30,B:R.B,L:R.L,H:R.H};
  g.x1=g.Le;g.x2=g.Le+R.L;g.Lt=g.x2+g.Ls;
  g.ht=Math.min((R.B/2)*Math.tan(R.tolva*Math.PI/180),Math.max(0.5,R.H*0.6));   // altura de la tolva (en el sentido transversal)
  g.zPs=-R.Hs;g.zPi=-R.Hs-R.Hp;
  g.placas=[];var n=R.Np;for(var i=0;i<n;i++){var x=g.x1+i*R.paso;g.placas.push([x,g.zPi,x+R.Lx,g.zPs]);}
  return g;}

function planoSedimentador_STAP(R,meta){
  meta.totalHojas=3;meta.unidad=meta.unidad||"SEDIMENTADOR";
  var P=nuevoPlano(meta),f2=fmt2_STAR,f3=fmt3_STAR,niv=nivTxt_STAR,g=sedGeom_STAP(R),tm=g.tm,ts=g.ts,B=g.B,H=g.H,bl=g.bl,Lt=g.Lt,ht=g.ht;
  var esc=50,mm=function(v){return v*esc/1000;},h,hT,hd,est,fijar=function(x){esc=x;h=mm(2.2);hT=mm(4.2);hd=mm(2.0);est=esc/25;};fijar(50);
  var conv=function(x){desConvenciones_STAR(P,0,0,x*0.116,x*0.002,x/25*0.8,2,[[function(a,b,w,hh){P.linea(a,b,a+w,b+hh,"TRP-BARROTES");},"Placa inclinada"]]);};

  /* ===================== SED-01 · PLANTA ===================== */
  P.hojaAjustada({titulo:"Planta",numero:"SED-01",ancho:Lt+2*tm,alto:B+2*tm,conv:conv},function(x){fijar(x);
    P.agua([[0,0],[Lt,0],[Lt,B],[0,B]]);
    P.concreto([[-tm,-tm],[Lt+tm,-tm],[Lt+tm,0],[-tm,0]],est);P.concreto([[-tm,B],[Lt+tm,B],[Lt+tm,B+tm],[-tm,B+tm]],est);
    P.concreto([[-tm,0],[0,0],[0,B],[-tm,B]],est);P.concreto([[Lt,0],[Lt+tm,0],[Lt+tm,B],[Lt,B]],est);
    P.rect(g.x1-0.05,0,g.x1+0.05,B,"TRP-BARROTES");P.rect(g.x2,0,g.x2+0.10,B,"TRP-BARROTES");
    var sal=Math.max(2,Math.min(10,Math.round(R.L/1.5)));
    for(var i=0;i<sal;i++){var xc=g.x1+(i+0.5)*R.L/sal;P.rect(xc-0.10,0.10,xc+0.10,B-0.10,"TRP-OCULTAS");}
    var paso=Math.max(R.paso,(R.L)/60);for(var xp=g.x1+R.Lx/2;xp<g.x2;xp+=paso)P.linea(xp,0,xp,B,"TRP-ELEVACION");
    P.texto(g.x1/2,B/2,"ENTRADA",h*0.9,{al:"c",va:"m",rot:90});P.texto((g.x1+g.x2)/2,B+tm+mm(3),R.Np+" PLACAS · CANALETAS DE SALIDA",h*0.9,{al:"c"});
    P.texto((g.x2+Lt)/2,B/2,"CANAL DE SALIDA",h*0.8,{al:"c",va:"m",rot:90});
    P.cotaH(0,-tm,g.x1,-tm,-tm-mm(9),f2(g.Le),hd);P.cotaH(g.x1,-tm,g.x2,-tm,-tm-mm(9),"L = "+f2(R.L),hd);P.cotaH(g.x2,-tm,Lt,-tm,-tm-mm(9),f2(g.Ls),hd);
    P.cotaH(-tm,-tm,Lt+tm,-tm,-tm-mm(17),"LARGO TOTAL = "+f2(Lt+2*tm),hd);
    P.cotaV(Lt+tm,0,Lt+tm,B,Lt+tm+mm(9),"B = "+f2(B),hd);P.cotaV(Lt+tm,-tm,Lt+tm,B+tm,Lt+tm+mm(17),f2(B+2*tm),hd);
    P.llamadaCorte(-tm-mm(6),B/2,Lt+tm+mm(6),B/2,"A",h*1.1,1);
    var xB=(g.x1+g.x2)/2;P.llamadaCorte(xB,-tm-mm(5),xB,B+tm+mm(9),"B",h*1.1,-1);
    P.tituloVista(Lt/2,B+tm+mm(16),"PLANTA · SEDIMENTADOR DE ALTA TASA",esc,hT);});

  /* ===================== SED-02 · CORTE LONGITUDINAL A-A ===================== */
  P.hojaAjustada({titulo:"Corte longitudinal A-A",numero:"SED-02",ancho:Lt+2*tm,alto:H+bl+ts+ht,conv:conv},function(x){fijar(x);
    P.agua([[0,0],[Lt,0],[Lt,-H],[0,-H]]);P.linea(0,0,Lt,0,"TRP-AGUA");
    P.concreto([[-tm,bl],[0,bl],[0,-H],[Lt,-H],[Lt,bl],[Lt+tm,bl],[Lt+tm,-H-ts],[-tm,-H-ts]],est);
    P.polilinea([[g.x1,-H],[g.x1,-H-ht],[g.x2,-H-ht],[g.x2,-H]],false,"TRP-OCULTAS");
    P.rellenar([[g.x1-0.05,bl],[g.x1+0.05,bl],[g.x1+0.05,-H*0.6],[g.x1-0.05,-H*0.6]],"TRP-BARROTES");
    P.rellenar([[g.x2,bl],[g.x2+0.10,bl],[g.x2+0.10,-H*0.35],[g.x2,-H*0.35]],"TRP-BARROTES");
    g.placas.forEach(function(p){P.linea(p[0],p[1],p[2],p[3],"TRP-BARROTES");});
    P.nivel(mm(6),0,niv(0)+" N.A.",h);P.nivel(mm(6),bl,niv(bl)+" CORONA",h);P.nivel(Lt-mm(28),-H,niv(-H)+" FONDO",h);
    P.cotaV(Lt+tm,0,Lt+tm,g.zPs,Lt+tm+mm(9),"AGUA SOBRE PLACAS = "+f2(R.Hs),hd);
    P.cotaV(Lt+tm,g.zPs,Lt+tm,g.zPi,Lt+tm+mm(9),"hp = "+f2(R.Hp),hd);
    P.cotaV(Lt+tm,g.zPi,Lt+tm,-H,Lt+tm+mm(9),"h = "+f2(R.Hb),hd);
    P.cotaV(-tm,0,-tm,-H,-tm-mm(8),"H = "+f2(H),hd);P.cotaV(-tm,bl,-tm,0,-tm-mm(8),f2(bl),hd);
    P.cotaH(g.x1,-H-ts,g.x2,-H-ts,-H-ts-mm(9),"L = "+f2(R.L),hd);
    var p0=g.placas[Math.floor(g.placas.length/2)];if(p0)P.texto(p0[2]+mm(2),p0[3]+mm(2),"ANG. = "+f2(R.th).replace(",00","")+"° · Lp = "+f2(R.Lp)+" · e = "+f3(R.e),hd,{capa:"TRP-COTAS"});
    P.tituloVista(Lt/2,bl+mm(18),"CORTE LONGITUDINAL A-A",esc,hT);});

  /* ===================== SED-03 · CORTE TRANSVERSAL B-B ===================== */
  P.hojaAjustada({titulo:"Corte transversal B-B",numero:"SED-03",ancho:B+2*tm,alto:H+bl+ts+ht,conv:conv},function(x){fijar(x);
    var zt=-H-ht;
    P.agua([[0,0],[B,0],[B,-H],[B/2,zt],[0,-H]]);P.linea(0,0,B,0,"TRP-AGUA");
    P.concreto([[-tm,bl],[0,bl],[0,-H],[B/2,zt],[B,-H],[B,bl],[B+tm,bl],[B+tm,zt-ts],[-tm,zt-ts]],est);
    P.rect(0,g.zPi,B,g.zPs,"TRP-BARROTES");P.texto(B/2,(g.zPi+g.zPs)/2,"BLOQUE DE PLACAS",h*0.9,{al:"c",va:"m"});
    P.rect(B*0.45,-0.10,B*0.55,0.10,"TRP-BARROTES");P.texto(B/2,0.10+mm(3),"CANALETA",h*0.8,{al:"c"});
    P.circulo(B/2,zt-ts/2,Math.min(0.08,ts*0.4),"TRP-TUBERIA");P.texto(B/2+mm(4),zt-ts/2,"PURGA DE LODOS",h*0.8,{va:"m"});
    P.nivel(-tm-mm(2),0,niv(0)+" N.A.",h,{izq:true});P.nivel(-tm-mm(2),zt,niv(zt)+" FONDO DE TOLVA",h,{izq:true});
    P.cotaH(0,zt-ts,B,zt-ts,zt-ts-mm(8),"B = "+f2(B),hd);P.cotaH(-tm,zt-ts,B+tm,zt-ts,zt-ts-mm(15),f2(B+2*tm),hd);
    P.cotaV(B+tm,0,B+tm,-H,B+tm+mm(8),"H = "+f2(H),hd);P.cotaV(B+tm,-H,B+tm,zt,B+tm+mm(8),"TOLVA "+f2(ht)+" · "+f2(R.tolva).replace(",00","")+"°",hd);
    P.tituloVista(B/2,bl+mm(18),"CORTE TRANSVERSAL B-B",esc,hT);});
  return P;}

function sedCuerpos3D_STAP(R){
  var g=sedGeom_STAP(R),tm=g.tm,ts=g.ts,B=g.B,H=g.H,bl=g.bl,Lt=g.Lt,C=[],K="TRP-3D-CONCRETO";
  var ht=g.ht;C.push(M3D.prismaYZ([[-tm,-H],[0,-H],[B/2,-H-ht],[B,-H],[B+tm,-H],[B+tm,-H-ht-ts],[-tm,-H-ht-ts]],-tm,Lt+tm,K));
  C.push(M3D.caja(-tm,Lt+tm,-tm,0,-H,bl,K,{muro:-1}));C.push(M3D.caja(-tm,Lt+tm,B,B+tm,-H,bl,K));
  C.push(M3D.caja(-tm,0,0,B,-H,bl,K));C.push(M3D.caja(Lt,Lt+tm,0,B,-H,bl,K));
  var n=Math.min(g.placas.length,120),st=g.placas.length>n?g.placas.length/n:1;
  for(var i=0;i<n;i++){var p=g.placas[Math.floor(i*st)];
    C.push(M3D.extruir([[p[0],0.05,p[1]],[p[2],0.05,p[3]],[p[2]+0.012,0.05,p[3]],[p[0]+0.012,0.05,p[1]]],[0,B-0.10,0],"TRP-3D-METAL",{color:250}));}
  C.push(M3D.caja(0,Lt,0,B,-H,g.zPi,"TRP-3D-AGUA",{agua:true}));
  C.push(M3D.prismaYZ([[0,-H],[B,-H],[B/2,-H-ht]],0,Lt,"TRP-3D-AGUA",{agua:true}));
  return C;}

function exportarSedimentador_STAP(modo){
  var R=null;try{if(PRO.Q&&!faltaSedimentador_STAP().length&&!erroresSedimentador_STAP().length)R=calcularSedimentador_STAP();}catch(_){R=null;}
  if(!R||!(R.L>0)||!(R.B>0)||!(R.H>0))return {error:"Primero completa el cálculo del sedimentador: el módulo debe mostrar sus esquemas sin errores."};
  var meta=metaPlano_STAR("SEDIMENTADOR"),nombre=nombreArchivo_STAR("Sedimentador_alta_tasa"),
      res=fmt2_STAR(R.L)+" × "+fmt2_STAR(R.B)+" m · H = "+fmt2_STAR(R.H)+" m · "+R.Np+" placas";
  if(modo==="3d"){
    var cu=sedCuerpos3D_STAP(R),g=sedGeom_STAP(R);
    var datos=[["N","Unidades",String(R.Nu)],["L","Largo zona de placas",fmt2_STAR(R.L)+" m"],["B","Ancho",fmt2_STAR(R.B)+" m"],["H","Profundidad",fmt2_STAR(R.H)+" m"],
      ["A","Área superficial",fmt2_STAR(R.A)+" m²"],["t","Tiempo de detención",fmt2_STAR(R.t)+" min"],["Np","Placas",String(R.Np)],["ANG.","Inclinación",fmt2_STAR(R.th)+"°"],["Re","Reynolds",String(Math.round(R.Re))]];
    return {nombre:nombre,resumen:res,lamina3D:lamina3D_STAR(meta,cu,{numero:"SED-04",titulo:"Vistas isométricas",datos:datos,colores:[["#7C8791","Placas inclinadas"]],
      etiquetas:[{p:[0,g.B/2,g.bl],t:"ENTRADA"},{p:[(g.x1+g.x2)/2,g.B+g.tm,g.bl],t:R.Np+" PLACAS · INCLINACIÓN "+fmt2_STAR(R.th).replace(",00","")+"°"},{p:[g.Lt,g.B/2,g.bl],t:"SALIDA"}],
      etiquetas2:[{p:[g.Lt*0.3,g.B/2,0],t:"LÁMINA DE AGUA H = "+fmt2_STAR(R.H)}]}),modelo3D:modelo3DAuto_STAR(cu,meta)};}
  return {nombre:nombre,resumen:res,planos:planoSedimentador_STAP(R,meta)};}
