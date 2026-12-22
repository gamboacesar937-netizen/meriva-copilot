'use strict';
// Route references calculated 22 Dec 2026; distances are road distances, not GPS measurements.
const HIDALGO={
 origin:{n:'El Salto',lat:20.52465114,lon:-103.22691546,r:4,h:'Vistas California Residencial',a:'Estás cerca de casa.',short:'El Salto'},
 destination:{n:'Cuautepec',lat:20.04,lon:-98.31,r:3,h:'Zona de destino; configura las coordenadas privadas',a:'Te aproximas a Cuautepec. Sigue Maps.',short:'Cuautepec'},
 out:[
 {n:'PEMEX San Miguel de la Paz',lat:20.3743076,lon:-102.6664561,r:4,h:'Jamay · 15D km 417+360 · descanso / respaldo',a:'Próxima parada: San Miguel de la Paz. Entra al parador si necesitas descansar o cargar. Confirma la cantidad real.',short:'Jamay',km:78,time:'05:55',duration:'10–15 min',services:'Baños y descanso · combustible de respaldo',kind:'backup'},
 {n:'Trébol 2 Sur',lat:19.90210438,lon:-100.79148588,r:5,h:'Zinapécuaro · 15D km 202+650 · sentido México',a:'Próxima carga principal: Trébol dos Sur en Zinapécuaro. Descansa y confirma el nivel real antes de cargar.',short:'Trébol 2',km:296,time:'08:10–08:20',duration:'30 min',services:'Gasolina, desayuno y baños',kind:'fuel'},
 {n:'Hidrosina 982 Tula Sur',lat:20.0940585,lon:-99.2995712,r:5,h:'Arco Norte km 78+100 · sentido San Martín Texmelucan',a:'Próxima parada: Hidrosina Tula Sur. Revisa combustible y descansa.',short:'Tula Sur',km:475,time:'10:15–10:40',duration:'20 min',services:'Gasolina, baños y descanso',kind:'fuel'}],
 back:[
 {n:'Hidrosina 981 Tula Norte',lat:20.0952,lon:-99.299877,r:5,h:'Arco Norte km 78+100 · sentido Atlacomulco',a:'Próxima parada: Hidrosina Tula Norte. Revisa el nivel real y descansa.',short:'Tula Norte',km:125,time:'06:30',duration:'20 min',services:'Gasolina y descanso',kind:'fuel'},
 {n:'La Conquista Copándaro',lat:19.8858629,lon:-101.1890028,r:5,h:'15D km 244+820 · sentido Guadalajara',a:'Próxima parada: La Conquista, Copándaro. Confirma combustible real antes de seguir a casa.',short:'Copándaro',km:346,time:'09:10',duration:'30 min',services:'Gasolina y descanso',kind:'fuel'}],
 distance:{out:599.72,back:603.96}, drive:{out:'6 h 11 min',back:'6 h 17 min'}, departure:{out:'23 dic 2026 · 05:00',back:'3 o 4 ene 2027 · 05:00 sugerida'}, arrival:{out:'12:30–14:00',back:'12:15–14:00'},
 tolls:[['15D · Zapotlanejo–Maravatío',828],['15D · Maravatío–Atlacomulco (2 cobros)',140],['Arco Norte · Atlacomulco–Tulancingo',398],['Margen por acceso Guadalajara–Zapotlanejo',80]],
 budgets:[['Casetas ida y vuelta',3000],['Gasolina y paseos',5000],['Comidas en carretera',1800],['Paseos, entradas y gastos locales',3500],['Emergencias mecánicas',2500],['TAG y margen adicional',1200]],
 urls:{tolls:'https://www.arconorte.com.mx/tarifas/',sict:'https://app.sct.gob.mx/sibuac_internet/ControllerUI?action=CmdTarifaRep1&radioSel=1&selectVia=49',tag:'https://www.pase.com.mx/puntos-de-venta/',rco:'https://www.redviacorta.mx/es/centro-de-ayuda'}
};
HIDALGO.corridor={"out":[[-103.18781,20.61366],[-103.17537,20.61154],[-103.15102,20.60143],[-103.13398,20.60622],[-103.11722,20.59975],[-103.10061,20.58741],[-103.06896,20.55831],[-103.0332,20.54726],[-103.00944,20.53004],[-102.98939,20.51981],[-102.97644,20.51616],[-102.96656,20.50801],[-102.94756,20.49778],[-102.93398,20.4766],[-102.91387,20.46976],[-102.88503,20.45114],[-102.85962,20.44251],[-102.83198,20.44313],[-102.81781,20.44068],[-102.77755,20.42829],[-102.76587,20.42145],[-102.74826,20.41545],[-102.73431,20.40082],[-102.7036,20.38265],[-102.66041,20.37324],[-102.63175,20.34941],[-102.59097,20.3336],[-102.57622,20.32369],[-102.50668,20.32146],[-102.4727,20.29157],[-102.421,20.25482],[-102.40265,20.23892],[-102.38473,20.237],[-102.34732,20.20379],[-102.33559,20.20346],[-102.32309,20.20075],[-102.31834,20.19391],[-102.31244,20.19141],[-102.30774,20.18612],[-102.2335,20.17498],[-102.1656,20.17392],[-102.12869,20.16568],[-102.08854,20.14621],[-102.02345,20.09674],[-101.99448,20.08354],[-101.98159,20.08035],[-101.97023,20.07369],[-101.96691,20.07003],[-101.95858,20.0526],[-101.94013,20.04426],[-101.91965,20.02909],[-101.90726,20.01538],[-101.89313,20.00345],[-101.86253,19.99614],[-101.8398,20.00077],[-101.8269,19.99575],[-101.81049,19.9946],[-101.79113,19.98396],[-101.76269,19.97154],[-101.74595,19.9746],[-101.72833,19.97294],[-101.70091,19.96609],[-101.68747,19.96049],[-101.67001,19.96022],[-101.6169,19.93609],[-101.56261,19.89009],[-101.5416,19.8934],[-101.52033,19.88837],[-101.50613,19.88111],[-101.47744,19.88647],[-101.46031,19.88701],[-101.44383,19.88321],[-101.42907,19.88386],[-101.41042,19.88125],[-101.39232,19.87316],[-101.36574,19.87505],[-101.34913,19.88178],[-101.32703,19.88722],[-101.31268,19.88825],[-101.30296,19.89905],[-101.29037,19.90382],[-101.27061,19.90318],[-101.23503,19.88994],[-101.22121,19.88234],[-101.20688,19.88086],[-101.20128,19.88134],[-101.17271,19.89081],[-101.15176,19.89393],[-101.13993,19.90208],[-101.13081,19.90469],[-101.11325,19.89818],[-101.09783,19.89614],[-101.08376,19.898],[-101.0695,19.89289],[-100.96022,19.88938],[-100.93374,19.88088],[-100.91384,19.88715],[-100.89349,19.89773],[-100.86523,19.9005],[-100.81758,19.90056],[-100.79892,19.90304],[-100.77646,19.90011],[-100.76926,19.90512],[-100.75985,19.90401],[-100.75054,19.90952],[-100.74744,19.90829],[-100.73763,19.89591],[-100.72855,19.89351],[-100.71841,19.8875],[-100.69865,19.88898],[-100.68232,19.88795],[-100.65122,19.89415],[-100.61866,19.89029],[-100.5862,19.89697],[-100.57581,19.90392],[-100.56217,19.90866],[-100.55106,19.90593],[-100.53904,19.90902],[-100.53056,19.90881],[-100.5202,19.90574],[-100.49759,19.90683],[-100.47968,19.91091],[-100.4547,19.90838],[-100.43515,19.91136],[-100.42777,19.90569],[-100.34,19.8878],[-100.31166,19.88488],[-100.29752,19.87981],[-100.2788,19.8807],[-100.26817,19.88513],[-100.25516,19.88069],[-100.23825,19.87887],[-100.2337,19.87626],[-100.21217,19.87935],[-100.20596,19.87582],[-100.18102,19.87507],[-100.15934,19.88037],[-100.13367,19.8792],[-100.09347,19.8597],[-100.08782,19.86024],[-100.05941,19.85353],[-100.04323,19.85556],[-100.01659,19.85292],[-100.00351,19.85477],[-99.95951,19.84068],[-99.92859,19.83334],[-99.88245,19.8281],[-99.87009,19.83402],[-99.87193,19.83239],[-99.87223,19.84089],[-99.88413,19.84633],[-99.88572,19.85025],[-99.87414,19.86642],[-99.8553,19.88394],[-99.85208,19.89617],[-99.85303,19.91],[-99.84898,19.92186],[-99.84648,19.92432],[-99.84247,19.92494],[-99.83478,19.92281],[-99.82662,19.92572],[-99.80497,19.92694],[-99.79103,19.93861],[-99.7813,19.94075],[-99.75023,19.93952],[-99.73736,19.94215],[-99.72475,19.94039],[-99.70338,19.95654],[-99.6951,19.96009],[-99.6708,19.95308],[-99.66466,19.95311],[-99.65915,19.94951],[-99.64475,19.94857],[-99.61412,19.95123],[-99.60255,19.95049],[-99.59085,19.95627],[-99.56947,19.95576],[-99.55038,19.95818],[-99.54309,19.96275],[-99.53253,19.97736],[-99.52029,19.97841],[-99.49736,19.98765],[-99.4889,19.99911],[-99.46166,20.01914],[-99.45018,20.03996],[-99.42719,20.04862],[-99.41522,20.04893],[-99.40077,20.05228],[-99.38889,20.06203],[-99.36591,20.07312],[-99.35309,20.07505],[-99.33751,20.08182],[-99.28249,20.09912],[-99.22459,20.06819],[-99.19649,20.05989],[-99.16628,20.02052],[-99.15315,20.0138],[-99.13329,19.99352],[-99.11123,19.9756],[-99.08726,19.96338],[-99.04704,19.95474],[-99.01285,19.96669],[-99.00101,19.96278],[-98.99019,19.95076],[-98.97699,19.9437],[-98.95984,19.9305],[-98.94304,19.93386],[-98.91072,19.93411],[-98.85857,19.92201],[-98.81659,19.91481],[-98.79448,19.90439],[-98.77573,19.89869],[-98.74552,19.86967],[-98.72351,19.86212],[-98.70985,19.84178],[-98.70005,19.83254],[-98.68668,19.84568],[-98.66977,19.87219],[-98.65565,19.88399],[-98.65069,19.88585],[-98.63236,19.88699],[-98.61014,19.89717],[-98.59694,19.90687],[-98.58014,19.9233],[-98.56213,19.93461],[-98.52136,19.97535],[-98.50101,20.01228]],"back":[[-98.46446,20.04842],[-98.47129,20.04234],[-98.47822,20.03261],[-98.50287,20.01058],[-98.52143,19.97546],[-98.56161,19.93527],[-98.5802,19.92342],[-98.5971,19.90689],[-98.61031,19.8972],[-98.63211,19.8872],[-98.65097,19.88593],[-98.6559,19.88399],[-98.6699,19.87221],[-98.68676,19.84575],[-98.69931,19.83498],[-98.702,19.83535],[-98.70973,19.84186],[-98.723,19.86195],[-98.74542,19.86976],[-98.77561,19.89881],[-98.79437,19.90454],[-98.81685,19.91507],[-98.85851,19.92215],[-98.91074,19.93431],[-98.94218,19.93409],[-98.95974,19.93066],[-98.97684,19.94383],[-98.99045,19.95112],[-99.00159,19.96333],[-99.01283,19.96685],[-99.04619,19.9549],[-99.08725,19.96357],[-99.11112,19.97572],[-99.13319,19.99363],[-99.15291,20.01388],[-99.16653,20.02096],[-99.19645,20.06004],[-99.22451,20.06833],[-99.27744,20.09772],[-99.28287,20.09921],[-99.30019,20.09468],[-99.2997,20.09578],[-99.30121,20.09402],[-99.35309,20.07513],[-99.36593,20.0732],[-99.38903,20.06206],[-99.4008,20.05238],[-99.4152,20.04904],[-99.42749,20.04862],[-99.45025,20.04003],[-99.46221,20.01872],[-99.48815,19.9999],[-99.49754,19.98775],[-99.52007,19.97865],[-99.53257,19.97749],[-99.54327,19.96282],[-99.55039,19.95838],[-99.57055,19.95589],[-99.591,19.95645],[-99.60238,19.95063],[-99.61496,19.95136],[-99.64389,19.94875],[-99.65909,19.94967],[-99.6647,19.95332],[-99.67071,19.95324],[-99.6951,19.96028],[-99.704,19.95637],[-99.72479,19.94057],[-99.73718,19.9423],[-99.74975,19.93973],[-99.78182,19.94086],[-99.79138,19.93864],[-99.80547,19.92694],[-99.82695,19.92581],[-99.83472,19.923],[-99.84264,19.92514],[-99.84685,19.92441],[-99.84928,19.92173],[-99.85326,19.90957],[-99.85212,19.89679],[-99.85519,19.8844],[-99.8744,19.86645],[-99.88585,19.85039],[-99.88477,19.8465],[-99.87149,19.83953],[-99.87571,19.83146],[-99.88203,19.82832],[-99.92903,19.83362],[-99.97931,19.84679],[-100.00444,19.85642],[-100.02294,19.85854],[-100.03525,19.85567],[-100.05893,19.8537],[-100.08758,19.86034],[-100.09349,19.85987],[-100.11974,19.87146],[-100.13327,19.87937],[-100.15956,19.88052],[-100.18094,19.87525],[-100.20619,19.87605],[-100.21223,19.87958],[-100.23368,19.87642],[-100.23819,19.87908],[-100.25499,19.88086],[-100.26804,19.88531],[-100.27896,19.88087],[-100.29734,19.87996],[-100.31174,19.88508],[-100.34042,19.88797],[-100.42786,19.90586],[-100.43464,19.91155],[-100.45485,19.9085],[-100.4797,19.91107],[-100.49743,19.90698],[-100.52021,19.90592],[-100.53053,19.90899],[-100.53896,19.90921],[-100.55101,19.90611],[-100.56217,19.90884],[-100.57591,19.90408],[-100.58626,19.89714],[-100.61826,19.89051],[-100.65106,19.89433],[-100.6825,19.88808],[-100.69878,19.88907],[-100.71843,19.8876],[-100.72862,19.89364],[-100.73759,19.89599],[-100.74737,19.90834],[-100.75048,19.90961],[-100.75974,19.90421],[-100.76919,19.90534],[-100.77654,19.90028],[-100.79879,19.90322],[-100.81754,19.90074],[-100.8653,19.90069],[-100.89359,19.8979],[-100.914,19.88728],[-100.93315,19.88105],[-100.96027,19.88956],[-101.06926,19.89303],[-101.08402,19.89822],[-101.09761,19.8963],[-101.1128,19.89828],[-101.13026,19.9049],[-101.13984,19.90232],[-101.15201,19.89403],[-101.17296,19.89092],[-101.20086,19.88171],[-101.20803,19.88112],[-101.22114,19.8825],[-101.23416,19.88979],[-101.27036,19.90329],[-101.2904,19.90402],[-101.3037,19.89877],[-101.31276,19.88838],[-101.3271,19.8874],[-101.34903,19.88202],[-101.36535,19.87528],[-101.39229,19.87333],[-101.4104,19.88143],[-101.42908,19.88403],[-101.44346,19.88333],[-101.4596,19.88715],[-101.47744,19.88665],[-101.50611,19.88127],[-101.51984,19.8884],[-101.54142,19.89354],[-101.55056,19.89323],[-101.55845,19.88991],[-101.56254,19.89027],[-101.61662,19.93611],[-101.66984,19.96038],[-101.6875,19.96069],[-101.70086,19.96624],[-101.72866,19.97317],[-101.74547,19.97481],[-101.76299,19.97179],[-101.79134,19.98425],[-101.81048,19.9948],[-101.8269,19.99593],[-101.83974,20.00093],[-101.86246,19.99631],[-101.89336,20.00375],[-101.90735,20.01571],[-101.91921,20.02899],[-101.93981,20.04427],[-101.95844,20.05273],[-101.96676,20.07014],[-101.97008,20.0738],[-101.98164,20.08055],[-101.99415,20.08358],[-102.02357,20.097],[-102.0888,20.1466],[-102.12814,20.16561],[-102.1644,20.17397],[-102.23331,20.17513],[-102.30773,20.1863],[-102.3123,20.19153],[-102.31804,20.19388],[-102.32302,20.20092],[-102.33556,20.20364],[-102.34708,20.20385],[-102.38475,20.23721],[-102.40272,20.23918],[-102.42067,20.25479],[-102.47258,20.2917],[-102.50636,20.32155],[-102.57629,20.32391],[-102.59109,20.33385],[-102.63161,20.34953],[-102.66036,20.3734],[-102.70343,20.38276],[-102.73341,20.40037],[-102.7493,20.41631],[-102.76574,20.42162],[-102.77751,20.42848],[-102.81773,20.44084],[-102.83248,20.44333],[-102.85958,20.44274],[-102.8848,20.45123],[-102.91351,20.46978],[-102.93389,20.47674],[-102.94747,20.49791],[-102.96671,20.50828],[-102.97654,20.51639],[-102.98926,20.51994],[-103.00901,20.53001],[-103.03305,20.54742],[-103.06882,20.55843],[-103.10015,20.58724],[-103.11714,20.59991],[-103.13575,20.60716],[-103.1419,20.60348],[-103.15099,20.60156],[-103.1769,20.61214]]};
HIDALGO.corridorPoints=dir=>HIDALGO.corridor[dir].map(([lon,lat])=>({lat,lon}));
HIDALGO.privateDestination='';
HIDALGO.destinationConfirmed=false;
HIDALGO.destinationRevision='2026-12-22-R2';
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
HIDALGO.mapUrl=function(dir){if(!HIDALGO.privateDestination||!HIDALGO.destinationConfirmed)return null;const back=dir==='back',a='Vistas California Residencial, El Salto, Jalisco, México',b=HIDALGO.privateDestination;return 'https://www.google.com/maps/dir/?'+new URLSearchParams({api:'1',origin:back?b:a,destination:back?a:b,travelmode:'driving',waypoints:HIDALGO[dir].map(p=>p.lat+','+p.lon).join('|')})};
HIDALGO.setLink=function(link,url,enabledLabel){
 const active=!!url;link.textContent=active?enabledLabel:'Configura destino en Viaje';
 if(active){link.href=url;link.removeAttribute('aria-disabled')}else{link.removeAttribute('href');link.setAttribute('aria-disabled','true')}
};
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
 function saveDestination(value,fromFile=false){
  if(sim||watch!==null){txt('privateStatus','Pausa el GPS y sal del simulador para editar el destino.');return false}
  if(!HIDALGO.setDestination(value)){txt('privateStatus','Introduce latitud y longitud válidas separadas por una coma, en la zona de Cuautepec.');return false}
  s.privateDestination=HIDALGO.privateDestination;
  s.privateDestinationRevision=value?HIDALGO.destinationRevision:'';HIDALGO.destinationConfirmed=!!value;
  $('privateDest').value=s.privateDestination;
  if(save())txt('privateStatus',value?(fromFile?'Destino confirmado del archivo privado guardado.':'Destino privado guardado en este dispositivo.'):'Destino privado retirado.');else txt('privateStatus','No se pudo persistir; exporta un respaldo.');
  links();renderRoute();renderPlan();return true;
 }
 $('savePrivateDest').onclick=()=>saveDestination($('privateDest').value.trim());
 $('importPrivateDest').onclick=()=>{if(sim||watch!==null){txt('privateStatus','Pausa el GPS y sal del simulador.');return}$('privateDestFile').click()};
 $('privateDestFile').onchange=async()=>{
  const file=$('privateDestFile').files?.[0];$('privateDestFile').value='';if(!file)return;
  try{
   if(file.size>4096)throw Error('Archivo demasiado grande.');
   const value=JSON.parse(await file.text());
   if(!value||value.type!=='meriva-destino-privado'||value.version!==1||value.revision!==HIDALGO.destinationRevision||typeof value.coordinates!=='string'||!value.coordinates.trim())throw Error('No es un archivo de destino privado válido.');
   if(!saveDestination(value.coordinates,true))return;
  }catch(e){txt('privateStatus','No se importó: '+e.message)}
 };

 function renderPlan(){
  const dir=s.direction,eff=s.planEff,price=s.planPrice,target=s.planTarget,reserve=Math.max(10,s.reserve),r=HIDALGO.calculate(dir,eff,price,target,reserve);
  txt('hidalgoLength',Math.round(HIDALGO.distance[dir])+' km');
  txt('hidalgoDeparture',HIDALGO.departure[dir]);txt('hidalgoArrival',HIDALGO.arrival[dir]);
  txt('hidalgoConsumption',fmt(r.consumption));txt('hidalgoRoadCost',cash(r.roadCost));
  txt('hidalgoArrivalFuel',fmt(r.arrival));txt('hidalgoFuelTotal',cash(r.consumption*price));
  txt('hidalgoRoadLiters',fmt(r.roadLiters)+' estimados en las paradas');
  txt('hidalgoTripLabel',dir==='out'?'Ida · casa de tus suegros':'Regreso · Vistas California');
  txt('hidalgoDrive',HIDALGO.distance[dir].toFixed(2)+' km · '+HIDALGO.drive[dir]+' sin escalas');
  txt('hidalgoSafety',confirmed()?'Revisión marcada manualmente. No es certificación: confirma nivel y capacidad segura de carga en cada parada. Nunca fuerces el llenado.':'PENDIENTE CRÍTICO · No se ha marcado la revisión del sistema de combustible. No viajes ni cargues si sospechas una fuga. Las cifras son escenarios, no instrucciones de carga.');
  $('hidalgoSafety').classList.toggle('critical',!confirmed());
  txt('hidalgoMargin',r.unreachable?'ESCENARIO INVIABLE: una etapa supera el combustible disponible. No lo uses; planifica una carga anterior.':r.low?'MARGEN BAJO: alguna etapa llegaría por debajo de la reserva de '+reserve+' L. Replantea el abastecimiento antes de viajar.':'Escenario estimado con reserva de '+reserve+' L. Si baja el rendimiento, sube el consumo o la estación está cerrada, reevalúa antes del tramo largo.');
  $('hidalgoMargin').classList.toggle('critical',r.low);
  txt('hidalgoNextTitle',dir==='out'?'Paradas de ida':'Paradas de regreso');
  HIDALGO.setLink($('hidalgoNav'),HIDALGO.mapUrl(dir),'Navegar ruta oficial');
  $('hidalgoDestLink').href=HIDALGO.destinationConfirmed?HIDALGO.stopUrl(HIDALGO.destination):'https://www.google.com/maps/search/?api=1&query=Cuautepec+de+Hinojosa+Hidalgo+Mexico';
  txt('hidalgoDestLink',HIDALGO.destinationConfirmed?'Casa de tus suegros':'Zona de Cuautepec');
  txt('privateHint',HIDALGO.destinationConfirmed?'Destino guardado en el teléfono. Confirma el pin al abrir Maps. El enlace comparte esas coordenadas con Google.':'IMPORTANTE: carga el archivo privado entregado con la app, o pega las coordenadas exactas. La navegación completa permanece desactivada hasta guardarlas.');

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
  txt('homePlanSub',(dir==='out'?'El Salto → Cuautepec · 3 personas':'Cuautepec → El Salto · regreso')+(HIDALGO.destinationConfirmed?'':' · confirmar destino'));
 }
 $('applyHidalgo').onclick=()=>{
  if(sim||watch!==null){txt('applyStatus','Pausa el GPS y sal del simulador antes de aplicar el plan.');return}
  if(!confirm('¿Aplicar rendimiento, precio, distancia y presupuesto del plan Hidalgo a los cálculos? Se conservan kilómetros, bitácora, gastos y preferencias. Vuelve a confirmar los litros reales.'))return;
  Object.assign(s,{eff:s.planEff,fuelPrice:s.planPrice,plannedKm:Math.round(HIDALGO.distance[s.direction]),fuelDistance:Math.round(HIDALGO.distance[s.direction]),plannedSpeed:dirSpeed(s.direction),budget:17000,tollBudget:3000,fuelConfirmed:false,fuelWarn:false});
  for(const id of ['eff','fuelPrice','plannedKm','fuelDistance','plannedSpeed','budget','tollBudget'])$(id).value=s[id];
  save();renderStats();renderExpenses();renderPlan();txt('applyStatus','Configuración aplicada. Registra litros actuales medidos/estimados antes de iniciar. No se registró una carga.');
 };
 function dirSpeed(dir){return dir==='out'?97:96}
 const og=$('direction').onchange;$('direction').onchange=()=>{og();renderPlan()};
 $('checks').addEventListener('change',renderPlan);
 $('hidalgoTolls').replaceChildren(...HIDALGO.tolls.map(([n,v])=>{const e=make('div','row money-line');e.append(make('span','',n),make('b','',cash(v)));return e}));
 $('hidalgoBudgets').replaceChildren(...HIDALGO.budgets.map(([n,v])=>{const e=make('div','row money-line');e.append(make('span','',n),make('b','',cash(v)));return e}));
 txt('hidalgoTollTotal',cash(HIDALGO.tolls.reduce((sum,x)=>sum+x[1],0)));
 renderPlan();
});
