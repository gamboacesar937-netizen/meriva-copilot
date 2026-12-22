'use strict';
// Route references calculated 22 Dec 2026; distances are road distances, not GPS measurements.
const HIDALGO={
 origin:{n:'El Salto',lat:20.52465114,lon:-103.22691546,r:4,h:'Vistas California Residencial',a:'Estás cerca de casa.',short:'El Salto'},
 destination:{n:'Cuautepec',lat:20.04,lon:-98.31,r:3,h:'Zona de destino; configura las coordenadas privadas',a:'Te aproximas a Cuautepec. Sigue Maps.',short:'Cuautepec'},
 out:[
 {n:'PEMEX San Miguel de la Paz',lat:20.3743076,lon:-102.6664561,r:4,h:'Jamay · 15D km 417+360 · descanso / respaldo',a:'Próxima parada: San Miguel de la Paz. Entra al parador si necesitas descansar o cargar. Confirma la cantidad real.',short:'Jamay',km:78,time:'05:56',duration:'10–15 min',services:'Baños y descanso · combustible de respaldo',kind:'backup'},
 {n:'Trébol 2 Sur',lat:19.90210438,lon:-100.79148588,r:5,h:'Zinapécuaro · 15D km 202+650 · sentido México',a:'Próxima carga principal: Trébol dos Sur en Zinapécuaro. Descansa y confirma el nivel real antes de cargar.',short:'Trébol 2',km:296,time:'08:20',duration:'30 min',services:'Gasolina, desayuno y baños',kind:'fuel'},
 {n:'Hidrosina 982 Tula Sur',lat:20.0940585,lon:-99.2995712,r:5,h:'Arco Norte km 78+100 · sentido San Martín Texmelucan',a:'Próxima parada: Hidrosina Tula Sur. Revisa combustible y descansa.',short:'Tula Sur',km:475,time:'10:40',duration:'20 min',services:'Gasolina, baños y descanso',kind:'fuel'}],
 back:[
 {n:'Hidrosina 981 Tula Norte',lat:20.0952,lon:-99.299877,r:5,h:'Arco Norte km 78+100 · sentido Atlacomulco',a:'Próxima parada: Hidrosina Tula Norte. Revisa el nivel real y descansa.',short:'Tula Norte',km:125,time:'06:30',duration:'20 min',services:'Gasolina y descanso',kind:'fuel'},
 {n:'La Conquista Copándaro',lat:19.8858629,lon:-101.1890028,r:5,h:'15D km 244+820 · sentido Guadalajara',a:'Próxima parada: La Conquista, Copándaro. Confirma combustible real antes de seguir a casa.',short:'Copándaro',km:346,time:'09:10',duration:'30 min',services:'Gasolina y descanso',kind:'fuel'}],
 distance:{out:599.7,back:604}, drive:{out:'6 h 24 min',back:'6 h 13 min'}, departure:{out:'23 dic 2026 · 05:00',back:'3 o 4 ene 2027 · 05:00 sugerida'}, arrival:{out:'12:30–14:00',back:'12:15–14:00'},
 tolls:[['Ocotlán',275],['Ecuandureo',140],['Panindícuaro',261],['Zinapécuaro',200],['Contepec',70],['Atlacomulco',70],['Arco Norte–Tulancingo',398]],
 budgets:[['Casetas ida y vuelta',3000],['Gasolina y paseos',5000],['Comidas en carretera',1800],['Paseos, entradas y gastos locales',3500],['Emergencias mecánicas',2500],['TAG y margen adicional',1200]],
 urls:{tolls:'https://www.arconorte.com.mx/tarifas/',sict:'https://app.sct.gob.mx/sibuac_internet/ControllerUI?action=CmdTarifaRep1&radioSel=1&selectVia=49',tag:'https://www.pase.com.mx/puntos-de-venta/',rco:'https://www.redviacorta.mx/es/centro-de-ayuda'}
};
HIDALGO.privateDestination='';
HIDALGO.setDestination=function(value){
 const clean=String(value||'').trim(),parts=clean.split(',').map(x=>x.trim());
 if(!clean){HIDALGO.privateDestination='';Object.assign(HIDALGO.destination,{lat:20.04,lon:-98.31,h:'Zona de destino; configura las coordenadas privadas'});return true}
 if(parts.length!==2||parts.some(x=>!/^[-+]?\d+(?:\.\d+)?$/.test(x)))return false;
 const [lat,lon]=parts.map(Number);
 if(!Number.isFinite(lat)||!Number.isFinite(lon)||lat<19.8||lat>20.3||lon< -98.7||lon> -97.9)return false;
 HIDALGO.privateDestination=lat+','+lon;
 Object.assign(HIDALGO.destination,{lat,lon,h:'Casa de tus suegros · destino privado'});
 return true;
};
HIDALGO.mapUrl=function(dir){const back=dir==='back',a='Vistas California Residencial, El Salto, Jalisco, México',b=HIDALGO.privateDestination||'Cuautepec de Hinojosa, Hidalgo, México';return 'https://www.google.com/maps/dir/?'+new URLSearchParams({api:'1',origin:back?b:a,destination:back?a:b,travelmode:'driving',waypoints:HIDALGO[dir].map(p=>p.lat+','+p.lon).join('|')})};
HIDALGO.stopUrl=p=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(p.lat+','+p.lon);
// Mathematical scenario only; never derives actual liters from a gauge or OBD.
HIDALGO.calculate=function(dir,eff,price,target,reserve){
 const stages=HIDALGO[dir], result=[];let fuel=target, km=0,total=0;
 for(const p of stages){
  const use=(p.km-km)/eff, raw=fuel-use, arrival=Math.max(0,raw);
  // Jamay is a rest/fuel contingency: 40 L scenario tops up; 45 L only skips if enough for next leg + reserve.
  const next=stages[stages.indexOf(p)+1], needed=next?(next.km-p.km)/eff+reserve:0;
  const refill=p.kind!=='backup'||target<45||arrival<needed+2;
  const add=refill?Math.max(0,target-arrival):0;
  const after=arrival+add;
  result.push({...p,arrival,add,after,cost:add*price,low:raw<reserve,unreachable:raw<0});
  fuel=after;km=p.km;total+=add;
 }
 const raw=fuel-(HIDALGO.distance[dir]-km)/eff;
 return {stages:result,arrival:Math.max(0,raw),consumption:HIDALGO.distance[dir]/eff,roadLiters:total,roadCost:total*price,low:raw<reserve||result.some(r=>r.low),unreachable:raw<0||result.some(r=>r.unreachable)};
};
window.addEventListener('DOMContentLoaded',()=>{
 const txt=(id,value)=>$(id).textContent=value, fmt=v=>v.toFixed(1)+' L', cash=v=>money(v);
 const make=(tag,cls,t)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(t!==undefined)e.textContent=t;return e};
 const planFields=['planEff','planPrice','planTarget'];
 const opts={planEff:[5,20],planPrice:[1,60],planTarget:[40,45]};
 for(const id of planFields){$(id).value=s[id];$(id).onchange=()=>{if(sim){$(id).value=s[id];return}const v=num(id,...opts[id]);if(v===null||id==='planTarget'&&![40,45].includes(v)){$(id).value=s[id];return}s[id]=v;save();renderPlan()}}
 const confirmed=()=>s.checks.includes(6);
 $('privateDest').value=s.privateDestination||'';
 $('savePrivateDest').onclick=()=>{
  if(sim||watch!==null){txt('privateStatus','Pausa el GPS y sal del simulador para editar el destino.');return}
  const value=$('privateDest').value.trim();
  if(!HIDALGO.setDestination(value)){txt('privateStatus','Introduce latitud y longitud válidas separadas por una coma, en la zona de Cuautepec.');return}
  s.privateDestination=HIDALGO.privateDestination;
  if(save())txt('privateStatus',value?'Destino privado guardado en este dispositivo.':'Destino privado retirado.');else txt('privateStatus','No se pudo persistir; exporta un respaldo.');
  links();renderRoute();renderPlan();
 };
 function renderPlan(){
  const dir=s.direction,eff=s.planEff,price=s.planPrice,target=s.planTarget,reserve=Math.max(10,s.reserve),r=HIDALGO.calculate(dir,eff,price,target,reserve);
  txt('hidalgoLength',Math.round(HIDALGO.distance[dir])+' km');
  txt('hidalgoDeparture',HIDALGO.departure[dir]);txt('hidalgoArrival',HIDALGO.arrival[dir]);
  txt('hidalgoConsumption',fmt(r.consumption));txt('hidalgoRoadCost',cash(r.roadCost));
  txt('hidalgoArrivalFuel',fmt(r.arrival));txt('hidalgoFuelTotal',cash(r.consumption*price));
  txt('hidalgoRoadLiters',fmt(r.roadLiters)+' estimados en las paradas');
  txt('hidalgoTripLabel',dir==='out'?'Ida · casa de tus suegros':'Regreso · Vistas California');
  txt('hidalgoDrive',HIDALGO.drive[dir]+' de manejo sin escalas');
  txt('hidalgoSafety',confirmed()?'Revisión marcada manualmente. No es certificación: confirma nivel y capacidad segura de carga en cada parada. Nunca fuerces el llenado.':'PENDIENTE CRÍTICO · No se ha marcado la revisión del sistema de combustible. No viajes ni cargues si sospechas una fuga. Las cifras son escenarios, no instrucciones de carga.');
  $('hidalgoSafety').classList.toggle('critical',!confirmed());
  txt('hidalgoMargin',r.unreachable?'ESCENARIO INVIABLE: una etapa supera el combustible disponible. No lo uses; planifica una carga anterior.':r.low?'MARGEN BAJO: alguna etapa llegaría por debajo de la reserva de '+reserve+' L. Replantea el abastecimiento antes de viajar.':'Escenario estimado con reserva de '+reserve+' L. Si baja el rendimiento, sube el consumo o la estación está cerrada, reevalúa antes del tramo largo.');
  $('hidalgoMargin').classList.toggle('critical',r.low);
  txt('hidalgoNextTitle',dir==='out'?'Paradas de ida':'Paradas de regreso');
  $('hidalgoNav').href=HIDALGO.mapUrl(dir);
  $('hidalgoDestLink').href=HIDALGO.privateDestination?HIDALGO.stopUrl(HIDALGO.destination):'https://www.google.com/maps/search/?api=1&query=Cuautepec+de+Hinojosa+Hidalgo+Mexico';
  txt('hidalgoDestLink',HIDALGO.privateDestination?'Casa de tus suegros':'Zona de Cuautepec');
  txt('privateHint',HIDALGO.privateDestination?'Destino exacto activo en el teléfono. El enlace a Maps comparte esas coordenadas con Google.':'Configura tu destino privado antes de iniciar. Por ahora Maps apunta a la localidad; los kilómetros presupuestados corresponden al plan previo hasta la casa.');

  $('hidalgoStops').replaceChildren(...r.stages.map(p=>{
   const row=make('article','h-stop'), top=make('div','row'),info=make('div');
   info.append(make('small','eyebrow',p.time+' · KM '+p.km),make('h3','',p.n),make('p','muted',p.h+' · '+p.services+' · '+p.duration));
   top.append(info);row.append(top);
   const stats=make('div','stats h-fuel');for(const [label,v] of [['Llegada teórica',fmt(p.arrival)],['Carga teórica',p.add>0?fmt(p.add):'Respaldo'],['Salida teórica',fmt(p.after)],['Costo estimado',cash(p.cost)]]){const e=make('div','stat');e.append(make('b','',v),make('small','',label));stats.append(e)}row.append(stats);
   if(p.low)row.append(make('p','warning critical','Reserva insuficiente en este escenario; abastece antes.'));
   if(p.kind==='backup')row.append(make('p','muted',p.add>0?'La carga corta protege el tramo largo. No la omitas si sales con 40 L o no puedes verificar el margen.':'Descansa aquí. Carga si no conoces con certeza los litros disponibles y el rendimiento real.'));
   const a=make('a','btn','Abrir ubicación');a.href=HIDALGO.stopUrl(p);a.target='_blank';a.rel='noopener';row.append(a);return row;
  }));
  txt('homePlanHeading',dir==='out'?'23 dic · 600 km planificados':'3–4 ene · 604 km planificados');
  txt('homePlanSub',dir==='out'?'El Salto → Cuautepec · 3 personas':'Cuautepec → El Salto · regreso');
 }
 $('applyHidalgo').onclick=()=>{
  if(sim||watch!==null){txt('applyStatus','Pausa el GPS y sal del simulador antes de aplicar el plan.');return}
  if(!confirm('¿Aplicar rendimiento, precio, distancia y presupuesto del plan Hidalgo a los cálculos? Se conservan kilómetros, bitácora, gastos y preferencias. Vuelve a confirmar los litros reales.'))return;
  Object.assign(s,{eff:s.planEff,fuelPrice:s.planPrice,plannedKm:Math.round(HIDALGO.distance[s.direction]),fuelDistance:Math.round(HIDALGO.distance[s.direction]),plannedSpeed:93,budget:17000,tollBudget:3000,fuelConfirmed:false,fuelWarn:false});
  for(const id of ['eff','fuelPrice','plannedKm','fuelDistance','plannedSpeed','budget','tollBudget'])$(id).value=s[id];
  save();renderStats();renderExpenses();renderPlan();txt('applyStatus','Configuración aplicada. Registra litros actuales medidos/estimados antes de iniciar. No se registró una carga.');
 };
 const og=$('direction').onchange;$('direction').onchange=()=>{og();renderPlan()};
 $('checks').addEventListener('change',renderPlan);
 $('hidalgoTolls').replaceChildren(...HIDALGO.tolls.map(([n,v])=>{const e=make('div','row money-line');e.append(make('span','',n),make('b','',cash(v)));return e}));
 $('hidalgoBudgets').replaceChildren(...HIDALGO.budgets.map(([n,v])=>{const e=make('div','row money-line');e.append(make('span','',n),make('b','',cash(v)));return e}));
 txt('hidalgoTollTotal',cash(HIDALGO.tolls.reduce((sum,x)=>sum+x[1],0)));
 renderPlan();
});
