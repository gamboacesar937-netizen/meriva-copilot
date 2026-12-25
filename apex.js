'use strict';
(()=>{
const T=(id,t)=>$(id).textContent=t, fmt=n=>Number(n).toLocaleString('es-MX',{minimumFractionDigits:1,maximumFractionDigits:1}), id=()=>crypto.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2), date=()=>new Date().toLocaleString('es-MX');
const safeList=k=>Array.isArray(s[k])?s[k]:(s[k]=[]);
const hms=sec=>{const m=Math.floor(Math.max(0,sec)/60);return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
function theme(){document.body.dataset.theme=['amber','ice','red','neon','classic','forest'].includes(s.apexTheme)?s.apexTheme:'amber'; T('apexTheme',({amber:'Ámbar',ice:'Hielo',red:'Sport',neon:'Neural',classic:'Clásico',forest:'Táctico'})[document.body.dataset.theme]);draw()}
window.apexApplyTheme=theme;
$('apexTheme').onclick=()=>{const modes=['amber','ice','red','neon','classic','forest'];s.apexTheme=modes[(modes.indexOf(s.apexTheme)+1)%modes.length];save();theme()};
$('apexFullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else T('status','Pantalla completa no disponible. Instala la PWA.')}catch{T('status','Pantalla completa no disponible en este navegador.')}};
const canvas=$('meriva3d'),ctx=canvas.getContext('2d');
const colors={silver:'#b1c1ce',black:'#39434e',blue:'#3679ab',red:'#b54b43',white:'#e1e6e5'};
let yaw=.72,drag=null;
function draw(){
 if(!ctx)return;
 const W=canvas.width,H=canvas.height;ctx.clearRect(0,0,W,H);
 const cy=Math.cos(yaw), sy=Math.sin(yaw), pitch=.31,cp=Math.cos(pitch),sp=Math.sin(pitch);
 const project=p=>{const x=p[0]*cy-p[1]*sy,d=p[0]*sy+p[1]*cy,z=p[2]-.75;const depth=d*cp-z*sp;const k=143/(1+depth*.06);return {x:W/2+x*k,y:H*.51-(z*cp+d*sp)*k,depth}};
 function path(points,fill,stroke,width=1){ctx.beginPath();points.forEach((p,i)=>{const q=project(p);i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y)});ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}}
 // Ground plane with subtle scale grid; no measurement claim.
 ctx.save();ctx.globalAlpha=.22;for(let a=-3;a<=3;a+=.5){let p=project([a,-2.1,.015]),q=project([a,2.1,.015]);ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.strokeStyle='#66778b';ctx.stroke();p=project([-3,a,.015]);q=project([3,a,.015]);ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke()}ctx.restore();
 path([[-1.9,-.77,.02],[1.9,-.77,.02],[1.9,.77,.02],[-1.9,.77,.02]],'#0006');
 const faces=[];let paint=colors[s.modelColor]||colors.silver;
 const shade=(hex,m)=>'#'+[1,3,5].map(k=>Math.round(Math.min(255,parseInt(hex.slice(k,k+2),16)*m)).toString(16).padStart(2,'0')).join('');
 const face=(p,c,edge='#0b1118aa')=>faces.push({p,c,edge,depth:p.reduce((sum,q)=>sum+project(q).depth,0)/p.length});
 // x = longitudinal axis; negative x front. Sculpted body and tall MPV cabin.
 // Rounded body cross-sections with open wheel wells.
 const sections=[[-1.99,.60,.29,.66],[-1.78,.76,.25,.84],[-1.61,.79,.27,.87],
 [-1.54,.79,.42,.89],[-1.45,.79,.53,.90],[-1.33,.79,.64,.90],[-1.23,.79,.66,.91],
 [-1.11,.79,.63,.91],[-.99,.79,.50,.92],[-.91,.79,.31,.92],[-.78,.79,.25,.92],
 [.86,.79,.25,.93],[.93,.79,.37,.93],[1.03,.79,.55,.94],[1.15,.79,.65,.94],
 [1.25,.79,.67,.94],[1.36,.78,.63,.93],[1.48,.77,.51,.92],[1.57,.76,.35,.91],
 [1.72,.74,.27,.88],[1.94,.62,.34,.76]];
 const ring=([x,w,b,t])=>[[x,-w*.82,b],[x,-w,Math.min(t-.15,b+.13)],[x,-w,t-.08],[x,-w*.84,t],[x,w*.84,t],[x,w,t-.08],[x,w,Math.min(t-.15,b+.13)],[x,w*.82,b]];
 function shell(rings,palette){for(let i=0;i<rings.length-1;i++)for(let j=0;j<rings[i].length;j++){let k=(j+1)%rings[i].length;face([rings[i][j],rings[i+1][j],rings[i+1][k],rings[i][k]],palette[j%palette.length],'#0d172d32')}face(rings[0],shade(paint,.8));face(rings.at(-1),shade(paint,.7))}
 shell(sections.map(ring),[shade(paint,.57),shade(paint,.79),shade(paint,1.04),shade(paint,1.15),shade(paint,.95),shade(paint,.74),shade(paint,.52),shade(paint,.45)]);
 const cabin=[[-1.32,.65,.91,.98],[-.64,.59,.94,1.54],[-.03,.61,.94,1.61],[.73,.61,.94,1.60],[1.38,.56,.94,1.49],[1.73,.59,.86,1.05]];
 const mix=(a,b,t)=>a+(b-a)*t;
 for(let i=0;i<cabin.length-1;i++){
  let [x,w,b,t]=cabin[i],[X,W2,B,T2]=cabin[i+1];
  const top=(r,k)=>[mix(x,X,r),mix(-mix(w,W2,r),mix(w,W2,r),k),mix(t,T2,r)];
  const rect=(u0,u1,v0,v1,fn,c,edge)=>face([fn(u0,v0),fn(u1,v0),fn(u1,v1),fn(u0,v1)],c,edge);
  const glass=i===0||i===cabin.length-2;
  if(glass){rect(.07,.93,.06,.94,top,'#243c51','#607286');rect(0,.07,0,1,top,shade(paint,1.1));rect(.93,1,0,1,top,shade(paint,1.1));rect(.07,.93,0,.06,top,paint);rect(.07,.93,.94,1,top,paint)}
  else rect(0,1,0,1,top,shade(paint,1.18),'#20313b44');
  for(const side of [-1,1]){
    const pt=(r,v)=>[mix(x,X,r),side*(mix(w+.118,W2+.118,r)-.118*v),mix(b,B,r)+(mix(t,T2,r)-mix(b,B,r))*v];
    if(glass){rect(0,1,0,1,pt,shade(paint,.86),'#20313b66');continue}
    // Split surface into pillars and window instead of overlapping polygons.
    rect(0,.045,0,1,pt,shade(paint,.88));rect(.955,1,0,1,pt,shade(paint,.88));
    rect(.045,.955,0,.14,pt,shade(paint,1.02));rect(.045,.955,.92,1,pt,shade(paint,1.12));
    rect(.045,.955,.14,.92,pt,'#23384e','#52697d');
  }
 }
 // Front and rear facias, headlights, bumper lines.
 face([[-2.005,-.43,.55],[-2.005,.43,.55],[-1.995,.43,.69],[-1.995,-.43,.69]],'#16212b');
 face([[-2.01,-.32,.60],[-2.01,.32,.60],[-2.01,.32,.63],[-2.01,-.32,.63]],'#a7b7c5');
 for(const side of [-1,1]){
  face([[-1.995,side*.45,.64],[-1.98,side*.66,.59],[-1.8,side*.73,.79],[-1.86,side*.45,.80]],'#e9eff3','#879eac');
  face([[1.955,side*.46,.49],[1.94,side*.65,.48],[1.80,side*.69,.86],[1.84,side*.48,.87]],'#a73339','#de6260');
  // mirrors, door handles and seams on both sides
  face([[-.83,side*.72,.99],[-.61,side*.72,1.01],[-.59,side*.99,1.04],[-.8,side*.98,1.03]],shade(paint,1.04));
  for(const x of [-.23,.83])face([[x,side*.798,.80],[x+.17,side*.798,.80],[x+.17,side*.80,.84],[x,side*.80,.84]],'#25303a');
 }
 // Cylinder wheels, separate rim discs and hub details.
 for(const x of [-1.23,1.25])for(const side of [-1,1]){
  const slices=24,y0=side*.61,y1=side*.84,r=.36,z=.36;
  const rp=(a,y,r)=>[x+Math.cos(a)*r,y,z+Math.sin(a)*r];
  for(let i=0;i<slices;i++){const a=i*2*Math.PI/slices,b=(i+1)*2*Math.PI/slices;face([rp(a,y0,r),rp(b,y0,r),rp(b,y1,r),rp(a,y1,r)],i%3===0?'#252a30':'#1e2328','#1b1e23');face([[x,y1,z],rp(a,y1,r),rp(b,y1,r)],'#252a31');face([[x,y1+side*.008,z],rp(a,y1+side*.008,.226),rp(b,y1+side*.008,.226)],'#73808c')}
  for(let i=0;i<5;i++){const a=i*2*Math.PI/5,y=y1+side*.015;face([rp(a-.13,y,.075),rp(a-.1,y,.21),rp(a+.1,y,.21),rp(a+.13,y,.075)],'#d8e0e5','#8d9ba6')}
 }
 faces.sort((a,b)=>b.depth-a.depth);for(const f of faces)path(f.p,f.c,f.edge,.75);
}
$('modelColor').value=colors[s.modelColor]?s.modelColor:'silver';$('modelColor').onchange=()=>{s.modelColor=$('modelColor').value;save();draw()};
$('modelRotate').onclick=()=>{yaw+=Math.PI/4;draw()};
canvas.addEventListener('pointerdown',e=>{drag=e.clientX;canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(drag!==null){yaw+=(e.clientX-drag)*.012;drag=e.clientX;draw()}});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,()=>drag=null);
const guides={
 obd:['Comunicación OBD no resuelta',['Verifica fusibles relacionados con ECU y diagnóstico según el diagrama exacto del vehículo.','Con contacto puesto, registra alimentación y tierras con el multímetro sin puentear pines.','Identifica el protocolo y prueba un escáner compatible con la ECU; si no comunica, pide revisión del cableado y línea de datos.'],'La alimentación presente no confirma una línea de comunicación funcional.'],
 smoke:['Humo breve en arranque',['Observa color, duración, olor y si desaparece por completo al calentarse.','Registra nivel de aceite y refrigerante en frío, en terreno nivelado, durante varios días.','Si se repite humo azul o baja aceite, revisa ventilación del cárter y consulta compresión/retención de válvulas con un mecánico.'],'Si el humo persiste, hay pérdida de fluidos o se enciende una alerta roja, detén el uso y solicita revisión.'],
 fuel:['Posible fuga de combustible',['No fumes, no enciendas el motor ni intentes llenar si hay olor fuerte o derrame.','Evita manipular conexiones con gasolina presente. Solicita inspección del cuello, tanque, sellos y ventilación.','Reanuda uso únicamente después de revisar y reparar el origen de la fuga.'],'Riesgo de incendio. No sobrellenes ni pruebes la fuga cargando combustible.'],
 temp:['Sistema de enfriamiento',['Si sube la temperatura o aparece aviso rojo, detente y apaga el motor en lugar seguro.','No abras el tapón con el sistema caliente. Comprueba nivel cuando esté totalmente frío.','Pide revisión del electroventilador, fugas, termostato y circulación si se repite.'],'No hay lectura de temperatura del motor en COPILOT sin OBD.'],
 idle:['Ralentí irregular',['Registra si ocurre frío o caliente y si hay testigo MIL.','Comprueba visualmente conectores, cables de bujías y admisión con motor apagado.','Si persiste, solicita diagnóstico de encendido, admisión y combustible. No cambies piezas al azar.'],'No manipules cables de encendido con el motor en marcha.'],
 ac:['Aire acondicionado',['El historial reporta fuga en el compresor y bypass temporal.','Confirma visualmente el estado de las conexiones sin abrir el circuito.','Antes de cargar refrigerante, identifica y corrige fugas con equipos y procedimiento adecuados.'],'No fuerces la alimentación del compresor ni liberes refrigerante.'],
 lambda:['Emisiones y lambda',['El valor reportado fue 1.05 y el sensor superior se sustituyó; el resultado final no está confirmado.','Verifica admisión, escape y condición del motor mediante pruebas apropiadas.','Repite medición de emisiones con equipo adecuado después de corregir la causa.'],'Un valor aislado no justifica sustituir sensores adicionales.']
};
function guide(){const g=guides[$('diagSymptom').value]||guides.obd;const head=document.createElement('h3');head.textContent=g[0];const list=document.createElement('ol');g[1].forEach(t=>{const li=document.createElement('li');li.textContent=t;list.append(li)});const warn=document.createElement('p');warn.className='warning';warn.textContent=g[2];$('diagGuide').replaceChildren(head,list,warn)}
$('diagSymptom').onchange=guide;
$('saveGuide').onclick=()=>{if(sim){T('saveGuide','Sal de simulación');return}const g=guides[$('diagSymptom').value]||guides.obd;$('diagType').value='Otro';$('diagText').value=('Hipótesis (sin confirmar): '+g[0]+'. '+g[1].join(' ')).slice(0,500);page('garage');$('diagText').focus()};
const typeNames={battery:'Voltaje de batería',rpm:'Revoluciones',temp:'Temperatura de motor',oil:'Nivel de aceite'};
function entryRow(title,details,onDelete){const row=document.createElement('div'),d=document.createElement('div'),b=document.createElement('b'),sm=document.createElement('small'),btn=document.createElement('button');row.className='apex-entry';b.textContent=title;sm.textContent=details;btn.textContent='Borrar';btn.onclick=onDelete;d.append(b,sm);row.append(d,btn);return row}
function empty(t){let d=document.createElement('div');d.className='apex-empty';d.textContent=t;return d}
function erase(key,id,render){if(sim)return;if(!confirm('¿Eliminar este registro local?'))return;s[key]=safeList(key).filter(x=>x.id!==id);save();render()}
function renderMeasures(){const a=safeList('apexMeasurements');$('measureList').replaceChildren(...(a.length?a.slice().reverse().map(e=>entryRow((typeNames[e.type]||e.type)+' · '+e.value,e.date+' · '+e.note,()=>erase('apexMeasurements',e.id,renderMeasures))):[empty('No hay mediciones manuales guardadas.')]))}
$('measureAdd').onclick=()=>{if(sim){T('measureStatus','Sal de la simulación.');return}const type=$('measureType').value,value=$('measureValue').value.trim(),note=$('measureNote').value.trim(),n=Number(value),bounds={battery:[0,30],rpm:[0,10000],temp:[-40,180]};if(!value||!note||type!=='oil'&&(!Number.isFinite(n)||n<bounds[type][0]||n>bounds[type][1])){T('measureStatus','Escribe una medición válida y la condición de prueba.');return}safeList('apexMeasurements').push({id:id(),date:date(),type,value,note});T('measureStatus',save()?'Medición guardada.':'Error de almacenamiento.');$('measureValue').value='';$('measureNote').value='';renderMeasures()};
function renderServices(){const a=safeList('apexServices');$('serviceList').replaceChildren(...(a.length?a.map(e=>{let next=e.odo+e.interval,remain=next-s.carOdo;return entryRow(e.name+' · '+(remain<=0?'Vencido según odómetro':remain.toLocaleString('es-MX')+' km restantes'),'Próximo: '+next.toLocaleString('es-MX')+' km · Intervalo elegido: '+e.interval+' km',()=>erase('apexServices',e.id,renderServices))}):[empty('Añade los servicios que quieras monitorear.')]))}
$('serviceAdd').onclick=()=>{if(sim){T('serviceStatus','Sal de la simulación.');return}let name=$('serviceName').value.trim(),odo=num('serviceOdo',0,9999999),interval=num('serviceInterval',1,999999);if(!name||odo===null||interval===null||!Number.isInteger(odo)||!Number.isInteger(interval)||odo>s.carOdo){T('serviceStatus','Introduce nombre, kilómetros enteros e intervalo; el último servicio no puede superar el odómetro.');return}safeList('apexServices').push({id:id(),date:date(),name,odo,interval});T('serviceStatus',save()?'Recordatorio guardado.':'Error de almacenamiento.');$('serviceName').value='';$('serviceOdo').value='';$('serviceInterval').value='';renderServices()};
const oldOdo=$('saveOdo').onclick;$('saveOdo').onclick=()=>{oldOdo();renderServices()};
let session=s.apexActiveTrip&&Number.isFinite(s.apexActiveTrip.start)&&Number.isFinite(s.apexActiveTrip.startKm)&&s.apexActiveTrip.start>=0&&s.apexActiveTrip.start<=Date.now()+60000&&s.apexActiveTrip.startKm>=0&&s.apexActiveTrip.startKm<=s.km?s.apexActiveTrip:null;
if(session)T('sessionMessage','Trayecto recuperado. Reactiva GPS para continuar o guárdalo. Solo suma distancia registrada.');
function renderTrips(){const a=safeList('apexTrips');T('tripsTotal',fmt(a.reduce((sum,e)=>sum+e.km,0))+' km');T('tripsCount',a.length);$('tripsList').replaceChildren(...(a.length?a.slice().reverse().map(e=>entryRow(fmt(e.km)+' km · '+hms(e.seconds),e.date+' · distancia GPS',()=>erase('apexTrips',e.id,renderTrips))):[empty('Aún no hay trayectos registrados.')]))}
function refreshSession(){const invalid=session&&(sim||s.km<session.startKm);if(invalid){session=null;s.apexActiveTrip=null;save();T('sessionMessage','Registro cancelado por simulación o reinicio del recorrido.')}
 const active=!!session;T('sessionBadge',active?(watch!==null?'Registrando':'En pausa'):'Sin registro');T('sessionKm',active?fmt(Math.max(0,s.km-session.startKm))+' km':'0.0 km');T('sessionTime',active?hms((Date.now()-session.start)/1000):'00:00');$('sessionStart').disabled=active||!!sim||watch===null;$('sessionEnd').disabled=!active||!!sim}
$('sessionStart').onclick=()=>{if(sim||watch===null||session)return;session={start:Date.now(),startKm:s.km};s.apexActiveTrip=session;save();T('sessionMessage','Registro activo · mantén GPS encendido y la app visible. Guarda antes de cerrar.');refreshSession()};
$('sessionEnd').onclick=()=>{if(!session||sim)return;const e={id:id(),date:date(),km:Math.max(0,s.km-session.startKm),seconds:Math.max(0,(Date.now()-session.start)/1000)};safeList('apexTrips').push(e);session=null;s.apexActiveTrip=null;T('sessionMessage',save()?'Trayecto guardado · '+fmt(e.km)+' km.':'No se pudo guardar. Exporta un respaldo.');refreshSession();renderTrips()};
// El trayecto activo se conserva en s.apexActiveTrip al recargar o cerrar.
const oldReset=$('reset').onclick;$('reset').onclick=()=>{if(session){T('sessionMessage','Guarda el trayecto antes de reiniciar.');page('home');return}oldReset()};
const oldSim=$('sim').onclick;$('sim').onclick=()=>{if(session){T('sessionMessage','Guarda el trayecto antes de simular.');page('home');return}oldSim();refreshSession()};
$('tripsCsv').onclick=()=>{const quote=x=>'"'+String(x).replace(/"/g,'""')+'"';let csv='Fecha,Distancia GPS km,Tiempo transcurrido segundos\r\n'+safeList('apexTrips').map(e=>[quote(e.date),e.km.toFixed(3),Math.round(e.seconds)].join(',')).join('\r\n');const url=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='meriva-trayectos.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
function calc(){let km=num('calcKm',.1,1e7),l=num('calcL',.1,1e7),p=num('calcPrice',0,150);T('calcEff',km!==null&&l!==null?fmt(km/l)+' km/L':'—');T('calcCost',km!==null&&l!==null&&p!==null?money(l*p/km):'—')}
for(const x of ['calcKm','calcL','calcPrice'])$(x).oninput=calc;
function refresh(){T('apexClock',new Date().toLocaleString('es-MX',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}));T('speedSource',sim?'SIMULACIÓN · FICTICIO':speed!==null&&fresh()?'GPS · MEDICIÓN / ESTIMACIÓN':'SIN LECTURA GPS');refreshSession()}
const prevRender=renderStats;renderStats=function(){prevRender();refresh()};
theme();guide();renderMeasures();renderServices();renderTrips();$('calcPrice').value=s.fuelPrice||'';refresh();setInterval(refresh,1000);
})();
