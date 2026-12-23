/* ==========================================================
   IHS · AGUA RESIDUAL — PLANTA, PERFIL, CANTIDADES Y PLANOS  (red_planos.js)
   - Planta de la red dibujada con las coordenadas: color por diámetro, acercar con la rueda del
     mouse y desplazar arrastrando; clic en un tramo abre su lápiz (ventana de edición).
   - Perfil longitudinal desde un nodo hasta la entrega final (terreno y batea).
   - Cantidades de tubería (tubos comerciales por diámetro) y accesorios por tipo de nodo.
   - EXPORTAR PDF / DWG: planta y perfil (2D) y modelo 3D de la tubería.
   ========================================================== */

/* ==========================================================
   1. PLANTA INTERACTIVA (SVG)
   ========================================================== */
var IHSR_VB=null;
function ihsRCaja(D){var b=[1e18,1e18,-1e18,-1e18];Object.keys(D.nodos).forEach(function(k){var n=D.nodos[k];if(isFinite(n.x)&&isFinite(n.y)){b[0]=Math.min(b[0],n.x);b[1]=Math.min(b[1],n.y);b[2]=Math.max(b[2],n.x);b[3]=Math.max(b[3],n.y);}});return b[0]<1e18?b:null;}
function svgRedPlanta_IHSR(D){
  var b=ihsRCaja(D);if(!b)return '<div class="aviso">Los nodos no tienen coordenadas: complételas para dibujar la planta.</div>';
  var W=1000,H=620,pad=30,sx=(W-2*pad)/Math.max(b[2]-b[0],1),sy=(H-2*pad)/Math.max(b[3]-b[1],1),k=Math.min(sx,sy);
  var ox=pad+((W-2*pad)-(b[2]-b[0])*k)/2,oy=pad+((H-2*pad)-(b[3]-b[1])*k)/2;
  var X=function(x){return (ox+(x-b[0])*k).toFixed(1);},Y=function(y){return (H-oy-(y-b[1])*k).toFixed(1);};
  var s='',sel=Number(PRO.ihsRTramoMemo)-1;
  D.tramos.forEach(function(c){var a=D.nodos[c.ini],f=D.nodos[c.fin];if(!a||!f||!isFinite(a.x)||!isFinite(f.x))return;
    var w=c.Dn>=6?4.2:c.Dn>=4?3.2:c.Dn>=3?2.5:1.7,ok=c.Yn<=c.Y75+1e-9;
    s+='<line class="tr" x1="'+X(a.x)+'" y1="'+Y(a.y)+'" x2="'+X(f.x)+'" y2="'+Y(f.y)+'" stroke="'+(ok?ihsRCol(c.Dn):'#DC2626')+'" stroke-width="'+(c.i===sel?w+3:w)+'" stroke-linecap="round" vector-effect="non-scaling-stroke" onclick="ihsRTramoEditar('+c.i+')"><title>Tramo '+(c.i+1)+': '+esc(c.ini)+' – '+esc(c.fin)+' · ramal '+esc(c.ramal)+' · ø '+esc(c.Dfr||"")+'" · Q = '+nf(c.Q||0,3)+' L/s · S = '+nf((c.S||0)*100,2)+' %'+(ok?'':' · NO CUMPLE Yn ≤ 0,75·D')+'</title></line>';});
  Object.keys(D.nodos).forEach(function(id){var n=D.nodos[id];if(!isFinite(n.x)||!isFinite(n.y))return;
    var mh=/MANHOLE|POZO|CÁMARA/i.test(n.tipo),ef=!n.sal.length&&n.ent.length,viv=ihsREsVivienda(n.tipo);
    if(mh||ef)s+='<rect x="'+(X(n.x)-5)+'" y="'+(Y(n.y)-5)+'" width="10" height="10" rx="2" fill="'+(ef?'#DC2626':'#1E293B')+'" stroke="#fff" stroke-width="1.5"><title>'+esc(id)+' · '+esc(n.tipo||"")+' · cota '+nf(n.z,2)+' m</title></rect>'+
      '<text x="'+(Number(X(n.x))+8)+'" y="'+(Number(Y(n.y))-7)+'" font-size="10.5" font-weight="700" fill="'+(ef?'#DC2626':'#1E293B')+'" stroke="#fff" stroke-width="3" paint-order="stroke">'+esc(id)+'</text>';
    else s+='<circle cx="'+X(n.x)+'" cy="'+Y(n.y)+'" r="'+(viv?2.6:1.8)+'" fill="'+(viv?'#15803D':'#64748B')+'"><title>'+esc(id)+' · '+esc(n.tipo||"")+' · cota '+nf(n.z,2)+' m</title></circle>';});
  var vb=IHSR_VB||[0,0,W,H];
  return '<svg id="ihsr-planta" class="ihsr-svg" viewBox="'+vb.join(" ")+'" width="100%" style="display:block;max-height:640px;cursor:grab" data-w="'+W+'" data-h="'+H+'" font-family="system-ui,Segoe UI,Arial,sans-serif">'+s+'</svg>';}
/* Acercar con la rueda y desplazar arrastrando (se activa cada vez que se dibuja la planta) */
function ihsRZoomInit(){
  var sv=gid("ihsr-planta");if(!sv)return;var W=Number(sv.getAttribute("data-w")),H=Number(sv.getAttribute("data-h"));
  var vb=function(){return sv.getAttribute("viewBox").split(" ").map(Number);},put=function(v){IHSR_VB=v;sv.setAttribute("viewBox",v.join(" "));};
  sv.addEventListener("wheel",function(e){e.preventDefault();var v=vb(),r=sv.getBoundingClientRect(),px=v[0]+(e.clientX-r.left)/r.width*v[2],py=v[1]+(e.clientY-r.top)/r.height*v[3],f=e.deltaY<0?0.8:1.25;
    var w=Math.min(W*1.2,Math.max(W/60,v[2]*f)),h=w*H/W;put([px-(px-v[0])*w/v[2],py-(py-v[1])*h/v[3],w,h]);},{passive:false});
  var arr=null;sv.addEventListener("pointerdown",function(e){if(e.target.classList&&e.target.classList.contains("tr"))return;arr={x:e.clientX,y:e.clientY,v:vb()};sv.style.cursor="grabbing";});
  window.addEventListener("pointermove",function(e){if(!arr)return;var r=sv.getBoundingClientRect(),v=arr.v;put([v[0]-(e.clientX-arr.x)/r.width*v[2],v[1]-(e.clientY-arr.y)/r.height*v[3],v[2],v[3]]);});
  window.addEventListener("pointerup",function(){if(arr){arr=null;sv.style.cursor="grab";}});}
function ihsRZoomReset(){IHSR_VB=null;pintarRed_IHSR();}

/* ==========================================================
   2. PERFIL LONGITUDINAL (desde un nodo hasta la entrega final)
   ========================================================== */
function ihsRRuta(D,ini){
  var r=[],n=D.nodos[ihsTxt(ini)],guard=0;
  while(n&&n.sal.length&&guard++<5000){var c=n.sal[0];r.push(c);n=D.nodos[c.fin];}
  return r;}
function svgRedPerfil_IHSR(D,ruta){
  if(!ruta.length)return '<div class="aviso">Elija un nodo de inicio con tramos aguas abajo.</div>';
  var pts=[],x=0;ruta.forEach(function(c,i){if(i===0)pts.push({x:0,id:c.ini,zt:c.zTi,zb:c.zi});x+=c.L;pts.push({x:x,id:c.fin,zt:c.zTf,zb:c.zf,c:c});});
  var zmin=Math.min.apply(null,pts.map(function(p){return p.zb;}))-0.5,zmax=Math.max.apply(null,pts.map(function(p){return p.zt;}))+0.5;
  var W=1000,H=360,l=70,r=30,t=40,bt=70,kx=(W-l-r)/Math.max(x,1),kz=(H-t-bt)/Math.max(zmax-zmin,0.5);
  var X=function(v){return (l+v*kx).toFixed(1);},Z=function(v){return (t+(zmax-v)*kz).toFixed(1);};
  var s='<rect x="'+l+'" y="'+t+'" width="'+(W-l-r)+'" height="'+(H-t-bt)+'" fill="#F8FAFC" stroke="#E2E8F0"/>';
  for(var g=Math.ceil(zmin);g<=zmax;g+=Math.max(1,Math.round((zmax-zmin)/6)))s+='<line x1="'+l+'" x2="'+(W-r)+'" y1="'+Z(g)+'" y2="'+Z(g)+'" stroke="#E2E8F0"/><text x="'+(l-6)+'" y="'+(Number(Z(g))+4)+'" font-size="10" text-anchor="end" fill="#64748B">'+g+'</text>';
  s+='<polygon points="'+pts.map(function(p){return X(p.x)+','+Z(p.zt);}).join(' ')+' '+X(x)+','+(H-bt)+' '+X(0)+','+(H-bt)+'" fill="#E9D8B4" fill-opacity="0.55"/>';
  s+='<polyline points="'+pts.map(function(p){return X(p.x)+','+Z(p.zt);}).join(' ')+'" fill="none" stroke="#92400E" stroke-width="2"/>';
  ruta.forEach(function(c,i){var a=pts[i],b=pts[i+1];s+='<line x1="'+X(a.x)+'" y1="'+Z(a.zb)+'" x2="'+X(b.x)+'" y2="'+Z(b.zb)+'" stroke="'+ihsRCol(c.Dn)+'" stroke-width="4" stroke-linecap="round"><title>Tramo '+(c.i+1)+' · ø '+c.Dfr+'" · S = '+nf(c.S*100,2)+' %</title></line>';
    if(ruta.length<=40)s+='<text x="'+((Number(X(a.x))+Number(X(b.x)))/2)+'" y="'+(Number(Z((a.zb+b.zb)/2))+16)+'" font-size="9.5" text-anchor="middle" fill="'+ihsRCol(c.Dn)+'" font-weight="700">'+c.Dfr+'" · '+nf(c.S*100,2)+'%</text>';});
  var paso=Math.max(1,Math.ceil(pts.length/28));
  pts.forEach(function(p,i){s+='<line x1="'+X(p.x)+'" x2="'+X(p.x)+'" y1="'+Z(p.zt)+'" y2="'+Z(p.zb)+'" stroke="#334155" stroke-dasharray="3 3"/>';
    if(i%paso===0||i===pts.length-1)s+='<text x="'+X(p.x)+'" y="'+(H-bt+14)+'" font-size="9.5" text-anchor="middle" fill="#0F172A" font-weight="700">'+esc(p.id)+'</text><text x="'+X(p.x)+'" y="'+(H-bt+27)+'" font-size="9" text-anchor="middle" fill="#92400E">'+nf(p.zt,2)+'</text><text x="'+X(p.x)+'" y="'+(H-bt+39)+'" font-size="9" text-anchor="middle" fill="#1D4ED8">'+nf(p.zb,2)+'</text>';});
  s+='<text x="8" y="'+(H-bt+27)+'" font-size="9.5" fill="#92400E" font-weight="700">Terreno</text><text x="8" y="'+(H-bt+39)+'" font-size="9.5" fill="#1D4ED8" font-weight="700">Batea</text>';
  s+='<text x="'+(W/2)+'" y="22" font-size="13" font-weight="800" text-anchor="middle" fill="#0F172A">PERFIL LONGITUDINAL '+esc(ruta[0].ini)+' → '+esc(ruta[ruta.length-1].fin)+' · '+nf(x,2)+' m</text>';
  return '<svg viewBox="0 0 '+W+' '+H+'" width="100%" style="display:block" font-family="system-ui,Segoe UI,Arial,sans-serif">'+s+'</svg>';}

/* ==========================================================
   3. VENTANA
   ========================================================== */
function ihsRCantCSV(){var D=ihsRTodo();
  ihsRCSVTabla("Cantidades_red_desagues",[["Concepto",function(r){return r[0];}],["Diámetro / tipo",function(r){return r[1];}],["Longitud (m)",function(r){return r[2];},2],["Cantidad (und)",function(r){return r[3];},0]],
    D.tuberia.map(function(d){return ["Tubería PVC sanitaria",d.fr+'"',d.L,d.tubos];}).concat(D.accesorios.map(function(a){return ["Accesorio / estructura",a[0],NaN,a[1]];})));}
function pintarRed_IHSR(){
  var id="red_residual_IHS",D=ihsRTodo();
  var h='<div class="titulo"><h1>PLANTA, PERFIL Y CANTIDADES</h1><p>Planta de la red de desagües dibujada con las coordenadas (color por diámetro), perfil longitudinal hasta la entrega final y cantidades de tubería y accesorios. Exporta la planta, el perfil y el modelo 3D a PDF y AutoCAD.</p></div>'+ihsRPasos(id)+CONV;
  if(!D.ok||!D.tramos.length){h+=ihsRBloqueo(D);gid("pane-"+id).innerHTML=h;return;}
  var dns=D.tuberia.map(function(d){return d.Dn;});
  h+='<div class="card"><div class="card-title">Planta de la red</div><div class="card-sub">Rueda del mouse para acercar y arrastre para desplazarse. Haga clic en un tramo para editarlo con el lápiz. Los tramos en rojo no cumplen Yn ≤ 0,75·D. Cuadros negros: pozos de inspección · cuadro rojo: entrega final · puntos verdes: trampas de grasas.</div>'+
    '<div class="ihsr-ley">'+dns.map(function(d){return '<span><i style="background:'+ihsRCol(d)+'"></i>ø '+DP_IHSR.fracc(d)+'"</span>';}).join("")+'<span><i style="background:#DC2626"></i>No cumple</span><button type="button" class="btn-sec" style="height:30px;margin-left:auto" onclick="ihsRZoomReset()">Ver toda la red</button></div>'+
    '<div style="padding:0 20px 16px">'+svgRedPlanta_IHSR(D)+'</div>'+barraExportar_STAR('red_residual_IHS')+'</div>';
  var cab=D.tramos.filter(function(c){return c.cabecera;}).map(function(c){return c.ini;});
  var ini=ihsTxt(PRO.ihsRPerfilIni)||(cab[0]||"");if(!D.nodos[ini])ini=cab[0]||"";
  var ruta=ihsRRuta(D,ini);
  h+='<div class="card"><div class="card-title">Perfil longitudinal</div><div class="card-sub">Recorrido desde el nodo elegido hasta la entrega final siguiendo la red. Se usa también en el plano de perfil.</div>'+
    '<div class="ihsr-filtros"><div class="campo"><label>Nodo de inicio del perfil</label><input list="ihsr-cab" type="text" style="text-transform:uppercase" value="'+esc(ini)+'" onchange="PRO.ihsRPerfilIni=this.value.toUpperCase();guardarPro();pintarRed_IHSR()"><datalist id="ihsr-cab">'+cab.map(function(x){return '<option value="'+esc(x)+'">';}).join("")+'</datalist></div>'+
    '<div class="campo"><label>Tramos del recorrido</label><input value="'+ruta.length+'" readonly></div></div><div style="padding:0 20px 16px">'+svgRedPerfil_IHSR(D,ruta)+'</div></div>';
  h+='<div class="card"><div class="card-title">Cantidades de tubería</div><div class="card-sub">Tubos comerciales de '+nf(D.Ltubo,2)+' m por diámetro (se redondea hacia arriba).</div><div class="ihsr-filtros"><span style="flex:1"></span>'+ihsRBotonCSV("ihsRCantCSV()")+'</div><div class="rs-tscroll libre"><table class="rs-table"><thead><tr><th>Diámetro nominal</th><th>Diámetro interior<small>(m)</small></th><th>Tramos</th><th>Longitud<small>(m)</small></th><th>Tubos de '+nf(D.Ltubo,0)+' m<small>(und)</small></th></tr></thead><tbody>'+
    D.tuberia.map(function(d){var tb=DP_IHSR.tubo(d.Dn);return '<tr><td><b style="color:'+ihsRCol(d.Dn)+'">'+d.fr+'"</b></td><td>'+rsF(tb?tb[2]:NaN,5)+'</td><td>'+d.n+'</td><td>'+rsF(d.L,2)+'</td><td><b>'+d.tubos+'</b></td></tr>';}).join("")+
    '<tr><td colspan="3" style="text-align:right"><b>Total</b></td><td><b>'+rsF(D.Ltot,2)+'</b></td><td><b>'+D.tuberia.reduce(function(s,d){return s+d.tubos;},0)+'</b></td></tr></tbody></table></div></div>';
  h+='<div class="card"><div class="card-title">Accesorios y estructuras</div><div class="card-sub">Conteo por tipo de nodo (un accesorio por nodo).</div><div class="rs-tscroll libre"><table class="rs-table"><thead><tr><th class="izq">Tipo</th><th>Cantidad<small>(und)</small></th></tr></thead><tbody>'+
    D.accesorios.map(function(a){return '<tr><td class="izq">'+esc(a[0])+'</td><td><b>'+a[1]+'</b></td></tr>';}).join("")+'</tbody></table></div></div>';
  gid("pane-"+id).innerHTML=h;ihsRZoomInit();}

/* ==========================================================
   4. PLANOS PDF / DWG
   ========================================================== */
function planoRed_IHSR(D,meta){
  meta.totalHojas=2;meta.unidad=meta.unidad||"RED DE DESAGÜES";
  var P=nuevoPlano(meta),b=ihsRCaja(D),f2=fmt2_STAR,esc0=500,mm=function(v){return v*esc0/1000;},h,hT;
  var fijar=function(x){esc0=x;h=mm(1.8);hT=mm(4.2);};fijar(500);
  var ESC=[50,75,100,125,150,200,250,300,400,500,750,1000,1250,1500,2000,2500,3000,4000,5000,7500,10000];
  var conv=function(x){desConvenciones_STAR(P,0,0,x*0.116,x*0.002,x/25*0.8,2,D.tuberia.map(function(d){return [function(a,bb,w,hh){P.linea(a,bb+hh/2,a+w,bb+hh/2,"TRP-TUBERIA",d.Dn>=6?6:d.Dn>=4?5:d.Dn>=3?4:3);},"Tubería ø "+d.fr+"\""];}));};
  /* RED-01 · planta */
  P.hojaAjustada({titulo:"Planta de la red",numero:"RED-01",ancho:b[2]-b[0],alto:b[3]-b[1],conv:conv,escalas:ESC},function(x){fijar(x);
    D.tramos.forEach(function(c){var a=D.nodos[c.ini],f=D.nodos[c.fin];if(!a||!f||!isFinite(a.x)||!isFinite(f.x))return;
      P.linea(a.x-b[0],a.y-b[1],f.x-b[0],f.y-b[1],"TRP-TUBERIA",c.Dn>=6?6:c.Dn>=4?5:c.Dn>=3?4:3);
      var L=Math.hypot(f.x-a.x,f.y-a.y);
      if(L>mm(14)){var ang=Math.atan2(f.y-a.y,f.x-a.x)*180/Math.PI;if(ang>90)ang-=180;if(ang<-90)ang+=180;
        P.texto((a.x+f.x)/2-b[0],(a.y+f.y)/2-b[1]+mm(0.6),c.Dfr+"\" S="+f2(c.S*100)+"%",h*0.75,{al:"c",rot:ang,capa:"TRP-COTAS"});}});
    Object.keys(D.nodos).forEach(function(id){var n=D.nodos[id];if(!isFinite(n.x)||!isFinite(n.y))return;
      var mh=/MANHOLE|POZO|CÁMARA/i.test(n.tipo),ef=!n.sal.length&&n.ent.length;
      if(mh||ef){P.circulo(n.x-b[0],n.y-b[1],mm(1.6),"TRP-CONCRETO");P.texto(n.x-b[0]+mm(2.2),n.y-b[1]+mm(1.2),id+(ef?" (ENTREGA)":""),h,{capa:"TRP-TEXTOS",negrita:true});}
      else P.circulo(n.x-b[0],n.y-b[1],mm(0.5),"TRP-TEXTOS");});
    P.tituloVista((b[2]-b[0])/2,(b[3]-b[1])+mm(10),"PLANTA DE LA RED DE DESAGÜES",x,hT);});
  /* RED-02 · perfil del recorrido elegido */
  var cab=D.tramos.filter(function(c){return c.cabecera;}).map(function(c){return c.ini;}),ini=ihsTxt(PRO.ihsRPerfilIni);if(!D.nodos[ini])ini=cab[0];
  var ruta=ihsRRuta(D,ini),pts=[],xx=0;ruta.forEach(function(c,i){if(!i)pts.push({x:0,id:c.ini,zt:c.zTi,zb:c.zi});xx+=c.L;pts.push({x:xx,id:c.fin,zt:c.zTf,zb:c.zf,c:c});});
  if(pts.length){var zmin=Math.min.apply(null,pts.map(function(p){return p.zb;})),zmax=Math.max.apply(null,pts.map(function(p){return p.zt;})),ex=10;  // exageración vertical 10:1
    P.hojaAjustada({titulo:"Perfil longitudinal",numero:"RED-02",ancho:xx,alto:(zmax-zmin)*ex+4,conv:conv,escalas:ESC},function(x){fijar(x);
      var Z=function(z){return (z-zmin)*ex;};
      P.polilinea(pts.map(function(p){return [p.x,Z(p.zt)];}),false,"TRP-ELEVACION",30);
      ruta.forEach(function(c,i){P.linea(pts[i].x,Z(pts[i].zb),pts[i+1].x,Z(pts[i+1].zb),"TRP-TUBERIA",c.Dn>=6?6:c.Dn>=4?5:c.Dn>=3?4:3);
        P.texto((pts[i].x+pts[i+1].x)/2,Z((pts[i].zb+pts[i+1].zb)/2)-mm(3),c.Dfr+"\" · S = "+f2(c.S*100)+" % · L = "+f2(c.L),h*0.8,{al:"c",capa:"TRP-COTAS"});});
      var paso=Math.max(1,Math.ceil(pts.length/30)),yb=-mm(6);
      pts.forEach(function(p,i){P.linea(p.x,Z(p.zt),p.x,Z(p.zb),"TRP-OCULTAS");
        if(i%paso===0||i===pts.length-1){P.texto(p.x,yb,p.id,h,{al:"c",negrita:true});P.texto(p.x,yb-mm(3.2),"T "+f2(p.zt),h*0.85,{al:"c"});P.texto(p.x,yb-mm(6.2),"B "+f2(p.zb),h*0.85,{al:"c",capa:"TRP-COTAS"});}});
      P.texto(-mm(3),yb-mm(3.2),"TERRENO",h*0.85,{al:"d"});P.texto(-mm(3),yb-mm(6.2),"BATEA",h*0.85,{al:"d",capa:"TRP-COTAS"});
      P.tituloVista(xx/2,Z(zmax)+mm(10),"PERFIL "+ruta[0].ini+" – "+ruta[ruta.length-1].fin+" (ESCALA VERTICAL EXAGERADA 10:1)",x,hT);});}
  return P;}
function redCuerpos3D_IHSR(D){
  var b=ihsRCaja(D),C=[];
  D.tramos.forEach(function(c){var a=D.nodos[c.ini],f=D.nodos[c.fin];if(!a||!f||!isFinite(a.x)||!isFinite(f.x)||!(c.D>0))return;
    var r=Math.max(c.D/2,0.03)*3;  // radio exagerado ×3 para que la red se vea a escala de conjunto
    C.push(M3D.cilindro([a.x-b[0],a.y-b[1],c.zi],[f.x-b[0],f.y-b[1],c.zf],r,10,"TRP-TUBERIA",{rgb:ihsRCol(c.Dn)}));});
  Object.keys(D.nodos).forEach(function(id){var n=D.nodos[id];if(!/MANHOLE|POZO|CÁMARA/i.test(n.tipo)||!isFinite(n.x))return;
    var zb=Math.min.apply(null,n.sal.map(function(c){return c.zi;}).concat(n.ent.map(function(c){return c.zf;})).concat([n.z-1]));
    C.push(M3D.caja(n.x-b[0]-0.6,n.x-b[0]+0.6,n.y-b[1]-0.6,n.y-b[1]+0.6,zb-0.2,n.z,"TRP-3D-CONCRETO"));});
  return C;}
function exportarRed_IHSR(modo){
  var D=ihsRTodo();if(!D.ok||!D.tramos.length)return {error:"Primero complete la red de desagües: el cálculo hidráulico debe estar sin errores."};
  if(!ihsRCaja(D))return {error:"Los nodos no tienen coordenadas: complételas para generar los planos."};
  var meta=metaPlano_STAR("RED DE DESAGÜES"),nombre=nombreArchivo_STAR("Red_desagues"),res=D.tramos.length+" tramos · "+fmt2_STAR(D.Ltot)+" m de tubería";
  if(modo==="3d"){var cu=redCuerpos3D_IHSR(D);
    var datos=[["N","Tramos",String(D.tramos.length)],["L","Longitud de tubería",fmt2_STAR(D.Ltot)+" m"],["V","Viviendas",String(D.viviendas)]].concat(D.tuberia.map(function(d){return ["ø "+d.fr+"\"","Tubería",fmt2_STAR(d.L)+" m"];}));
    return {nombre:nombre,resumen:res,lamina3D:lamina3D_STAR(meta,cu,{numero:"RED-03",titulo:"Modelo 3D de la red",datos:datos,colores:[["#1E293B","Pozos de inspección"]],etiquetas:[],etiquetas2:[]}),modelo3D:modelo3DAuto_STAR(cu,meta)};}
  return {nombre:nombre,resumen:res,planos:planoRed_IHSR(D,meta)};}
(function(){if(typeof EXPORTAR_STAR!=="undefined")EXPORTAR_STAR.red_residual_IHS={titulo:"Red de desagües",generar:function(m){return exportarRed_IHSR(m);},campos:[]};})();

MODULOS.push({
  id:"red_residual_IHS",
  titulo:"Planta, perfil y cantidades",
  tituloMenu:"Planta y cantidades",
  descripcion:"Planta de la red por diámetros, perfil longitudinal, tubos comerciales, accesorios y planos PDF/DWG.",
  grupo:"aguaresidual", orden:25, icono:"redr_IHS",
  iconoSvg:"<path d=\"M3 7h7l4 5h7\"/><path d=\"M10 7v10H4\"/><rect x=\"18\" y=\"9\" width=\"5\" height=\"6\" rx=\"1\"/>",
  valores:{ihsRPerfilIni:""},
  indicador:false, imprimible:true,
  normalizar:function(PRO){},
  completo:function(PRO){return false;},
  pintar:pintarRed_IHSR, recalcular:pintarRed_IHSR
});
