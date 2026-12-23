/* ==========================================================
   STAP · FLOCULADOR — planos PDF/DWG  (floculador_plano.js)
   Láminas: FLO-01 planta · FLO-02 corte longitudinal A-A · FLO-03 corte transversal B-B · FLO-04 3D
   Coordenadas: x = sentido general del flujo, y = transversal (0 a B), z = cota (N.A. de entrada = 0).
   El fondo baja con la pérdida de carga de cada sección (pendiente = pérdida), con profundidad útil J constante.
   Requiere: calcularFloculador_STAP(), núcleo de planos (plano_dxf.js, plano_comun.js)
   ========================================================== */

/* ==========================================================
   1. GEOMETRÍA
   ========================================================== */
function floGeom_STAP(R){
  var g={tm:Number(PRO.floTmuro)||0.20,ts:Number(PRO.floTlosa)||0.20,J:R.J,bl:R.bl,e:Math.max(R.e,0.005),ver:R.ver,zonas:[],tab:[]};
  g.B=R.ver?R.B:Math.max.apply(null,R.sec.map(function(c){return c.B;}));
  var x=0,dz=0;
  R.sec.forEach(function(c,i){
    var Lz=R.ver?c.L:c.P,z={i:i,x0:x,x1:x+Lz,dz0:dz,dz1:dz+c.H,c:c};
    var xi=x,paso=R.ver?c.E:c.b;
    for(var t=0;t<c.N;t++){xi+=paso;
      var dzt=dz+c.H*(xi-x)/Lz;
      if(R.ver){var colgado=t%2===0;g.tab.push({x0:xi,x1:xi+g.e,y0:0,y1:g.B,z0:colgado?-dzt-g.J+c.a:-dzt-g.J,z1:colgado?g.bl:-dzt-R.h1,zona:i,colgado:colgado});}
      else{var arriba=t%2===0,Lt=g.B-c.E;g.tab.push({x0:xi,x1:xi+g.e,y0:arriba?g.B-Lt:0,y1:arriba?g.B:Lt,z0:-dzt-g.J,z1:g.bl,zona:i});}
      xi+=g.e;}
    g.zonas.push(z);x+=Lz;dz+=c.H;});
  g.L=x;g.Htot=dz;
  g.fondo=function(xx){for(var k=0;k<g.zonas.length;k++){var z=g.zonas[k];if(xx<=z.x1+1e-9)return -g.J-(z.dz0+(z.dz1-z.dz0)*(xx-z.x0)/((z.x1-z.x0)||1));}return -g.J-g.Htot;};
  g.lamina=function(xx){return g.fondo(xx)+g.J;};
  return g;}

/* ==========================================================
   2. PLANOS DE CONSTRUCCIÓN
   ========================================================== */
function planoFloculador_STAP(R,meta){
  meta.totalHojas=3;meta.unidad=meta.unidad||"FLOCULADOR";
  var P=nuevoPlano(meta),f2=fmt2_STAR,f3=fmt3_STAR,niv=nivTxt_STAR,g=floGeom_STAP(R),tm=g.tm,ts=g.ts,B=g.B,L=g.L,J=g.J,bl=g.bl;
  var esc=50,mm=function(v){return v*esc/1000;},h,hT,hd,est,fijar=function(x){esc=x;h=mm(2.2);hT=mm(4.2);hd=mm(2.0);est=esc/25;};fijar(50);
  var conv=function(x){desConvenciones_STAR(P,0,0,x*0.116,x*0.002,x/25*0.8,2,[[function(a,b,w,hh){P.rellenar([[a,b],[a+w,b],[a+w,b+hh],[a,b+hh]],"TRP-BARROTES");},"Tabique"]]);};
  var zTop=bl,zBot=-J-g.Htot;

  /* ===================== FLO-01 · PLANTA ===================== */
  P.hojaAjustada({titulo:"Planta",numero:"FLO-01",ancho:L+2*tm,alto:B+2*tm,conv:conv},function(x){fijar(x);
    P.agua([[0,0],[L,0],[L,B],[0,B]]);
    P.concreto([[-tm,-tm],[L+tm,-tm],[L+tm,0],[-tm,0]],est);P.concreto([[-tm,B],[L+tm,B],[L+tm,B+tm],[-tm,B+tm]],est);
    P.concreto([[-tm,0],[0,0],[0,B*0.38],[-tm,B*0.38]],est);P.concreto([[-tm,B*0.62],[0,B*0.62],[0,B],[-tm,B]],est);
    P.concreto([[L,0],[L+tm,0],[L+tm,B*0.38],[L,B*0.38]],est);P.concreto([[L,B*0.62],[L+tm,B*0.62],[L+tm,B],[L,B]],est);
    g.tab.forEach(function(t){P.rellenar([[t.x0,t.y0],[t.x1,t.y0],[t.x1,t.y1],[t.x0,t.y1]],"TRP-BARROTES");P.rect(t.x0,t.y0,t.x1,t.y1,"TRP-BARROTES");});
    g.zonas.forEach(function(z,i){
      if(i>0)P.linea(z.x0,-tm,z.x0,B+tm,"TRP-EJES");
      P.texto((z.x0+z.x1)/2,B+tm+mm(3),"SECCIÓN "+(i+1)+" · "+z.c.N+" TABIQUES",h*0.9,{al:"c"});
      P.cotaH(z.x0,-tm,z.x1,-tm,-tm-mm(9),f2(z.x1-z.x0),hd);});
    P.cotaH(-tm,-tm,L+tm,-tm,-tm-mm(17),"LARGO TOTAL = "+f2(L+2*tm),hd);
    P.cotaV(L+tm,0,L+tm,B,L+tm+mm(9),"B = "+f2(B),hd);P.cotaV(L+tm,-tm,L+tm,B+tm,L+tm+mm(17),f2(B+2*tm),hd);
    P.texto(-tm-mm(3),B/2,"ENTRADA",h*0.9,{al:"d",va:"m"});P.texto(L+tm+mm(24),B/2,"SALIDA",h*0.9,{va:"m"});
    P.llamadaCorte(-tm-mm(6),B/2,L+tm+mm(6),B/2,"A",h*1.1,1);
    var xB=g.zonas[0].x0+(g.zonas[0].x1-g.zonas[0].x0)*0.5;P.llamadaCorte(xB,-tm-mm(5),xB,B+tm+mm(9),"B",h*1.1,-1);
    P.tituloVista(L/2,B+tm+mm(16),"PLANTA · FLOCULADOR DE "+(R.ver?"FLUJO VERTICAL":"FLUJO HORIZONTAL"),esc,hT);});

  /* ===================== FLO-02 · CORTE LONGITUDINAL A-A ===================== */
  P.hojaAjustada({titulo:"Corte longitudinal A-A",numero:"FLO-02",ancho:L+2*tm,alto:zTop-zBot+ts,conv:conv},function(x){fijar(x);
    var pts=[[0,0]];g.zonas.forEach(function(z){pts.push([z.x1,-z.dz1]);});
    var fondo=pts.map(function(p){return [p[0],p[1]-J];});
    P.agua(pts.concat(fondo.slice().reverse()));
    P.polilinea(pts,false,"TRP-AGUA");
    /* losa de fondo y muros extremos */
    var zf=fondo[fondo.length-1][1];
    P.concreto([[-tm,-J]].concat(fondo).concat([[L+tm,zf],[L+tm,zf-ts]]).concat(fondo.slice().reverse().map(function(p){return [p[0],p[1]-ts];})).concat([[-tm,-J-ts]]),est);
    P.concreto([[-tm,-J],[0,-J],[0,zTop],[-tm,zTop]],est);
    P.concreto([[L,fondo[fondo.length-1][1]],[L+tm,fondo[fondo.length-1][1]],[L+tm,zTop],[L,zTop]],est);
    g.tab.forEach(function(t){P.rellenar([[t.x0,t.z0],[t.x1,t.z0],[t.x1,t.z1],[t.x0,t.z1]],"TRP-BARROTES");P.rect(t.x0,t.z0,t.x1,t.z1,"TRP-BARROTES");});
    g.zonas.forEach(function(z,i){if(i>0)P.linea(z.x0,zTop,z.x0,-J-z.dz0-ts,"TRP-EJES");
      P.texto((z.x0+z.x1)/2,zTop+mm(4),"SECCIÓN "+(i+1)+" · S = "+f2(R.ver?z.c.S:z.c.S)+" %",h*0.9,{al:"c"});});
    P.nivel(mm(6),0,niv(0)+" N.A. ENTRADA",h);P.nivel(L-mm(30),-g.Htot,niv(-g.Htot)+" N.A. SALIDA",h);
    P.nivel(mm(6),zTop,niv(zTop)+" CORONA",h);P.nivel(L-mm(30),zBot,niv(zBot)+" FONDO",h);
    P.cotaV(-tm,zTop,-tm,0,-tm-mm(8),"bl = "+f2(bl),hd);P.cotaV(-tm,0,-tm,-J,-tm-mm(8),"J = "+f2(J),hd);
    P.cotaV(L+tm,0,L+tm,-g.Htot,L+tm+mm(9),"H = "+f3(g.Htot),hd);
    if(R.ver){var t0=g.tab[0],t1=g.tab[1];if(t0)P.cotaV(t0.x1,t0.z0,t0.x1,g.fondo(t0.x1),t0.x1+mm(4),"a = "+f3(R.sec[0].a),hd);
      if(t1)P.cotaV(t1.x1,t1.z1,t1.x1,g.lamina(t1.x1),t1.x1+mm(4),"h1 = "+f2(R.h1),hd);}
    P.cotaH(0,zBot-ts,L,zBot-ts,zBot-ts-mm(9),"L = "+f2(L),hd);
    P.tituloVista(L/2,zTop+mm(16),"CORTE LONGITUDINAL A-A",esc,hT);});

  /* ===================== FLO-03 · CORTE TRANSVERSAL B-B ===================== */
  var z1=g.zonas[0],c1=z1.c;
  P.hojaAjustada({titulo:"Corte transversal B-B",numero:"FLO-03",ancho:B+2*tm,alto:J+bl+ts,conv:conv},function(x){fijar(x);
    P.agua([[0,0],[B,0],[B,-J],[0,-J]]);P.linea(0,0,B,0,"TRP-AGUA");
    P.concreto([[0,bl],[0,-J],[B,-J],[B,bl],[B+tm,bl],[B+tm,-J-ts],[-tm,-J-ts],[-tm,bl]],est);
    if(R.ver){var t=g.tab[0];P.rect(0,t?t.z0:-J+c1.a,B,bl,"TRP-OCULTAS");P.texto(B/2,-J+c1.a+mm(3),"PASO INFERIOR a = "+f3(c1.a),h*0.9,{al:"c"});}
    else{P.rect(c1.E,-J,B,bl,"TRP-OCULTAS");P.cotaH(0,bl,c1.E,bl,bl+mm(6),"E = "+f3(c1.E),hd);P.texto((c1.E+B)/2,-J/2,"TABIQUE",h*0.9,{al:"c"});}
    P.nivel(-tm-mm(2),0,niv(0)+" N.A.",h,{izq:true});P.nivel(-tm-mm(2),-J,niv(-J)+" FONDO",h,{izq:true});
    P.cotaH(0,-J-ts,B,-J-ts,-J-ts-mm(8),"B = "+f2(B),hd);P.cotaH(-tm,-J-ts,B+tm,-J-ts,-J-ts-mm(15),f2(B+2*tm),hd);
    P.cotaV(B+tm,bl,B+tm,0,B+tm+mm(8),"bl = "+f2(bl),hd);P.cotaV(B+tm,0,B+tm,-J,B+tm+mm(8),"J = "+f2(J),hd);P.cotaV(B+tm,-J,B+tm,-J-ts,B+tm+mm(8),f2(ts),hd);
    P.tituloVista(B/2,bl+mm(18),"CORTE TRANSVERSAL B-B (SECCIÓN 1)",esc,hT);});
  return P;}

/* ==========================================================
   3. MODELO 3D
   ========================================================== */
function floCuerpos3D_STAP(R){
  var g=floGeom_STAP(R),tm=g.tm,ts=g.ts,B=g.B,L=g.L,J=g.J,bl=g.bl,zb=-J-g.Htot,C=[],K="TRP-3D-CONCRETO";
  C.push(M3D.caja(-tm,L+tm,-tm,B+tm,zb-ts,-J,K));
  C.push(M3D.caja(-tm,L+tm,-tm,0,-J,bl,K,{muro:-1}));
  C.push(M3D.caja(-tm,L+tm,B,B+tm,zb,bl,K));
  C.push(M3D.caja(-tm,0,0,B,-J,bl,K));C.push(M3D.caja(L,L+tm,0,B,zb,bl,K));
  g.tab.forEach(function(t){C.push(M3D.caja(t.x0,t.x1,t.y0,t.y1,t.z0,t.z1,"TRP-3D-METAL",{color:250}));});
  C.push(M3D.caja(0,L,0,B,-J-g.Htot*0.5,-g.Htot*0.5,"TRP-3D-AGUA",{agua:true}));
  return C;}

/* ==========================================================
   4. EXPORTAR (lo llama exportar.js)
   ========================================================== */
function exportarFloculador_STAP(modo){
  var R=null;try{if(PRO.Q&&!faltaFloculador_STAP().length&&!erroresFloculador_STAP().length)R=calcularFloculador_STAP();}catch(_){R=null;}
  if(!R||!R.sec.length||!(R.B>0)||!(R.Ltot>0))return {error:"Primero completa el cálculo del floculador: el módulo debe mostrar sus esquemas sin errores."};
  var meta=metaPlano_STAR("FLOCULADOR"),nombre=nombreArchivo_STAR("Floculador"),
      res=PRO.floTipo+" · "+R.sec.length+" secciones · "+R.Ntab+" tabiques · B = "+fmt2_STAR(R.B)+" m";
  if(modo==="3d"){
    var cu=floCuerpos3D_STAP(R),g=floGeom_STAP(R);
    var datos=[["Tipo","Floculador",PRO.floTipo],["Q","Caudal por unidad",fmt2_STAR(R.QLs)+" L/s"],["B","Ancho de la unidad",fmt2_STAR(g.B)+" m"],["L","Largo",fmt2_STAR(g.L)+" m"],
      ["J","Profundidad útil",fmt2_STAR(R.J)+" m"],["N","Tabiques",String(R.Ntab)],["T","Tiempo de retención",fmt2_STAR(R.Ttot)+" min"],["H","Pérdida total",fmt3_STAR(R.Htot)+" m"],["GT","Número de Camp",String(Math.round(R.Ncamp))]];
    return {nombre:nombre,resumen:res,lamina3D:lamina3D_STAR(meta,cu,{numero:"FLO-04",titulo:"Vistas isométricas",datos:datos,colores:[["#7C8791","Tabiques"]],
      etiquetas:[{p:[0,g.B/2,g.bl],t:"ENTRADA"},{p:[g.L,g.B/2,g.bl],t:"SALIDA"},{p:[g.L/2,g.B+g.tm,g.bl],t:R.Ntab+" TABIQUES · "+R.sec.length+" SECCIONES"}],
      etiquetas2:[{p:[g.L*0.3,g.B/2,0],t:"LÁMINA DE AGUA J = "+fmt2_STAR(R.J)}]}),modelo3D:modelo3DAuto_STAR(cu,meta)};}
  return {nombre:nombre,resumen:res,planos:planoFloculador_STAP(R,meta)};}
