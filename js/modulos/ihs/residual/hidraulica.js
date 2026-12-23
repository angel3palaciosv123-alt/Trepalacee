/* ==========================================================
   IHS · AGUA RESIDUAL — CÁLCULO HIDRÁULICO DE LOS TRAMOS  (hidraulica.js)
   Por tramo: caudal máximo probable, diámetro mínimo, nominal e interior, velocidad y caudal a
   tubo lleno, ángulo y lámina de flujo crítico (Yc) y de flujo uniforme (Yn), velocidad real,
   número de Froude, régimen y verificación Yn ≤ 0,75·D. Memoria de cálculo del tramo elegido.
   Hoja de referencia: CÁLCULOS, columnas W a AW (los ángulos se resuelven por bisección).
   ========================================================== */

function ihsRCSV(){
  var D=ihsRTodo();if(!D.tramos.length)return;var g=function(r){return r*180/Math.PI;};
  ihsRCSVTabla("Calculo_hidraulico_desagues",[["Tramo",function(c){return c.i+1;}],["Ramal",function(c){return c.ramal;}],["Punto inicial",function(c){return c.ini;}],["Punto final",function(c){return c.fin;}],
    ["L (m)",function(c){return c.L;},2],["Batea inicial (m)",function(c){return c.zi;},3],["Batea final (m)",function(c){return c.zf;},3],["S (%)",function(c){return c.S*100;},3],["UD",function(c){return c.UD;},0],
    ["Q (L/s)",function(c){return c.Q;},4],["D min (pulg)",function(c){return c.Dmin;},3],["D nominal (pulg)",function(c){return c.Dfr;}],["D interior (m)",function(c){return c.D;},5],
    ["V tubo lleno (m/s)",function(c){return c.Vll;},3],["Q tubo lleno (L/s)",function(c){return c.Qll;},3],["Angulo critico (grados)",function(c){return g(c.thc);},2],["Yc (m)",function(c){return c.Yc;},4],
    ["Angulo uniforme (grados)",function(c){return c.thn?g(c.thn):NaN;},2],["Yn (m)",function(c){return c.Yn;},4],["0,75 D (m)",function(c){return c.Y75;},4],["V real (m/s)",function(c){return c.Vn;},3],
    ["Froude",function(c){return c.Fr;},2],["Regimen",function(c){return c.regimen||"";}],["Yn <= 0,75 D",function(c){return c.Yn<=c.Y75+1e-9?"Cumple":"No cumple";}]],D.tramos.filter(ihsRPasaRamal));}

/* Sección transversal del tubo del tramo: lámina Yn, Yc y 0,75·D con cotas (escala ampliada) */
function svgRedSeccion_IHSR(c){
  var W=430,H=300,cx=175,cy=150,R=105,D=c.D,k=2*R/D,ytop=function(y){return cy+R-y*k;};
  var s='<svg viewBox="0 0 '+W+' '+H+'" class="ihsr-svg" style="max-width:420px">'+
    '<defs><marker id="ihsr-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#334155"/></marker>'+
    '<clipPath id="ihsr-clip"><circle cx="'+cx+'" cy="'+cy+'" r="'+R+'"/></clipPath></defs>';
  s+='<circle cx="'+cx+'" cy="'+cy+'" r="'+(R+9)+'" fill="#E2E8F0" stroke="#475569" stroke-width="1.5"/><circle cx="'+cx+'" cy="'+cy+'" r="'+R+'" fill="#fff" stroke="#475569" stroke-width="1.5"/>';
  if(isFinite(c.Yn)){var yn=ytop(Math.min(c.Yn,D));s+='<rect clip-path="url(#ihsr-clip)" x="'+(cx-R)+'" y="'+yn+'" width="'+(2*R)+'" height="'+(cy+R-yn)+'" fill="#93C5FD" opacity=".75"/>'+
    '<line x1="'+(cx-R)+'" x2="'+(cx+R)+'" y1="'+yn+'" y2="'+yn+'" stroke="#1D4ED8" stroke-width="2" clip-path="url(#ihsr-clip)"/>'+
    '<path d="M'+(cx-7)+' '+(yn-9)+'h14l-7 8z" fill="#1D4ED8"/>';}
  var lin=function(y,col,dash,tx){var yy=ytop(y);return '<line x1="'+(cx-R-14)+'" x2="'+(cx+R+14)+'" y1="'+yy+'" y2="'+yy+'" stroke="'+col+'" stroke-width="1.3" stroke-dasharray="'+dash+'"/><text x="'+(cx-R-18)+'" y="'+(yy+4)+'" text-anchor="end" font-size="11" fill="'+col+'" font-weight="700">'+tx+'</text>';};
  s+=lin(c.Y75,"#DC2626","6 4","0,75·D");if(isFinite(c.Yc))s+=lin(c.Yc,"#D97706","3 3","Yc");
  // cota D
  var xd=cx+R+38;s+='<line x1="'+xd+'" x2="'+xd+'" y1="'+(cy-R)+'" y2="'+(cy+R)+'" stroke="#334155" marker-start="url(#ihsr-ar)" marker-end="url(#ihsr-ar)"/>'+
    '<line x1="'+(cx+R+4)+'" x2="'+(xd+6)+'" y1="'+(cy-R)+'" y2="'+(cy-R)+'" stroke="#94A3B8"/><line x1="'+(cx+R+4)+'" x2="'+(xd+6)+'" y1="'+(cy+R)+'" y2="'+(cy+R)+'" stroke="#94A3B8"/>'+
    '<text x="'+(xd+8)+'" y="'+(cy+4)+'" font-size="11.5" fill="#0F172A" font-weight="700">D = '+nf(D,4)+' m</text>'+
    '<text x="'+(xd+8)+'" y="'+(cy+19)+'" font-size="10.5" fill="#64748B">ø '+c.Dfr+'"</text>';
  if(isFinite(c.Yn)){var x2=cx+R*0.35,yn2=ytop(c.Yn);s+='<line x1="'+x2+'" x2="'+x2+'" y1="'+yn2+'" y2="'+(cy+R)+'" stroke="#0F172A" marker-start="url(#ihsr-ar)" marker-end="url(#ihsr-ar)"/>'+
    '<text x="'+(x2+6)+'" y="'+((yn2+cy+R)/2+4)+'" font-size="11.5" fill="#0F172A" font-weight="700">Yn = '+nf(c.Yn,4)+' m</text>';
    // ángulo θn
    var a=c.thn/2,px=cx+R*Math.sin(a),py=cy+R*Math.cos(a),qx=cx-R*Math.sin(a);
    if(c.Yn<D*0.98)s+='<line x1="'+cx+'" y1="'+cy+'" x2="'+px+'" y2="'+py+'" stroke="#475569" stroke-dasharray="2 3"/><line x1="'+cx+'" y1="'+cy+'" x2="'+qx+'" y2="'+py+'" stroke="#475569" stroke-dasharray="2 3"/>'+
      '<text x="'+cx+'" y="'+(cy-6)+'" text-anchor="middle" font-size="10.5" fill="#475569" dy="26">θn = '+nf(c.thn*180/Math.PI,1)+'°</text>';}
  s+='<circle cx="'+cx+'" cy="'+cy+'" r="2.5" fill="#475569"/>';
  s+='<text x="'+cx+'" y="'+(H-10)+'" text-anchor="middle" font-size="10.5" fill="#64748B">Sección transversal · '+(isFinite(c.Yn)?'Yn/D = '+nf(c.Yn/D*100,1)+' %':'tubo a presión')+'</text>';
  return s+'</svg>';}

/* Perfil del tramo: terreno, batea, lámina y profundidades (escala vertical ampliada) */
function svgRedTramo_IHSR(c){
  var W=600,H=300,x0=95,x1=490,zs=[c.zTi,c.zTf,c.zi,c.zf].filter(isFinite);if(zs.length<4)return "";
  var zmax=Math.max.apply(null,zs)+0.25,zmin=Math.min.apply(null,zs)-c.D-0.25,y=function(z){return 40+(zmax-z)/(zmax-zmin)*190;};
  var t=c.D*(190/(zmax-zmin)),yn=isFinite(c.Yn)?c.Yn*(190/(zmax-zmin)):0;
  var s='<svg viewBox="0 0 '+W+' '+H+'" class="ihsr-svg" style="max-width:600px"><defs><pattern id="ihsr-ter" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="#A16207" stroke-width="1"/></pattern></defs>';
  s+='<path d="M'+x0+' '+y(c.zTi)+'L'+x1+' '+y(c.zTf)+'L'+x1+' '+(y(c.zTf)+10)+'L'+x0+' '+(y(c.zTi)+10)+'z" fill="url(#ihsr-ter)" opacity=".7"/><line x1="'+x0+'" y1="'+y(c.zTi)+'" x2="'+x1+'" y2="'+y(c.zTf)+'" stroke="#854D0E" stroke-width="2"/>';
  s+='<path d="M'+x0+' '+y(c.zi)+'L'+x1+' '+y(c.zf)+'L'+x1+' '+(y(c.zf)-t)+'L'+x0+' '+(y(c.zi)-t)+'z" fill="#F1F5F9" stroke="#475569" stroke-width="1.5"/>';
  if(yn)s+='<path d="M'+x0+' '+y(c.zi)+'L'+x1+' '+y(c.zf)+'L'+x1+' '+(y(c.zf)-yn)+'L'+x0+' '+(y(c.zi)-yn)+'z" fill="#93C5FD" opacity=".85"/>';
  [[x0,c.zTi,c.zi,c.dTi,"end",-8,c.ini],[x1,c.zTf,c.zf,c.dTf,"start",8,c.fin]].forEach(function(p){
    s+='<line x1="'+p[0]+'" x2="'+p[0]+'" y1="'+y(p[1])+'" y2="'+y(p[2])+'" stroke="#334155" stroke-dasharray="4 3"/>'+
      '<text x="'+(p[0]+p[5])+'" y="'+(y(p[1])-6)+'" text-anchor="'+p[4]+'" font-size="10.5" fill="#854D0E">T '+nf(p[1],2)+'</text>'+
      '<text x="'+(p[0]+p[5])+'" y="'+(y(p[2])+14)+'" text-anchor="'+p[4]+'" font-size="10.5" fill="#1D4ED8" font-weight="700">B '+nf(p[2],3)+'</text>'+
      '<text x="'+(p[0]+p[5])+'" y="'+((y(p[1])+y(p[2]))/2+4)+'" text-anchor="'+p[4]+'" font-size="10.5" fill="#334155">h = '+nf(p[3],2)+' m</text>'+
      '<text x="'+p[0]+'" y="26" text-anchor="middle" font-size="12" font-weight="800" fill="#0F172A">'+esc(p[6])+'</text>';});
  var ym=(y(c.zi)+y(c.zf))/2-t-14;
  s+='<text x="'+((x0+x1)/2)+'" y="'+ym+'" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0F172A">ø '+c.Dfr+'" · S = '+nf(c.S*100,2)+' % · Q = '+nf(c.Q,3)+' L/s</text>';
  s+='<line x1="'+x0+'" x2="'+x1+'" y1="262" y2="262" stroke="#334155" marker-start="url(#ihsr-ar)" marker-end="url(#ihsr-ar)"/><text x="'+((x0+x1)/2)+'" y="256" text-anchor="middle" font-size="11.5" font-weight="700">L = '+nf(c.L,2)+' m</text>';
  s+='<text x="'+((x0+x1)/2)+'" y="288" text-anchor="middle" font-size="10" fill="#64748B">T: cota del terreno · B: cota de batea · h: profundidad a batea · escala vertical ampliada</text>';
  return s+'</svg>';}

function ihsRMemoria(c,D){
  var g=function(v){return nf(v*180/Math.PI,2);},n=D.n;
  var t='<table class="res-table"><thead><tr><th></th><th>VARIABLE</th><th>VALOR</th><th>UNIDAD</th></tr></thead><tbody>';
  t+=seccion("TRAMO "+(c.i+1)+" · "+esc(c.ini)+" – "+esc(c.fin)+" · RAMAL "+esc(c.ramal));
  t+=fila("Longitud (L)",c.L,"m",2,c.Lorigen==="coordenadas"?"L = √(ΔX² + ΔY²)":"<i>Dato de entrada</i>",c.Lorigen==="coordenadas"?"Distancia entre las coordenadas de los nodos":"—",c.Lorigen==="coordenadas"?"Calculada con las coordenadas.":"Ingresada en la tabla de tramos.");
  t+=fila("Pendiente del terreno",c.Sterr*100,"%",3,"S<sub>t</sub> = (cota terreno inicial − cota terreno final) / L","("+nf(c.zTi,2)+" − "+nf(c.zTf,2)+") / "+nf(c.L,2)+" × 100","Positiva cuando el terreno baja en el sentido del flujo.");
  t+=fila("Cota de batea inicial",c.zi,"m",3,c.ziOrigen==="trampa"?"z<sub>i</sub> = cota terreno − profundidad de salida de la trampa":c.ziOrigen==="llegada"?"z<sub>i</sub> = menor cota de batea de los tramos que llegan":"<i>Dato de entrada</i>",c.ziOrigen==="trampa"?nf(c.zTi,2)+" − "+nf(c.zTi-c.zi,2):"—","Profundidad de la batea bajo el terreno: "+nf(c.dTi,2)+" m.");
  t+=fila("Cota de batea final",c.zf,"m",3,c.zfOrigen==="profundidad"?"z<sub>f</sub> = cota terreno final − profundidad final":"<i>Dato de entrada</i>",c.zfOrigen==="profundidad"?nf(c.zTf,2)+" − "+nf(c.zTf-c.zf,2):"—","Profundidad de la batea bajo el terreno: "+nf(c.dTf,2)+" m.");
  t+=fila("Pendiente de la tubería (S)",c.S*100,"%",3,"S = (z<sub>i</sub> − z<sub>f</sub>) / L","("+nf(c.zi,3)+" − "+nf(c.zf,3)+") / "+nf(c.L,2)+" × 100","",c.S>0?"":"La tubería no desciende.");
  t+=seccion("CAUDAL Y DIÁMETRO");
  t+=fila("Unidades de descarga (UD)",c.UD,"UD",0,c.UDorigen==="vivienda"?"UD = UD de la vivienda tipo":c.UDorigen==="acumulada"?"UD = Σ UD de los tramos que llegan":"<i>Dato de entrada</i>",c.UDorigen==="vivienda"?nf(D.UDviv,0):"—",c.UDorigen==="acumulada"?"Acumulación automática hacia aguas abajo.":"");
  t+=fila("Caudal máximo probable (Q)",c.Q,"L/s",4,"Q = 0,1163 · UD<sup>0,6875</sup>","0,1163 × "+nf(c.UD,0)+"<sup>0,6875</sup>","Se redondea hacia arriba a cuatro decimales, como en la hoja de referencia.");
  t+=fila("Diámetro mínimo",c.Dmin,"pulg",3,"D = √(4Q / (π · V)) / 0,0254","√(4 × "+nf(c.Q/1000,6)+" / (π × "+nf(D.Vd,2)+")) / 0,0254","V = velocidad de diseño de Términos de referencia.");
  t+=fila("Diámetro nominal",c.Dfr+'"',"",0,c.DnOrigen==="adoptado"?"<i>Dato de entrada</i>":"Menor nominal ≥ diámetro mínimo y ≥ diámetro de los tramos que llegan",c.DnOrigen==="continuidad"?"Se conserva el diámetro de llegada ("+DP_IHSR.fracc(c.Dllega)+"\")":"—","Lista PAVCO.");
  t+=fila("Diámetro interior (D)",c.D,"m",5,"Lista PAVCO para "+c.Dfr+"\"","—","Datos preliminares.");
  t+=seccion("TUBO LLENO");
  t+=fila("Velocidad a tubo lleno",c.Vll,"m/s",3,"V = (1/n) · (D/4)<sup>2/3</sup> · S<sup>1/2</sup>","(1/"+nf(n,4)+") × ("+nf(c.D,5)+"/4)<sup>2/3</sup> × "+nf(c.S,5)+"<sup>1/2</sup>","Manning con el material de Términos de referencia.");
  t+=fila("Caudal a tubo lleno",c.Qll,"L/s",3,"Q = V · π · D² / 4",nf(c.Vll,3)+" × π × "+nf(c.D,5)+"² / 4 × 1000","");
  t+=seccion("FLUJO CRÍTICO");
  t+=fila("Ángulo central (θc)",c.thc*180/Math.PI,"°",2,"Q = √(g · A³ / T) con A = (D²/8)(θ − sen θ) y T = D · sen(θ/2)","θ resuelto por bisección = "+nf(c.thc,4)+" rad","En la hoja se itera a mano (hoja ITERACIONES).");
  t+=fila("Área de flujo crítico",c.Ac,"m²",6,"A = (D²/8)(θ − sen θ)","("+nf(c.D,5)+"²/8)("+nf(c.thc,4)+" − sen "+nf(c.thc,4)+")","");
  t+=fila("Ancho superficial (T)",c.Tc,"m",5,"T = D · sen(θ/2)",nf(c.D,5)+" × sen("+nf(c.thc/2,4)+")","");
  t+=fila("Lámina de flujo crítico (Yc)",c.Yc,"m",4,"Yc = (D/2)(1 − cos(θ/2))","("+nf(c.D,5)+"/2)(1 − cos "+nf(c.thc/2,4)+")","");
  if(c.Yn!==undefined){
    t+=seccion("FLUJO UNIFORME");
    t+=fila("Ángulo central (θn)",c.thn*180/Math.PI,"°",2,"Q = (1/n) · A · R<sup>2/3</sup> · S<sup>1/2</sup> con P = D·θ/2","θ resuelto por bisección = "+nf(c.thn,4)+" rad","");
    t+=fila("Área de flujo",c.An,"m²",6,"A = (D²/8)(θ − sen θ)","("+nf(c.D,5)+"²/8)("+nf(c.thn,4)+" − sen "+nf(c.thn,4)+")","");
    t+=fila("Perímetro mojado",c.Pn,"m",5,"P = D · θ / 2",nf(c.D,5)+" × "+nf(c.thn,4)+" / 2","");
    t+=fila("Radio hidráulico",c.Rhn,"m",5,"R = A / P",nf(c.An,6)+" / "+nf(c.Pn,5),"");
    t+=fila("Lámina de flujo uniforme (Yn)",c.Yn,"m",4,"Yn = (D/2)(1 − cos(θ/2))","("+nf(c.D,5)+"/2)(1 − cos "+nf(c.thn/2,4)+")","",c.Yn>c.Y75+1e-9?"Supera 0,75·D.":"");
    t+=fila("Velocidad real",c.Vn,"m/s",3,"V = Q / A",nf(c.Q/1000,6)+" / "+nf(c.An,6),"");
    t+=fila("Número de Froude",c.Fr,"",2,"Fr = V / √(g · A / T)","—","Régimen "+(c.regimen||"").toLowerCase()+": Yn "+(c.Yn<c.Yc?"<":">")+" Yc.");
    t+=fila("0,75 · D",c.Y75,"m",4,"0,75 · D","0,75 × "+nf(c.D,5),"Lámina máxima admisible.");
    t+=fila("VERIFICACIÓN",c.Yn<=c.Y75+1e-9?"Yn ≤ 0,75·D — CUMPLE":"Yn > 0,75·D — NO CUMPLE","",0,"Yn ≤ 0,75 · D",nf(c.Yn,4)+" ≤ "+nf(c.Y75,4),"","","final");}
  else t+=seccion("FLUJO UNIFORME: EL CAUDAL SUPERA LA CAPACIDAD DE LA TUBERÍA");
  return t+'</tbody></table>';}

function pintarHidraulica_IHSR(){
  var id="hidraulica_residual_IHS",D=ihsRTodo(),gris='<span style="color:var(--gris)">—</span>';
  var h='<div class="titulo"><h1>CÁLCULO HIDRÁULICO DE LA RED DE DESAGÜES</h1><p>Caudal máximo probable por unidades de descarga, diámetro de cada tramo, tubo lleno y láminas de flujo crítico y uniforme en tubería parcialmente llena, con la verificación Yn ≤ 0,75·D.</p></div>'+ihsRPasos(id)+CONV;
  if(!D.ok||!D.tramos.length){h+=ihsRBloqueo(D);gid("pane-"+id).innerHTML=h;return;}
  var T=D.tramos,cumple=T.filter(function(c){return c.Yn<=c.Y75+1e-9;}).length,sup=T.filter(function(c){return c.regimen==="Supercrítico";}).length,Qmax=Math.max.apply(null,T.map(function(c){return c.Q||0;}));
  h+=rsKpis([{t:"Tramos que cumplen Yn ≤ 0,75·D",v:nf(cumple,0)+" / "+nf(T.length,0),u:"",s:cumple===T.length?"Toda la red cumple":(T.length-cumple)+" por revisar"},
    {t:"Caudal en la entrega final",v:nf(Qmax,3),u:"L/s",s:nf(Math.max.apply(null,T.map(function(c){return c.UD||0;})),0)+" UD"},
    {t:"Régimen supercrítico",v:nf(sup,0),u:"tramos",s:nf(T.length-sup,0)+" subcríticos"},
    {t:"Material",v:nf(D.n,4),u:"n",s:esc(PRO.ihsRMat||"")}]);
  h+=ihsRResumenAvisos(D.av);
  var sel=Math.min(Math.max(1,Math.round(Number(PRO.ihsRTramoMemo)||1)),T.length);
  h+='<div class="card"><div class="card-title">Resultados por tramo</div><div class="card-sub">Haga clic en una fila para ver su memoria de cálculo abajo. Use “CSV” para llevar la tabla a Excel.</div>'+
    '<div class="ihsr-filtros">'+ihsRSelRamal("pintarHidraulica_IHSR")+'<span style="flex:1"></span>'+ihsRBotonCSV("ihsRCSV()")+'</div>'+
    '<div class="rs-tscroll libre ihsr-scroll"><table class="rs-table"><thead><tr><th>#</th><th>Ramal</th><th>Tramo</th><th>L<small>(m)</small></th><th>S<small>(%)</small></th><th>UD</th><th>Q<small>(L/s)</small></th><th>ø mín<small>(pulg)</small></th><th>ø nom.<small>(pulg)</small></th><th>ø int.<small>(m)</small></th><th>V lleno<small>(m/s)</small></th><th>θc<small>(°)</small></th><th>Yc<small>(m)</small></th><th>θn<small>(°)</small></th><th>Yn<small>(m)</small></th><th>0,75·D<small>(m)</small></th><th>V real<small>(m/s)</small></th><th>Régimen</th><th>Yn ≤ 0,75·D</th></tr></thead><tbody>';
  T.forEach(function(c){if(!ihsRPasaRamal(c))return;var ok=c.Yn<=c.Y75+1e-9;
    h+='<tr style="cursor:pointer'+(c.i+1===sel?';background:var(--verde-muy-claro)':'')+'" onclick="PRO.ihsRTramoMemo='+(c.i+1)+';guardarPro();pintarHidraulica_IHSR();var m=gid(\'ihsr-memo\');if(m)m.scrollIntoView({behavior:\'smooth\'})"><td>'+(c.i+1)+'</td><td>'+esc(c.ramal)+'</td><td><b>'+esc(c.ini)+' – '+esc(c.fin)+'</b></td><td>'+rsF(c.L,2)+'</td><td>'+rsF(c.S*100,2)+'</td><td>'+rsF(c.UD,0)+'</td><td>'+rsF(c.Q,4)+'</td><td>'+rsF(c.Dmin,2)+'</td><td><b style="color:'+ihsRCol(c.Dn)+'">'+c.Dfr+'"</b></td><td>'+rsF(c.D,5)+'</td><td>'+rsF(c.Vll,3)+'</td>'+
      '<td>'+rsF(c.thc*180/Math.PI,2)+'</td><td>'+rsF(c.Yc,4)+'</td><td>'+(c.thn?rsF(c.thn*180/Math.PI,2):gris)+'</td><td>'+(c.Yn!==undefined?rsF(c.Yn,4):gris)+'</td><td>'+rsF(c.Y75,4)+'</td><td>'+(c.Vn?rsF(c.Vn,3):gris)+'</td><td>'+esc(c.regimen||"—")+'</td><td class="'+(ok?'ihsr-ok':'ihsr-mal')+'">'+(ok?'✔ Cumple':'✘ No cumple')+'</td></tr>';});
  h+='</tbody></table></div></div>';
  var c=T[sel-1];
  h+='<div class="card"><div class="card-title">Esquemas del tramo '+(c.i+1)+' · '+esc(c.ini)+' → '+esc(c.fin)+'</div><div class="card-sub">Sección transversal con la lámina de flujo uniforme (azul), la lámina crítica y el límite 0,75·D; perfil del tramo con cotas de terreno, batea y profundidad. Esquemas, no a escala.</div>'+
    '<div class="ihsr-esq"><div>'+svgRedSeccion_IHSR(c)+'</div><div>'+svgRedTramo_IHSR(c)+'</div></div></div>';
  h+='<div class="card" id="ihsr-memo"><div class="card-title">Memoria de cálculo del tramo</div><div class="card-sub">Haga clic en cualquier fila para ver la fórmula, el reemplazo numérico y el origen del dato.</div>'+
    '<div class="row"><div class="campo rs-selanio"><label>Tramo que se detalla</label><select onchange="PRO.ihsRTramoMemo=Number(this.value);guardarPro();pintarHidraulica_IHSR()">'+T.map(function(x){return '<option value="'+(x.i+1)+'"'+(x.i+1===sel?' selected':'')+'>Tramo '+(x.i+1)+': '+esc(x.ini)+' – '+esc(x.fin)+' (ramal '+esc(x.ramal)+')</option>';}).join("")+'</select></div></div>'+
    ihsRMemoria(c,D)+'<div class="acciones"><button class="btn-sec" onclick="abrirTodo(\'pane-'+id+'\',true)">VER TODA LA MEMORIA DE CÁLCULO</button><button class="btn-sec" onclick="abrirTodo(\'pane-'+id+'\',false)">CONTRAER TODO</button><button class="btn-revision" onclick="revisionResidual_IHS()">REVISIÓN DE ERRORES</button></div></div>';
  gid("pane-"+id).innerHTML=h;}

MODULOS.push({
  id:"hidraulica_residual_IHS",
  titulo:"Cálculo hidráulico",
  descripcion:"Caudal por unidades de descarga, diámetros, tubo lleno y láminas de flujo crítico y uniforme de cada tramo.",
  grupo:"aguaresidual", orden:24, icono:"hidr_IHS",
  iconoSvg:"<circle cx=\"12\" cy=\"12\" r=\"8\"/><path d=\"M4.5 14.5c2.5-1.5 5-1.5 7.5 0s5 1.5 7.5 0\"/>",
  valores:{ihsRTramoMemo:1},
  indicador:true, imprimible:true,
  normalizar:function(PRO){},
  completo:function(PRO){var D=ihsRTodo();return D.ok&&D.tramos.length>0;},
  pintar:pintarHidraulica_IHSR, recalcular:pintarHidraulica_IHSR
});
