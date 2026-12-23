/* ==========================================================
   STAP · SEDIMENTADOR DE ALTA TASA — esquemas SVG  (sedimentador_svg.js)
   Mismo estilo de ilustración de las unidades de STAR (desarenador y Parshall). Usa los
   auxiliares dsd*_STAP (desarenador_svg.js) y fls*_STAP (floculador_svg.js).
   Corte longitudinal · detalle de las placas · corte transversal con la tolva · planta.
   ========================================================== */

function sedLodo_STAP(p){return flsPoli_STAP(p,'#A16207').replace('fill="#A16207"','fill="#A16207" fill-opacity="0.55"');}
function sedValvula_STAP(x,y){return '<polygon points="'+(x-9)+','+(y-7)+' '+(x+9)+','+(y+7)+' '+(x+9)+','+(y-7)+' '+(x-9)+','+(y+7)+'" fill="#B45309"/>'+dsdLinea_STAP(x,y,x,y-14,'#334155',null,1.6)+'<ellipse cx="'+x+'" cy="'+(y-15)+'" rx="9" ry="3" fill="#DC2626"/>';}
function sedTuboPurga_STAP(x1,y,x2){return '<rect x="'+dsdQ_STAP(Math.min(x1,x2))+'" y="'+dsdQ_STAP(y-5)+'" width="'+dsdQ_STAP(Math.abs(x2-x1))+'" height="10" fill="#E2E8F0" stroke="#64748B" stroke-width="1.4"/>';}

/* Corte longitudinal A-A */
function svgSedCorte_STAP(R){
  var W=880,tw=14,Le=Math.max(0.6,R.B*0.25),Ls=0.5,Lt=Le+R.L+Ls,bl=0.30,ht=Math.min(Math.max((R.B/2)*Math.tan(R.tolva*Math.PI/180),0.6),R.H*0.6);
  var k=Math.min((W-230)/Lt,260/(R.H+bl+ht)),x0=(W-Lt*k)/2,yC=80,yNA=yC+bl*k,yF=yNA+R.H*k,yT=yF+ht*k,X=function(x){return x0+x*k;};
  var H=yT+tw+96+2*34,s=flsAbre_STAP(W,H,'CORTE LONGITUDINAL A-A — SEDIMENTADOR DE ALTA TASA','Corte longitudinal del sedimentador')+flsMarker_STAP();
  var xa=X(Le),xb=X(Le+R.L),xc=(xa+xb)/2,ab=(xb-xa)*0.18;
  /* agua y tolva */
  s+=flsPoli_STAP([[X(0),yNA],[X(Lt),yNA],[X(Lt),yF],[xb-ab,yT],[xa+ab,yT],[X(0),yF]],'url(#dsdAgua_STAP)');
  s+=sedLodo_STAP([[xa+ab*0.4,yF+(yT-yF)*0.45],[xa+ab,yT],[xb-ab,yT],[xb-ab*0.4,yF+(yT-yF)*0.45]]);
  s+=dsdOnda_STAP(X(0)+2,X(Lt)-2,yNA);
  /* estructura */
  s+=flsPoli_STAP([[X(0)-tw,yC],[X(0),yC],[X(0),yF],[xa+ab,yT],[xb-ab,yT],[X(Lt),yF],[X(Lt),yC],[X(Lt)+tw,yC],[X(Lt)+tw,yF+tw*0.6],[xb-ab+tw*0.4,yT+tw],[xa+ab-tw*0.4,yT+tw],[X(0)-tw,yF+tw*0.6]],'url(#dsdConcreto_STAP)',DSD_M_STAP,2.5);
  /* pantalla de entrada (distribución) y canal de salida */
  s+=flsTab_STAP(xa-4,yC,8,(yF-yC)*0.62)+flsTab_STAP(xb,yC,8,(yNA-yC)+(yF-yNA)*0.30);
  /* bloque de placas */
  var yPs=yNA+R.Hs*k,yPi=yPs+R.Hp*k,dx=R.Lx*k,n=Math.max(2,Math.min(R.Np,48)),paso=(xb-xa-dx-12)/(n-1);
  for(var i=0;i<n;i++){var xp=xa+6+i*paso;s+=dsdLinea_STAP(xp,yPi,xp+dx,yPs,DSD_M_STAP,null,2.2);}
  /* canaletas de salida */
  var nc=Math.max(2,Math.min(6,Math.round(R.L/1.5)));for(var j=0;j<nc;j++){var xk=xa+(j+0.5)*(xb-xa)/nc;s+='<path d="M'+dsdQ_STAP(xk-9)+','+dsdQ_STAP(yNA-6)+' L'+dsdQ_STAP(xk-9)+','+dsdQ_STAP(yNA+14)+' L'+dsdQ_STAP(xk+9)+','+dsdQ_STAP(yNA+14)+' L'+dsdQ_STAP(xk+9)+','+dsdQ_STAP(yNA-6)+'" fill="#fff" stroke="'+DSD_M_STAP+'" stroke-width="2"/>';}
  /* flujo */
  s+=dsdFlujo_STAP(X(0)-tw-86,X(0)-tw-6,yNA+(yF-yNA)*0.35)+dsdLinea_STAP(X(Lt)+tw+6,yNA+10,X(Lt)+tw+72,yNA+10,'#1D4ED8',null,4)+dsdFlecha_STAP(X(Lt)+tw+78,yNA+10,1,0,'#1D4ED8')+dsdTxt_STAP(X(Lt)+tw+42,yNA,'Agua clarificada','#1D4ED8',10,'600','middle');
  s+=flsFlechaCurva_STAP('M'+dsdQ_STAP(xa-30)+','+dsdQ_STAP(yF-20)+' Q'+dsdQ_STAP(xa+10)+','+dsdQ_STAP(yF-5)+' '+dsdQ_STAP(xa+40)+','+dsdQ_STAP(yPi+16));
  for(var u=0;u<3;u++){var xu=xa+(u+1)*(xb-xa)/4;s+=flsFlechaCurva_STAP('M'+dsdQ_STAP(xu)+','+dsdQ_STAP(yPi-4)+' L'+dsdQ_STAP(xu+dx*0.6)+','+dsdQ_STAP(yPs+6));}
  /* purga */
  s+=sedTuboPurga_STAP(xc,yT+tw+12,X(Lt)+tw+60)+sedValvula_STAP(X(Lt)+tw+28,yT+tw+12)+dsdLinea_STAP(xc,yT,xc,yT+tw+12,'#64748B',null,8);
  /* rótulos y niveles */
  s+=dsdRotulo_STAP(xa,yC+30,X(0)-tw-20,yC+6,'Pantalla de distribución',DSD_M_STAP,'end')+dsdRotulo_STAP(xa+dx*0.8,yPs+12,xc,yC-6,R.Np+' placas inclinadas',DSD_M_STAP)+
    dsdRotulo_STAP(xb-ab-10,yT-6,X(Lt)+tw+20,yT-20,'Tolva de lodos',DSD_M_STAP)+dsdTxt_STAP(X(Lt)+tw+60,yT+tw+32,'Purga continua de lodos',DSD_G_STAP,10,'600','end',DSD_H_STAP)+
    dsdPastilla_STAP(xa+ (xb-xa)*0.5,yPi+(yF-yPi)*0.55,'Zona de lodos')+dsdPastilla_STAP(xa+(xb-xa)*0.5,yNA+(yPs-yNA)*0.55+8,'Agua clarificada');
  s+=dsdNivel_STAP(X(0)-tw-36,yC,'Corona','end')+dsdNivel_STAP(X(0)+40,yNA,'N.A.');
  /* cotas */
  s+=dsdDimV_STAP(X(Lt)+tw+24,yNA,yPs,'hs',DSD_A_STAP)+dsdDimV_STAP(X(Lt)+tw+24,yPs,yPi,'hp',DSD_M_STAP)+dsdDimV_STAP(X(Lt)+tw+24,yPi,yF,'h',DSD_N_STAP);
  s+=dsdDimV_STAP(X(0)-tw-24,yNA,yF,'H',DSD_G_STAP,'l')+dsdDimH_STAP(xa,xb,yT+tw+58,'L',DSD_G_STAP);
  s+=dsdCuadro_STAP([['H',R.H,2,'m'],['L',R.L,2,'m'],['hs',R.Hs,2,'m'],['hp',R.Hp,3,'m'],['h',R.Hb,2,'m'],['Placas',R.Np+' und'],['Tolva',nf(R.tolva,0)+'°']],yT+tw+96,W)+'</svg>';
  return s;}

/* Detalle de las placas (ampliado) */
function svgSedPlacas_STAP(R){
  var W=880,th=R.th*Math.PI/180,n=4,dy=250,dx=dy/Math.tan(th),pasoX=78,ep=7;
  var x0=(W-(dx+pasoX*(n-1)))/2,yB=60+dy+30,H=yB+170,s=flsAbre_STAP(W,H,'DETALLE DE LAS PLACAS INCLINADAS (AMPLIADO)','Detalle de las placas del sedimentador')+flsMarker_STAP();
  s+=flsPoli_STAP([[x0-30,yB+20],[x0+dx+pasoX*(n-1)+30,yB+20],[x0+dx+pasoX*(n-1)+30,yB-dy-20],[x0-30,yB-dy-20]],'url(#dsdAgua_STAP)');
  var nx=Math.sin(th),ny=Math.cos(th);
  for(var i=0;i<n;i++){var xa=x0+i*pasoX;s+=flsPoli_STAP([[xa,yB],[xa+dx,yB-dy],[xa+dx+ep*nx,yB-dy+ep*ny],[xa+ep*nx,yB+ep*ny]],DSD_M_STAP);}
  /* flujo ascendente entre placas y partículas que se deslizan */
  for(var j=0;j<n-1;j++){var xm=x0+j*pasoX+pasoX*0.5;s+=flsFlechaCurva_STAP('M'+dsdQ_STAP(xm+6)+','+dsdQ_STAP(yB-8)+' L'+dsdQ_STAP(xm+dx*0.75)+','+dsdQ_STAP(yB-dy*0.8));
    for(var q=1;q<=3;q++){var t=q/4,px=x0+(j+1)*pasoX+dx*t-3,py=yB-dy*t-5;s+='<circle cx="'+dsdQ_STAP(px)+'" cy="'+dsdQ_STAP(py)+'" r="2.4" fill="#92400E"/>';}}
  /* ángulo */
  var ra=46,arc='M'+dsdQ_STAP(x0+ra)+','+dsdQ_STAP(yB)+' A'+ra+','+ra+' 0 0 0 '+dsdQ_STAP(x0+ra*Math.cos(th))+','+dsdQ_STAP(yB-ra*Math.sin(th));
  s+=dsdLinea_STAP(x0-20,yB,x0+ra+30,yB,'#64748B','4 3')+'<path d="'+arc+'" fill="none" stroke="'+DSD_N_STAP+'" stroke-width="1.6"/>'+dsdTxt_STAP(x0+ra+6,yB-12,'θ',DSD_N_STAP,12,'700','start',DSD_H_STAP);
  /* cotas: Lp sobre la placa, e normal entre placas */
  var xl=x0+(n-1)*pasoX;s+=dsdLinea_STAP(xl-12*nx,yB-12*ny,xl+dx-12*nx,yB-dy-12*ny,DSD_G_STAP,null,1.3)+dsdTxt_STAP(xl+dx/2-22*nx,yB-dy/2-22*ny,'Lp',DSD_G_STAP,12,'700','middle',DSD_H_STAP);
  var xe=x0+pasoX*0.5+dx*0.5,ye=yB-dy*0.5;s+=dsdLinea_STAP(xe-pasoX*0.5*nx*nx,ye-pasoX*0.5*nx*ny,xe+pasoX*0.5*nx*nx,ye+pasoX*0.5*nx*ny,DSD_N_STAP,null,1.3)+dsdTxt_STAP(xe+pasoX*0.5*nx*nx+6,ye+pasoX*0.5*nx*ny+4,'e',DSD_N_STAP,12,'700','start',DSD_H_STAP);
  s+=dsdRotulo_STAP(x0+dx*0.2+ep,yB-dy*0.2,x0-40,yB-dy*0.55,'Placa',DSD_M_STAP,'end')+dsdRotulo_STAP(x0+(n-1)*pasoX+dx*0.75,yB-dy*0.75-5,x0+dx+pasoX*n+10,yB-dy*0.9,'Floc que se desliza',DSD_G_STAP);
  s+=dsdCuadro_STAP([['θ',nf(R.th,0)+'°'],['Lp',R.Lp,2,'m'],['e',R.e*100,1,'cm'],['Espesor',R.ep*1000,0,'mm']],yB+62,W)+dsdPastilla_STAP(W/2,yB+128,'Esquema sin escala · Vo = Q / (A·sen θ) · Re = 2e·Vo/ν = '+nf(R.Re,0))+'</svg>';
  return s;}

/* Corte transversal B-B con la tolva */
function svgSedTrans_STAP(R){
  var W=880,tw=16,bl=0.30,ht=Math.min(Math.max((R.B/2)*Math.tan(R.tolva*Math.PI/180),0.6),R.H*0.6),k=Math.min(300/R.B,280/(R.H+bl+ht)),w=R.B*k,x0=(W-w)/2,yC=70,yNA=yC+bl*k,yF=yNA+R.H*k,yT=yF+ht*k;
  var H=yT+tw+100,s=flsAbre_STAP(W,H,'CORTE TRANSVERSAL B-B — TOLVA DE LODOS','Corte transversal del sedimentador');
  s+=flsPoli_STAP([[x0,yNA],[x0+w,yNA],[x0+w,yF],[x0+w/2,yT],[x0,yF]],'url(#dsdAgua_STAP)')+sedLodo_STAP([[x0+w*0.2,yF+(yT-yF)*0.4],[x0+w/2,yT],[x0+w*0.8,yF+(yT-yF)*0.4]])+dsdOnda_STAP(x0+2,x0+w-2,yNA);
  s+=flsPoli_STAP([[x0-tw,yC],[x0,yC],[x0,yF],[x0+w/2,yT],[x0+w,yF],[x0+w,yC],[x0+w+tw,yC],[x0+w+tw,yT+tw],[x0-tw,yT+tw]],'url(#dsdConcreto_STAP)',DSD_M_STAP,2.5);
  var yPs=yNA+R.Hs*k,yPi=yPs+R.Hp*k;
  s+='<rect x="'+dsdQ_STAP(x0+2)+'" y="'+dsdQ_STAP(yPs)+'" width="'+dsdQ_STAP(w-4)+'" height="'+dsdQ_STAP(yPi-yPs)+'" fill="'+DSD_M_STAP+'" fill-opacity="0.16" stroke="'+DSD_M_STAP+'" stroke-width="1.6"/>'+dsdPastilla_STAP(x0+w/2,(yPs+yPi)/2+4,'Bloque de placas');
  s+='<path d="M'+dsdQ_STAP(x0+w/2-12)+','+dsdQ_STAP(yNA-6)+' L'+dsdQ_STAP(x0+w/2-12)+','+dsdQ_STAP(yNA+16)+' L'+dsdQ_STAP(x0+w/2+12)+','+dsdQ_STAP(yNA+16)+' L'+dsdQ_STAP(x0+w/2+12)+','+dsdQ_STAP(yNA-6)+'" fill="#fff" stroke="'+DSD_M_STAP+'" stroke-width="2"/>';
  s+='<circle cx="'+dsdQ_STAP(x0+w/2)+'" cy="'+dsdQ_STAP(yT+tw/2)+'" r="6" fill="#E2E8F0" stroke="#64748B" stroke-width="1.5"/>';
  s+=dsdRotulo_STAP(x0+w/2+12,yNA+6,x0+w+tw+30,yNA-14,'Canaleta de salida (tirante ≥ 8 cm)',DSD_M_STAP)+dsdRotulo_STAP(x0+w/2+6,yT+tw/2,x0+w+tw+30,yT+tw/2+16,'Tubería de purga de lodos',DSD_G_STAP);
  s+=dsdNivel_STAP(x0-tw-30,yNA,'N.A.','end')+dsdDimV_STAP(x0-tw-26,yNA,yF,'H',DSD_G_STAP,'l')+dsdDimV_STAP(x0-tw-26,yF,yT,'ht',DSD_N_STAP,'l')+dsdDimH_STAP(x0,x0+w,yT+tw+30,'B',DSD_G_STAP);
  s+=dsdTxt_STAP(x0+w*0.72,yF+(yT-yF)*0.5,nf(R.tolva,0)+'°',DSD_N_STAP,11,'700','start',DSD_H_STAP);
  s+=dsdCuadro_STAP([['B',R.B,2,'m'],['H',R.H,2,'m'],['ht',ht,2,'m'],['Tolva',nf(R.tolva,0)+'°']],yT+tw+66,W)+'</svg>';
  return s;}

/* Planta de una unidad */
function svgSedPlanta_STAP(R){
  var W=880,tw=14,k=Math.min((W-240)/R.L,190/R.B),w=R.L*k,hB=R.B*k,x0=(W-w)/2,y0=70,H=y0+hB+tw+96,s=flsAbre_STAP(W,H,'VISTA EN PLANTA — SEDIMENTADOR DE ALTA TASA','Planta del sedimentador');
  s+=flsAgua_STAP(x0,y0,w,hB);
  var n=Math.min(R.Np,70);for(var i=0;i<n;i++){var xp=x0+(i+0.5)*w/n;s+=dsdLinea_STAP(xp,y0+2,xp,y0+hB-2,DSD_M_STAP,'3 3',0.8);}
  var nc=Math.max(2,Math.min(8,Math.round(R.L/1.5)));for(var j=0;j<nc;j++){var xc=x0+(j+0.5)*w/nc;s+='<rect x="'+dsdQ_STAP(xc-6)+'" y="'+dsdQ_STAP(y0+6)+'" width="12" height="'+dsdQ_STAP(hB-12)+'" fill="#fff" stroke="'+DSD_M_STAP+'" stroke-width="1.8"/>';}
  s+=dsdMuro_STAP(x0-tw,y0-tw,w+2*tw,tw)+dsdMuro_STAP(x0-tw,y0+hB,w+2*tw,tw)+dsdMuro_STAP(x0-tw,y0,tw,hB)+dsdMuro_STAP(x0+w,y0,tw,hB);
  s+=dsdFlujo_STAP(x0-tw-86,x0-tw-6,y0+hB/2)+dsdRotulo_STAP(x0+(0.5)*w/nc+6,y0+hB*0.3,x0+w+tw+26,y0+8,nc+' canaletas de salida',DSD_M_STAP)+dsdPastilla_STAP(x0+w/2,y0+hB/2,R.Np+' placas');
  s+=dsdDimH_STAP(x0,x0+w,y0+hB+tw+28,'L',DSD_G_STAP)+dsdDimV_STAP(x0+w+tw+24,y0+20,y0+hB,'B',DSD_G_STAP);
  s+=dsdCuadro_STAP([['L',R.L,2,'m'],['B',R.B,2,'m'],['A',R.A,2,'m²'],['Unidades',R.Nu+' und']],y0+hB+tw+62,W)+'</svg>';
  return s;}

function sedEsquemas_STAP(R){return [svgSedCorte_STAP(R),svgSedPlacas_STAP(R),svgSedTrans_STAP(R),svgSedPlanta_STAP(R)].map(function(x){return '<div class="svg-wrap">'+x+'</div>';}).join("");}
