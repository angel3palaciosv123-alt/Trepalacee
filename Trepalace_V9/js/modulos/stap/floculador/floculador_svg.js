/* ==========================================================
   STAP · FLOCULADOR — esquemas SVG  (floculador_svg.js)
   Mismo estilo de ilustración de las unidades de STAR (desarenador y canaleta Parshall):
   concreto rayado con borde verde oscuro, agua en degradado con lámina ondulada, niveles,
   rótulos con línea guía, pastillas, cotas con su símbolo y, debajo, el cuadro "Medidas del
   dibujo" solo con las medidas acotadas. Usa los auxiliares dsd*_STAP de desarenador_svg.js.
   Horizontal: planta · detalle de un giro · corte longitudinal · corte transversal.
   Vertical:   corte longitudinal · detalle de los pasos · planta · corte transversal.
   ========================================================== */

var FLZ_STAP=['#15803D','#B45309','#7C3AED','#0E7490'];
function flsAbre_STAP(W,H,tit,aria){return '<svg viewBox="0 0 '+W+' '+H+'" width="100%" style="max-width:880px" xmlns="http://www.w3.org/2000/svg" '+DSD_F_STAP+' role="img" aria-label="'+aria+'">'+dsdDefs_STAP()+dsdTxt_STAP(W/2,24,tit,DSD_V_STAP,13,'700','middle');}
function flsTab_STAP(x,y,w,h){return '<rect x="'+dsdQ_STAP(x)+'" y="'+dsdQ_STAP(y)+'" width="'+dsdQ_STAP(Math.max(w,2.2))+'" height="'+dsdQ_STAP(Math.max(h,1))+'" fill="'+DSD_M_STAP+'" rx="0.6"/>';}
function flsAgua_STAP(x,y,w,h){return '<rect x="'+dsdQ_STAP(x)+'" y="'+dsdQ_STAP(y)+'" width="'+dsdQ_STAP(w)+'" height="'+dsdQ_STAP(h)+'" fill="url(#dsdAgua_STAP)"/>';}
function flsPoli_STAP(p,fill,st,sw){return '<polygon points="'+p.map(function(q){return dsdQ_STAP(q[0])+','+dsdQ_STAP(q[1]);}).join(' ')+'" fill="'+fill+'"'+(st?' stroke="'+st+'" stroke-width="'+(sw||2.5)+'" stroke-linejoin="round"':'')+'/>';}
function flsFlechaCurva_STAP(d){return '<path d="'+d+'" fill="none" stroke="#1D4ED8" stroke-width="2" stroke-opacity="0.85" marker-end="url(#flsFl_STAP)"/>';}
function flsMarker_STAP(){return '<defs><marker id="flsFl_STAP" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#1D4ED8"/></marker></defs>';}

/* ===================== FLUJO HORIZONTAL ===================== */
/* Planta general: zonas con su número de tabiques y recorrido en zigzag */
function svgFloPlantaH_STAP(R){
  var W=880,tw=12,mL=96,mR=150,Lt=R.Ltot,B=R.B,k=Math.min((W-mL-mR)/Lt,180/B),wL=Lt*k,hB=B*k;
  var x0=mL,y0=88,H=y0+hB+tw+118+34*Math.ceil((R.sec.length+2)/4),s=flsAbre_STAP(W,H,'VISTA EN PLANTA — FLOCULADOR DE FLUJO HORIZONTAL','Planta del floculador de flujo horizontal')+flsMarker_STAP();
  s+=flsAgua_STAP(x0,y0,wL,hB);
  var x=x0,V=[];
  R.sec.forEach(function(c,zi){
    var pz=c.P*k,bz=c.b*k,te=R.e*k,Bz=c.B*k,ez=c.E*k,xi=x,col=FLZ_STAP[zi%4],pts=[];
    for(var t=0;t<c.N;t++){xi+=bz;var arriba=t%2===0;
      s+=flsTab_STAP(xi,arriba?y0:y0+ez+Math.max(hB-Bz,0),te,Bz-ez);
      pts.push([xi-bz/2,arriba?y0+hB-ez*0.5:y0+ez*0.5]);xi+=te;}
    pts.push([xi+bz/2,(c.N%2===0)?y0+hB-ez*0.5:y0+ez*0.5]);
    if(c.N<=70&&pts.length>1)s+='<polyline points="'+[[x+2,y0+hB/2]].concat(pts).map(function(p){return dsdQ_STAP(p[0])+','+dsdQ_STAP(p[1]);}).join(' ')+'" fill="none" stroke="#1D4ED8" stroke-width="1.3" stroke-opacity="0.55" stroke-linejoin="round"/>';
    s+=dsdPastilla_STAP(x+pz/2,y0-16,'Sección '+(zi+1)+' · '+c.N+' tabiques');
    s+='<rect x="'+dsdQ_STAP(x)+'" y="'+(y0-44)+'" width="'+dsdQ_STAP(pz)+'" height="5" rx="2.5" fill="'+col+'"/>';
    s+=dsdTxt_STAP(x+pz/2,y0-48,'G'+(zi+1)+' = '+nf(c.G,0)+' s⁻¹',col,10.5,'700','middle',DSD_H_STAP);
    if(zi<R.sec.length-1)s+=dsdLinea_STAP(x+pz,y0-8,x+pz,y0+hB+8,'#334155','5 4',1.2);
    s+=dsdDimH_STAP(x,x+pz,y0+hB+tw+30,'P'+(zi+1),DSD_G_STAP);V.push(['P'+(zi+1),c.P,2,'m']);
    x+=pz;});
  /* muros */
  s+=dsdMuro_STAP(x0-tw,y0-tw,wL+2*tw,tw)+dsdMuro_STAP(x0-tw,y0+hB,wL+2*tw,tw)+
     dsdMuro_STAP(x0-tw,y0,tw,hB*0.36)+dsdMuro_STAP(x0-tw,y0+hB*0.64,tw,hB*0.36)+
     dsdMuro_STAP(x0+wL,y0,tw,hB*0.36)+dsdMuro_STAP(x0+wL,y0+hB*0.64,tw,hB*0.36);
  s+=dsdFlujo_STAP(x0-tw-80,x0-tw-6,y0+hB/2)+dsdLinea_STAP(x0+wL+tw+6,y0+hB/2,x0+wL+tw+70,y0+hB/2,'#1D4ED8',null,4)+dsdFlecha_STAP(x0+wL+tw+76,y0+hB/2,1,0,'#1D4ED8')+dsdTxt_STAP(x0+wL+tw+40,y0+hB/2-10,'Salida','#1D4ED8',10.5,'600','middle');
  s+=dsdDimV_STAP(x0+wL+tw+104,y0,y0+hB,'B',DSD_G_STAP)+dsdDimH_STAP(x0,x0+wL,y0+hB+tw+66,'L total',DSD_G_STAP);
  V=[['L total',R.Ltot,2,'m'],['B',R.B,2,'m']].concat(V);
  s+=dsdCuadro_STAP(V,y0+hB+tw+108,W)+'</svg>';
  return s;}
/* Detalle de un giro (sección 1): b, E, e, largo del tabique y B */
function svgFloGiroH_STAP(R){
  var c=R.sec[0],W=880,tw=14,n=3,ancho=n*(c.b+R.e)+c.b,k=Math.min(460/ancho,2400),hB=250,bz=c.b*k,te=Math.max(R.e*k,4),ez=Math.min(c.E*k,hB*0.35);
  var x0=(W-(n*(bz+te)+bz))/2,y0=70,H=y0+hB+tw+92+2*34+10,s=flsAbre_STAP(W,H,'DETALLE DE LOS GIROS — SECCIÓN 1 (PLANTA AMPLIADA)','Detalle de los giros del floculador')+flsMarker_STAP();
  var wT=n*(bz+te)+bz;
  s+=flsAgua_STAP(x0,y0,wT,hB);
  var xi=x0;for(var t=0;t<n;t++){xi+=bz;var arriba=t%2===0;s+=flsTab_STAP(xi,arriba?y0:y0+ez,te,hB-ez);
    var xm=xi-bz/2;s+=flsFlechaCurva_STAP(arriba?'M'+dsdQ_STAP(xm)+','+dsdQ_STAP(y0+hB*0.25)+' L'+dsdQ_STAP(xm)+','+dsdQ_STAP(y0+hB-ez*0.7)+' Q'+dsdQ_STAP(xi+te/2)+','+dsdQ_STAP(y0+hB+ez*0.1)+' '+dsdQ_STAP(xi+te+bz/2)+','+dsdQ_STAP(y0+hB-ez*0.7):
      'M'+dsdQ_STAP(xm)+','+dsdQ_STAP(y0+hB*0.75)+' L'+dsdQ_STAP(xm)+','+dsdQ_STAP(y0+ez*0.7)+' Q'+dsdQ_STAP(xi+te/2)+','+dsdQ_STAP(y0-ez*0.1)+' '+dsdQ_STAP(xi+te+bz/2)+','+dsdQ_STAP(y0+ez*0.7));
    xi+=te;}
  s+=dsdMuro_STAP(x0-tw,y0-tw,wT+2*tw,tw)+dsdMuro_STAP(x0-tw,y0+hB,wT+2*tw,tw)+dsdQuiebre_STAP(x0-4,y0-tw-6,x0-4,y0+hB+tw+6)+dsdQuiebre_STAP(x0+wT+4,y0-tw-6,x0+wT+4,y0+hB+tw+6)+'<rect x="'+dsdQ_STAP(x0-2)+'" y="'+dsdQ_STAP(y0+hB*0.47)+'" width="'+dsdQ_STAP(wT+4)+'" height="10" fill="#fff"/>'+dsdQuiebre_STAP(x0-8,y0+hB*0.5,x0+wT+8,y0+hB*0.5);
  s+=dsdDimH_STAP(x0,x0+bz,y0+hB+tw+30,'b',DSD_G_STAP)+dsdDimH_STAP(x0+bz,x0+bz+te,y0-tw-18,'e',DSD_G_STAP);
  s+=dsdDimV_STAP(x0+bz+te+8,y0+hB-ez,y0+hB,'E',DSD_N_STAP)+dsdDimV_STAP(x0-tw-22,y0,y0+hB,'B',DSD_G_STAP,'l')+dsdDimV_STAP(x0+wT+tw+24,y0+ez,y0+hB,'Lt',DSD_M_STAP);
  s+=dsdRotulo_STAP(x0+bz+te/2,y0+hB*0.45,x0+wT+tw+60,y0+hB*0.3,'Tabique',DSD_M_STAP)+dsdPastilla_STAP(x0+wT/2,y0+hB+tw+56,'Vg = Q / (E·J) ≤ 0,15 m/s · largo del tabique dibujado con quiebre');
  s+=dsdCuadro_STAP([['b',c.b,3,'m'],['e',R.e,3,'m'],['E',c.E,3,'m'],['Lt',R.Lt,2,'m'],['B',c.B,2,'m']],y0+hB+tw+92,W)+'</svg>';
  return s;}
/* Corte longitudinal: fondo con la pendiente de la pérdida de carga de cada sección */
function svgFloPerfilH_STAP(R){
  var W=880,tw=12,mL=110,mR=110,Lt=R.Ltot,J=R.J,bl=R.bl,Ht=J+bl+R.Htot,kx=(W-mL-mR)/Lt,kz=Math.min(200/Ht,kx*8);
  var x0=mL,yC=78,yNA=yC+bl*kz,Z=function(z){return yNA-z*kz;},H=Z(-J-R.Htot)+tw+84+34*Math.ceil((R.sec.length+4)/4),s=flsAbre_STAP(W,H,'CORTE LONGITUDINAL — FONDO CON LA PENDIENTE DE LA PÉRDIDA DE CARGA','Corte longitudinal del floculador horizontal');
  var x=0,top=[[x0,Z(0)]],bot=[[x0,Z(-J)]],dz=0,V=[];
  R.sec.forEach(function(c){x+=c.P;dz+=c.H;top.push([x0+x*kx,Z(-dz)]);bot.push([x0+x*kx,Z(-J-dz)]);});
  s+=flsPoli_STAP(top.concat(bot.slice().reverse()),'url(#dsdAgua_STAP)');
  s+='<polyline points="'+top.map(function(p){return dsdQ_STAP(p[0])+','+dsdQ_STAP(p[1]);}).join(' ')+'" fill="none" stroke="'+DSD_A_STAP+'" stroke-width="2.2"/>';
  /* tabiques (representativos) */
  x=0;dz=0;R.sec.forEach(function(c,zi){var n=Math.min(c.N,26),px=c.P*kx;
    for(var t=1;t<=n;t++){var xx=x0+(x+c.P*t/(n+1))*kx,zf=-J-(dz+c.H*t/(n+1));s+=flsTab_STAP(xx-1.2,yC,2.4,Z(zf)-yC);}
    s+=dsdPastilla_STAP(x0+(x+c.P/2)*kx,yC-14,'S'+(zi+1)+' = '+nf(c.S,2)+' %');
    if(zi<R.sec.length-1)s+=dsdLinea_STAP(x0+(x+c.P)*kx,yC-4,x0+(x+c.P)*kx,Z(-J-dz-c.H)+tw,'#334155','5 4',1.1);
    x+=c.P;dz+=c.H;V.push(['H'+(zi+1),c.H,3,'m']);});
  /* losa y muros */
  s+=flsPoli_STAP(bot.concat(bot.slice().reverse().map(function(p){return [p[0],p[1]+tw];})),'url(#dsdConcreto_STAP)',DSD_M_STAP,2);
  s+=dsdMuro_STAP(x0-tw,yC,tw,Z(-J)-yC+tw)+dsdMuro_STAP(x0+Lt*kx,yC,tw,Z(-J-R.Htot)-yC+tw);
  s+=dsdNivel_STAP(x0+40,Z(0),'N.A. entrada')+dsdNivel_STAP(x0+Lt*kx-40,Z(-R.Htot),'N.A. salida','end')+dsdNivel_STAP(x0-tw-30,yC,'Corona','end');
  s+=dsdDimV_STAP(x0-tw-22,yC,Z(0),'bl',DSD_G_STAP,'l')+dsdDimV_STAP(x0-tw-22,Z(0),Z(-J),'J',DSD_A_STAP,'l')+dsdDimV_STAP(x0+Lt*kx+tw+24,Z(0),Z(-R.Htot),'H',DSD_N_STAP);
  s+=dsdDimH_STAP(x0,x0+Lt*kx,Z(-J-R.Htot)+tw+30,'L total',DSD_G_STAP);
  s+=dsdCuadro_STAP([['bl',bl,2,'m'],['J',J,2,'m'],['H',R.Htot,3,'m'],['L total',Lt,2,'m']].concat(V),Z(-J-R.Htot)+tw+74,W)+'</svg>';
  return s;}

/* ===================== FLUJO VERTICAL ===================== */
/* Corte longitudinal general: tabiques colgados (paso inferior a) y apoyados (sumergencia h1) */
function svgFloPerfilV_STAP(R){
  var W=880,tw=12,mL=124,mR=96,Lt=R.Ltot,J=R.J,bl=R.bl,kx=(W-mL-mR)/Lt,kz=Math.min(210/(J+bl),kx*6),x0=mL,yC=84,yNA=yC+bl*kz,yF=yNA+J*kz;
  var H=yF+tw+100+34*Math.ceil((R.sec.length*2+2)/4),s=flsAbre_STAP(W,H,'CORTE LONGITUDINAL — FLOCULADOR DE FLUJO VERTICAL','Corte longitudinal del floculador de flujo vertical');
  s+=flsAgua_STAP(x0,yNA,Lt*kx,yF-yNA)+dsdOnda_STAP(x0+2,x0+Lt*kx-2,yNA);
  var x=0,V=[];
  R.sec.forEach(function(c,zi){var n=Math.min(c.N,40),az=Math.max(c.a*kz,3),h1z=Math.max(R.h1*kz,3);
    for(var t=0;t<n;t++){var xx=x0+(x+c.L*(t+1)/(n+1))*kx;
      if(t%2===0)s+=flsTab_STAP(xx-1.3,yC,2.6,yF-az-yC);else s+=flsTab_STAP(xx-1.3,yNA+h1z,2.6,yF-yNA-h1z);}
    s+=dsdPastilla_STAP(x0+(x+c.L/2)*kx,yC-14,'Sección '+(zi+1)+' · '+c.N+' tabiques');
    s+='<rect x="'+dsdQ_STAP(x0+x*kx)+'" y="'+(yC-42)+'" width="'+dsdQ_STAP(c.L*kx)+'" height="5" rx="2.5" fill="'+FLZ_STAP[zi%4]+'"/>'+dsdTxt_STAP(x0+(x+c.L/2)*kx,yC-46,'G'+(zi+1)+' = '+nf(c.G,0)+' s⁻¹',FLZ_STAP[zi%4],10.5,'700','middle',DSD_H_STAP);
    if(zi<R.sec.length-1)s+=dsdLinea_STAP(x0+(x+c.L)*kx,yC-4,x0+(x+c.L)*kx,yF+tw,'#334155','5 4',1.1);
    s+=dsdDimH_STAP(x0+x*kx,x0+(x+c.L)*kx,yF+tw+28,'L'+(zi+1),DSD_G_STAP);V.push(['L'+(zi+1),c.L,2,'m'],['E'+(zi+1),c.E,3,'m']);
    x+=c.L;});
  s+=dsdMuro_STAP(x0-tw,yC,tw,yF-yC+tw)+dsdMuro_STAP(x0+Lt*kx,yC,tw,yF-yC+tw)+dsdMuro_STAP(x0-tw,yF,Lt*kx+2*tw,tw);
  s+=dsdFlujo_STAP(x0-tw-80,x0-tw-6,yNA+(yF-yNA)*0.45)+dsdNivel_STAP(x0-tw-44,yC,'Corona','end');
  s+=dsdDimV_STAP(x0-tw-22,yC,yNA,'bl',DSD_G_STAP,'l')+dsdDimV_STAP(x0-tw-22,yNA,yF,'J',DSD_A_STAP,'l');
  s+=dsdCuadro_STAP([['bl',bl,2,'m'],['J',J,2,'m']].concat(V),yF+tw+76,W)+'</svg>';
  return s;}
/* Detalle de los pasos (sección 1): h1, hf, h2, a, E y las velocidades V y Vp */
function svgFloPasosV_STAP(R){
  var c=R.sec[0],W=880,tw=14,J=R.J,bl=R.bl,anchoM=2*c.E+R.e*2+c.E*0.6,k=Math.min(520/anchoM,240/(J+bl)),x0=200,yC=70,yNA=yC+bl*k,yF=yNA+J*k,ez=c.E*k,te=Math.max(R.e*k,6);
  var hfz=Math.max(c.hf*k,6),h1z=Math.max(R.h1*k,14),az=Math.max(c.a*k,10),H=yF+tw+156,s=flsAbre_STAP(W,H,'DETALLE DE LOS PASOS — SECCIÓN 1 (CORTE AMPLIADO)','Detalle de los pasos del floculador vertical')+flsMarker_STAP();
  var xA=x0+ez,xB=xA+te+ez,xR=xB+te+ez*0.6;
  s+=flsAgua_STAP(x0,yNA,xA-x0+te,yF-yNA)+flsAgua_STAP(xA+te,yNA+hfz*0.4,xR-xA-te,yF-yNA-hfz*0.4);
  s+=dsdOnda_STAP(x0+2,xA,yNA)+'<path d="M'+dsdQ_STAP(xB-ez*0.4)+','+dsdQ_STAP(yNA+hfz*0.4)+' Q'+dsdQ_STAP(xB)+','+dsdQ_STAP(yNA+hfz*0.4)+' '+dsdQ_STAP(xB+te)+','+dsdQ_STAP(yNA+hfz)+' L'+dsdQ_STAP(xR)+','+dsdQ_STAP(yNA+hfz)+'" fill="none" stroke="'+DSD_A_STAP+'" stroke-width="2.2"/>';
  s+=flsTab_STAP(xA,yC,te,yF-az-yC)+flsTab_STAP(xB,yNA+h1z,te,yF-yNA-h1z);
  s+=dsdMuro_STAP(x0-tw,yF,xR-x0+tw,tw)+dsdQuiebre_STAP(x0-6,yC,x0-6,yF+tw)+dsdQuiebre_STAP(xR+4,yC,xR+4,yF+tw);
  s+=flsFlechaCurva_STAP('M'+dsdQ_STAP(x0+ez*0.5)+','+dsdQ_STAP(yNA+20)+' L'+dsdQ_STAP(x0+ez*0.5)+','+dsdQ_STAP(yF-az*0.5)+' L'+dsdQ_STAP(xA+te+ez*0.5)+','+dsdQ_STAP(yF-az*0.5)+' L'+dsdQ_STAP(xA+te+ez*0.5)+','+dsdQ_STAP(yNA+h1z*0.3)+' L'+dsdQ_STAP(xB+te+ez*0.4)+','+dsdQ_STAP(yNA+h1z*0.3));
  s+=dsdTxt_STAP(x0+ez*0.5+8,(yNA+yF)/2,'V',DSD_A_STAP,12,'700','start',DSD_H_STAP)+dsdTxt_STAP(xA+te/2,yF-az-8,'Vp',DSD_A_STAP,12,'700','middle',DSD_H_STAP);
  s+=dsdDimV_STAP(xA+te+10,yF-az,yF,'a',DSD_N_STAP)+dsdDimV_STAP(xR+18,yNA+hfz,yNA+h1z,'h2',DSD_N_STAP)+dsdDimV_STAP(xA+te+(xB-xA-te)*0.5,yNA,yNA+h1z,'h1',DSD_A_STAP,'l')+dsdDimV_STAP(xR+60,yNA,yNA+hfz,'hf',DSD_N_STAP)+dsdLinea_STAP(xB+te,yNA+hfz,xR+66,yNA+hfz,'#CBD5E1','4 3')+dsdLinea_STAP(xA,yNA,xR+66,yNA,'#CBD5E1','4 3');
  s+=dsdDimH_STAP(x0,xA,yF+tw+28,'E',DSD_G_STAP)+dsdDimH_STAP(xA,xA+te,yC-14,'e',DSD_G_STAP);
  s+=dsdRotulo_STAP(xA+te/2,yNA+(yF-yNA)*0.35,xR+110,yNA+(yF-yNA)*0.3,'Tabique colgado',DSD_M_STAP)+dsdRotulo_STAP(xB+te/2,yF-30,xR+110,yF-40,'Tabique apoyado',DSD_M_STAP);
  s+=dsdCuadro_STAP([['E',c.E,3,'m'],['e',R.e,3,'m'],['a',c.a,3,'m'],['h1',R.h1,2,'m'],['hf',c.hf,4,'m'],['h2',c.h2,4,'m'],['V',c.V,2,'m/s'],['Vp',c.Vp,3,'m/s']],yF+tw+72,W)+'</svg>';
  return s;}
/* Planta del floculador vertical (tabiques de lado a lado) */
function svgFloPlantaV_STAP(R){
  var W=880,tw=12,Lt=R.Ltot,B=R.B,k=Math.min((W-200)/Lt,150/B),x0=(W-Lt*k)/2,y0=70,hB=Math.max(B*k,70),H=y0+hB+tw+90,s=flsAbre_STAP(W,H,'VISTA EN PLANTA — FLOCULADOR DE FLUJO VERTICAL','Planta del floculador de flujo vertical');
  s+=flsAgua_STAP(x0,y0,Lt*k,hB);var x=0;
  R.sec.forEach(function(c,zi){var n=Math.min(c.N,60);for(var t=1;t<=n;t++){var xx=x0+(x+c.L*t/(n+1))*k;s+=flsTab_STAP(xx-1,y0,2,hB);}
    if(zi<R.sec.length-1)s+=dsdLinea_STAP(x0+(x+c.L)*k,y0-8,x0+(x+c.L)*k,y0+hB+8,'#334155','5 4',1.1);x+=c.L;});
  s+=dsdMuro_STAP(x0-tw,y0-tw,Lt*k+2*tw,tw)+dsdMuro_STAP(x0-tw,y0+hB,Lt*k+2*tw,tw)+dsdMuro_STAP(x0-tw,y0,tw,hB)+dsdMuro_STAP(x0+Lt*k,y0,tw,hB);
  s+=dsdDimV_STAP(x0+Lt*k+tw+24,y0,y0+hB,'B',DSD_G_STAP)+dsdDimH_STAP(x0,x0+Lt*k,y0+hB+tw+28,'L total',DSD_G_STAP);
  s+=dsdCuadro_STAP([['B',B,2,'m'],['L total',Lt,2,'m']],y0+hB+tw+56,W)+'</svg>';
  return s;}

/* ===================== SECCIÓN TRANSVERSAL (ambos) ===================== */
function svgFloCorte_STAP(R){
  var W=880,tw=16,B=R.B,J=R.J,bl=R.bl,k=Math.min(320/B,230/(J+bl)),w=Math.max(B*k,170),x0=(W-w)/2,yC=70,yNA=yC+bl*k,yF=yNA+J*k,H=yF+tw+110,c=R.sec[0];
  var s=flsAbre_STAP(W,H,'CORTE TRANSVERSAL — SECCIÓN 1','Corte transversal del floculador');
  s+=flsAgua_STAP(x0,yNA,w,yF-yNA)+dsdOnda_STAP(x0+2,x0+w-2,yNA);
  if(!R.ver){var ez=Math.min(c.E*k,w*0.3);s+='<rect x="'+dsdQ_STAP(x0)+'" y="'+yC+'" width="'+dsdQ_STAP(w-ez)+'" height="'+dsdQ_STAP(yF-yC)+'" fill="'+DSD_M_STAP+'" fill-opacity="0.18" stroke="'+DSD_M_STAP+'" stroke-dasharray="5 4"/>'+
      dsdPastilla_STAP(x0+(w-ez)/2,(yNA+yF)/2,'Tabique en elevación')+dsdDimH_STAP(x0+w-ez,x0+w,yC-14,'E',DSD_N_STAP);}
  else{var az=Math.max(c.a*k,6);s+='<rect x="'+dsdQ_STAP(x0)+'" y="'+yC+'" width="'+dsdQ_STAP(w)+'" height="'+dsdQ_STAP(yF-az-yC)+'" fill="'+DSD_M_STAP+'" fill-opacity="0.18" stroke="'+DSD_M_STAP+'" stroke-dasharray="5 4"/>'+
      dsdPastilla_STAP(x0+w/2,(yNA+yF-az)/2,'Tabique colgado en elevación')+dsdDimV_STAP(x0+w-20,yF-az,yF,'a',DSD_N_STAP);}
  s+=dsdMuro_STAP(x0-tw,yC,tw,yF-yC+tw)+dsdMuro_STAP(x0+w,yC,tw,yF-yC+tw)+dsdMuro_STAP(x0-tw,yF,w+2*tw,tw);
  s+=dsdNivel_STAP(x0-tw-30,yC,'Corona','end')+dsdNivel_STAP(x0-tw-30,yNA,'N.A.','end');
  s+=dsdDimV_STAP(x0+w+tw+22,yC,yNA,'bl',DSD_G_STAP)+dsdDimV_STAP(x0+w+tw+22,yNA,yF,'J',DSD_A_STAP)+dsdDimH_STAP(x0,x0+w,yF+tw+28,'B',DSD_G_STAP);
  var V=[['B',B,2,'m'],['J',J,2,'m'],['bl',bl,2,'m']].concat(R.ver?[['a',c.a,3,'m']]:[['E',c.E,3,'m']]);
  s+=dsdCuadro_STAP(V,yF+tw+70,W)+'</svg>';
  return s;}

/* Conjunto de esquemas que muestra el módulo */
function floEsquemas_STAP(R){
  var L=R.ver?[svgFloPerfilV_STAP(R),svgFloPasosV_STAP(R),svgFloPlantaV_STAP(R),svgFloCorte_STAP(R)]:[svgFloPlantaH_STAP(R),svgFloGiroH_STAP(R),svgFloPerfilH_STAP(R),svgFloCorte_STAP(R)];
  return L.map(function(x){return '<div class="svg-wrap">'+x+'</div>';}).join("");}
