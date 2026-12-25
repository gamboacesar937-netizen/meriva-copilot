'use strict';
const NeuralCore=(()=>{
 const parts=['Motor','Enfriamiento','Eléctrico','Frenos','Climatización','Combustible','Suspensión','Otro'], kinds=['Gasolinera','Descanso','Destino','Otro'], widgets=['vehicle-render','apex-telemetry','road-plan','road-next','apex-capture','weather-panel'];
 const str=(v,n)=>typeof v==='string'&&v.length<=n, num=(v,a,b)=>typeof v==='number'&&Number.isFinite(v)&&v>=a&&v<=b;
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 const rows=(v,max,fn)=>{check(Array.isArray(v)&&v.length<=max,'Lista de Neural inválida');return v.map((x)=>{check(x&&typeof x==='object','Registro inválido');return fn(x)})};
 const item=x=>str(x.id,100)&&str(x.date,100);
 const coord=p=>Array.isArray(p)&&p.length===2&&num(p[0],-180,180)&&num(p[1],-85,85);
 const empty=()=>({profile:'meriva',vehicles:[],parts:[],fuel:[],map:{name:'',lines:[],points:[]},hiddenWidgets:[],packs:[],hudMirror:false});
 function mapData(raw){
  check(raw&&str(raw.name,100),'Nombre de mapa inválido');let count=0;
  const lines=rows(raw.lines,100,l=>{check(Array.isArray(l)&&l.length>=2,'Línea inválida');count+=l.length;check(count<=5000&&l.every(coord),'Coordenadas inválidas o más de 5,000 puntos');return l.map(p=>[p[0],p[1]])});
  const points=rows(raw.points,150,p=>{check(str(p.id,100)&&str(p.name,70)&&kinds.includes(p.kind)&&coord(p.xy),'Punto inválido');return{id:p.id,name:p.name,kind:p.kind,xy:[...p.xy]}});
  return {name:raw.name,lines,points};
 }
 function pack(raw){
  check(raw&&raw.format==='neural-pack-1'&&str(raw.name,80)&&raw.name.trim()&&str(raw.description,250),'Paquete no compatible');
  const cards=rows(raw.cards,30,c=>{check(str(c.title,100)&&str(c.text,1500)&&Array.isArray(c.checks)&&c.checks.length<=15&&c.checks.every(t=>str(t,180)),'Ficha inválida');return{title:c.title,text:c.text,checks:c.checks}});
  check(cards.length>0,'Paquete vacío');return{format:'neural-pack-1',name:raw.name,description:raw.description,cards};
 }
 function normalize(raw){
  check(raw&&typeof raw==='object'&&!Array.isArray(raw),'Datos Neural inválidos');const out=empty();
  if('vehicles'in raw)out.vehicles=rows(raw.vehicles,30,v=>{check(item(v)&&v.id!=='meriva'&&str(v.name,70)&&str(v.engine,70)&&num(v.odo,0,9999999),'Perfil inválido');return{id:v.id,date:v.date,name:v.name,engine:v.engine,odo:v.odo}});
  check(new Set(out.vehicles.map(v=>v.id)).size===out.vehicles.length,'Perfiles duplicados');
  const profile=v=>v==='meriva'||out.vehicles.some(x=>x.id===v);
  if('profile'in raw){check(profile(raw.profile),'Perfil no encontrado');out.profile=raw.profile}
  if('parts'in raw)out.parts=rows(raw.parts,500,x=>{check(item(x)&&profile(x.profile)&&parts.includes(x.system)&&str(x.name,100)&&str(x.sku,120)&&str(x.note,250)&&num(x.price,0,1e6),'Refacción inválida');return{id:x.id,date:x.date,profile:x.profile,system:x.system,name:x.name,sku:x.sku,note:x.note,price:x.price}});
  if('fuel'in raw)out.fuel=rows(raw.fuel,500,x=>{check(item(x)&&profile(x.profile)&&num(x.km,.1,100000)&&num(x.liters,.1,10000)&&num(x.price,0,150),'Consumo inválido');return{id:x.id,date:x.date,profile:x.profile,km:x.km,liters:x.liters,price:x.price}});
  if('map'in raw)out.map=mapData(raw.map);
  if('hiddenWidgets'in raw){check(Array.isArray(raw.hiddenWidgets)&&raw.hiddenWidgets.every(x=>widgets.includes(x)),'Widgets inválidos');out.hiddenWidgets=[...new Set(raw.hiddenWidgets)]}
  if('packs'in raw)out.packs=rows(raw.packs,15,x=>{check(item(x),'Identidad del paquete inválida');return{...pack(x),id:x.id,date:x.date}});
  if('hudMirror'in raw){check(typeof raw.hudMirror==='boolean','Preferencia HUD inválida');out.hudMirror=raw.hudMirror}
  return out;
 }
 const rad=x=>x*Math.PI/180;
 function distance(a,b){let x=Math.sin(rad(b[1]-a[1])/2)**2+Math.cos(rad(a[1]))*Math.cos(rad(b[1]))*Math.sin(rad(b[0]-a[0])/2)**2;return 6371*2*Math.asin(Math.sqrt(Math.max(0,Math.min(1,x))))}
 const mapLength=m=>m.lines.reduce((d,l)=>d+l.slice(1).reduce((t,p,i)=>t+distance(l[i],p),0),0);
 function geojson(raw,name,makeId){let out={name:name.slice(0,100),lines:[],points:[]};const geometry=(g,props={})=>{if(!g)return;
  if(g.type==='LineString')out.lines.push(g.coordinates);
  else if(g.type==='MultiLineString')out.lines.push(...g.coordinates);
  else if(g.type==='Point')out.points.push({id:makeId(),name:String(props.name||'Punto').slice(0,70),kind:kinds.includes(props.kind)?props.kind:'Otro',xy:g.coordinates.slice(0,2)});
  else if(g.type==='GeometryCollection')g.geometries.forEach(x=>geometry(x,props));
  else if(g.type==='Polygon')out.lines.push(...g.coordinates);
  else if(g.type==='MultiPolygon')g.coordinates.forEach(x=>out.lines.push(...x));
 };
 if(raw.type==='FeatureCollection')raw.features.forEach(f=>geometry(f.geometry,f.properties||{}));else if(raw.type==='Feature')geometry(raw.geometry,raw.properties||{});else geometry(raw);
 out.lines=out.lines.map(l=>l.map(p=>p.slice(0,2)));check(out.lines.length||out.points.length,'No hay líneas o puntos compatibles');return mapData(out)}
 const csvCell=v=>'"'+String(v).replace(/^[=+@-]/,m=>"'"+m).replace(/"/g,'""')+'"';
 return {empty,normalize,mapData,mapLength,distance,geojson,pack,csvCell,parts,kinds,widgets};
})();
