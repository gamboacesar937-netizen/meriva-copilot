'use strict';
// Extend the original application without changing its v2 storage key.
(function(){
  const proMoney=v=>money(v);
  const integer=v=>Number(v).toLocaleString('es-MX',{maximumFractionDigits:0});
  const finite=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
  const validText=(v,max=1000)=>typeof v==='string'&&v.length<=max;
  const isoDate=()=>new Date().toLocaleString('es-MX');
  const text=(id,value)=>$(id).textContent=value;
  const actualFuel=()=>Math.max(0,s.liters-Math.max(0,s.km-s.refuelKm)/s.eff);
  let road=false;
  $('roadMode').onclick=()=>{
    road=!road; document.body.classList.toggle('road-mode',road);
    $('roadMode').setAttribute('aria-pressed',String(road));
    text('roadMode',road?'Salir de carretera':'Modo carretera');
  };
  function renderFuelPlan(){
    const q=state(),remaining=sim?Math.max(0,q.liters-Math.max(0,q.km-q.refuelKm)/q.eff):actualFuel();
    const liters=s.fuelDistance/s.eff;
    text('plannedLiters',liters.toFixed(1)+' L');
    text('plannedCost',s.fuelPrice>0?proMoney(liters*s.fuelPrice):'—');
    if(s.fuelConfirmed&&!sim){
      text('usableRange',Math.floor(Math.max(0,remaining-s.reserve)*s.eff)+' km');
      text('neededFuel',Math.max(0,liters+s.reserve-remaining).toFixed(1)+' L');
      text('fuelConfidence','Combustible registrado manualmente. Confirma el indicador real: los cálculos son estimaciones.');
    }else{
      text('usableRange','—');text('neededFuel','—');
      text('fuelConfidence',sim?'Simulación activa: las cifras de recorrido son ficticias.':'Confirma los litros actuales en Viaje antes de iniciar. No son una lectura del tanque.');
    }
  }
  function updateFuelSettings(){
    if(sim)return;
    const price=num('fuelPrice',0,150),distance=num('fuelDistance',1,5000);
    if(price!==null)s.fuelPrice=price;else $('fuelPrice').value=s.fuelPrice||'';
    if(distance!==null)s.fuelDistance=distance;else $('fuelDistance').value=s.fuelDistance;
    save();renderFuelPlan();
  }
  $('fuelPrice').value=s.fuelPrice||'';$('fuelDistance').value=s.fuelDistance;
  $('fuelPrice').onchange=$('fuelDistance').onchange=updateFuelSettings;
  $('loadHidalgo').onclick=()=>{
    if(sim){alert('Sal de la simulación para modificar tu viaje real.');return}
    const distance=Math.round(HIDALGO.distance[s.direction]);
    $('plannedKm').value=distance; $('fuelDistance').value=distance;
    s.fuelDistance=distance;config();renderFuelPlan();
  };
  // Hook into original render and keep the added information consistent.
  const originalRenderStats=renderStats;
  renderStats=function(){originalRenderStats();renderFuelPlan()};
  $('carOdo').value=s.carOdo;
  function renderOdo(){text('carOdoDisplay',integer(s.carOdo))}
  $('saveOdo').onclick=()=>{
    if(sim){text('odoStatus','Sal de la simulación antes de guardar.');return}
    const v=num('carOdo',0,9999999);
    if(v===null||!Number.isInteger(v)){text('odoStatus','Introduce un kilometraje entero válido.');return}
    if(v<s.carOdo&&!confirm('El kilometraje es menor que el guardado. ¿Confirmas la corrección?'))return;
    s.carOdo=v;text('odoStatus',save()?'Kilometraje guardado.':'No se guardó en el navegador. Exporta respaldo.');renderOdo();
  };
  function renderDiags(){
    $('diagList').replaceChildren(...s.diagnostics.slice().reverse().map(d=>entry(d.type,d.text+' · '+d.date,()=>{
      if(sim)return;if(confirm('¿Quitar esta observación manual?')){s.diagnostics=s.diagnostics.filter(x=>x.id!==d.id);save();renderDiags()}
    })));
    if(!s.diagnostics.length){const p=document.createElement('p');p.className='muted';p.textContent='Sin observaciones nuevas.';$('diagList').append(p)}
  }
  $('addDiag').onclick=()=>{
    if(sim){text('diagStatus','Sal de la simulación antes de guardar.');return}
    const value=$('diagText').value.trim();
    if(!value){text('diagStatus','Escribe la medición u observación.');return}
    s.diagnostics.push({id:uid(),type:$('diagType').value,text:value,date:isoDate()});
    $('diagText').value='';text('diagStatus',save()?'Observación guardada.':'No se guardó. Exporta respaldo.');renderDiags();
  };
  function renderChecklist(){
    const total=checks.length,checked=$('checks').querySelectorAll('input:checked').length;
    text('checkProgress',checked+'/'+total);$('checkBar').style.width=100*checked/total+'%';
  }
  $('checks').addEventListener('change',renderChecklist);
  function storageState(){
    text('offlineStatus',navigator.onLine?'Conexión disponible. El modo offline depende de haber almacenado la app.':'Sin conexión. Los registros y el esquema local siguen disponibles si la app está almacenada.');
  }
  window.addEventListener('online',storageState);window.addEventListener('offline',storageState);
  // Validate all imported data before replacing the live state. Unknown fields are ignored.
  const ranges={km:[0,1e7],refuelKm:[0,1e7],liters:[0,100],eff:[1,40],reserve:[1,30],interval:[30,180],activeSec:[0,1e8],budget:[0,1e6],tollBudget:[0,1e6],plannedKm:[0,5000],plannedSpeed:[10,110],limit:[0,130],legStartKm:[0,1e7],carOdo:[0,9999999],fuelPrice:[0,150],fuelDistance:[1,5000],planEff:[5,20],planPrice:[1,60],planTarget:[40,45]};
  const flags=['restWarn','fuelWarn','voice','vibration','night','corridor','fuelConfirmed'];
  function normalize(raw){
    if(!raw||Object.getPrototypeOf(raw)!==Object.prototype)throw Error('El respaldo debe ser un objeto JSON.');
    if(!['1.0','2.0','3.0','3.1','3.2','4.0','4.0.1','5.0'].includes(String(raw.version)))throw Error('Versión de respaldo no compatible.');
    if(!('km'in raw)||!('eff'in raw))throw Error('Faltan datos de recorrido.');
    const out={...defaults};
    for(const [k,[lo,hi]]of Object.entries(ranges))if(k in raw){
      if(!finite(raw[k],lo,hi))throw Error('Valor inválido: '+k);
      if(k==='planTarget'&&![40,45].includes(raw[k]))throw Error('Objetivo inválido.');
      out[k]=raw[k];
    }
    if(out.refuelKm>out.km||out.legStartKm>out.km)throw Error('Kilometraje de referencia inválido.');
    for(const k of flags)if(k in raw){if(typeof raw[k]!=='boolean')throw Error('Preferencia inválida: '+k);out[k]=raw[k]}
    if(out.liters>52){out.liters=0;out.fuelConfirmed=false;}
    if('privateDestination'in raw){
      if(!validText(raw.privateDestination,80))throw Error('Destino privado inválido.');
      // Validate syntax and zone without changing the running application.
      const f=raw.privateDestination.trim();if(f){const p=f.split(',').map(x=>x.trim());if(p.length!==2||p.some(x=>!/^[-+]?\d+(?:\.\d+)?$/.test(x)))throw Error('Destino privado inválido.');const [a,b]=p.map(Number);if(a<19.8||a>20.3||b< -98.7||b> -97.9)throw Error('Destino fuera de la zona de viaje.');}
      out.privateDestination=f;
    }
    if('privateDestinationRevision'in raw){if(!validText(raw.privateDestinationRevision,40))throw Error('Revisión de destino inválida.');out.privateDestinationRevision=raw.privateDestinationRevision;}
    if('direction'in raw){if(!['out','back'].includes(raw.direction))throw Error('Sentido inválido.');out.direction=raw.direction}
    function arr(k,validate){
      if(!(k in raw))return [];
      if(!Array.isArray(raw[k])||raw[k].length>10000)throw Error('Lista inválida: '+k);
      return raw[k].map((v,i)=>{const x=validate(v);if(x===null)throw Error('Registro inválido: '+k+' #'+(i+1));return x});
    }
    out.logs=arr('logs',v=>validText(v,2000)?v:null).slice(0,80);
    out.seen=[...new Set(arr('seen',v=>typeof v==='string'&&points.some(p=>p.n===v)?v:null))];
    out.checks=[...new Set(arr('checks',v=>Number.isInteger(v)&&v>=0&&v<checks.length?v:null))];
    const itemOK=e=>e&&typeof e==='object'&&validText(e.id,100)&&validText(e.date,100);
    out.expenses=arr('expenses',e=>itemOK(e)&&finite(e.amount,.01,1e6)&&validText(e.category,80)&&validText(e.note,500)?{id:e.id,amount:e.amount,category:e.category,note:e.note,date:e.date}:null);
    out.maintenance=arr('maintenance',e=>itemOK(e)&&validText(e.text,500)&&(e.odo===null||finite(e.odo,0,9999999))?{id:e.id,text:e.text,odo:e.odo,date:e.date}:null);
    out.diagnostics=arr('diagnostics',e=>itemOK(e)&&validText(e.type,100)&&validText(e.text,500)?{id:e.id,type:e.type,text:e.text,date:e.date}:null);
    if('apexTheme' in raw && ['amber','ice','red','neon','classic','forest'].includes(raw.apexTheme))out.apexTheme=raw.apexTheme;
    if('modelColor' in raw && ['silver','black','blue','red','white'].includes(raw.modelColor))out.modelColor=raw.modelColor;
    if('apexActiveTrip' in raw && raw.apexActiveTrip!==null){
      const a=raw.apexActiveTrip;
      if(!a||!finite(a.start,0,Date.now()+60000)||!finite(a.startKm,0,out.km))throw Error('Trayecto activo inválido.');
      out.apexActiveTrip={start:a.start,startKm:a.startKm};
    }
    out.apexTrips=arr('apexTrips',e=>itemOK(e)&&finite(e.km,0,1e7)&&finite(e.seconds,0,1e8)?{id:e.id,date:e.date,km:e.km,seconds:e.seconds}:null);
    out.apexMeasurements=arr('apexMeasurements',e=>itemOK(e)&&['battery','rpm','temp','oil'].includes(e.type)&&validText(e.value,40)&&validText(e.note,150)?{id:e.id,date:e.date,type:e.type,value:e.value,note:e.note}:null);
    out.apexServices=arr('apexServices',e=>itemOK(e)&&validText(e.name,80)&&finite(e.odo,0,9999999)&&finite(e.interval,1,999999)?{id:e.id,date:e.date,name:e.name,odo:e.odo,interval:e.interval}:null);
    if('neural' in raw)out.neural=NeuralCore.normalize(raw.neural);
    return out;
  }
  $('import').onclick=()=>{
    if(sim||watch!==null){text('backupStatus','Pausa el GPS y sal de la simulación para restaurar.');return}
    $('importFile').click();
  };
  $('importFile').onchange=async()=>{
    const file=$('importFile').files?.[0];$('importFile').value='';if(!file)return;
    try{
      if(file.size>10*1024*1024)throw Error('El archivo supera 10 MB.');
      const imported=normalize(JSON.parse(await file.text()));
      if(sim||watch!==null)throw Error('Pausa el GPS antes de restaurar.');
      if(!confirm('El respaldo reemplazará los datos locales. Exporta los datos actuales primero si quieres conservarlos. ¿Restaurar?')){text('backupStatus','Restauración cancelada.');return}
      // Save before replacing, preserving the prior state if storage fails.
      localStorage.setItem(key,JSON.stringify(imported));
      location.reload();
    }catch(e){text('backupStatus','No se restauró: '+e.message);}
  };
  renderOdo();renderDiags();renderChecklist();storageState();renderFuelPlan();
})();
