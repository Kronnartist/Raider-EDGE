const fs=require('node:fs'),path=require('node:path');
const file=path.join(__dirname,'catalog.json');
const english=x=>typeof x==='string'?x:x?.en||'';
async function refresh(){
 const sources=await Promise.all(['items','hideout','quests','projects'].map(async name=>{
  const res=await fetch('https://arctracker.io/api/'+name,{signal:AbortSignal.timeout(16000),redirect:'error'});
  if(!res.ok)throw Error(name+' '+res.status);
  return res.json();
 }));
 const [materials,h,q,p]=sources;
 const ids=new Map(Object.values(materials.items).map(x=>[x.id,x]));
 const goals=[];
 for(const key of ['scrappy','med_station','refiner','utility_bench','research_station','equipment_bench']){
  const module=h.hideoutModules[key];if(!module)continue;
  for(const {level,requirementItemIds:requirements,image} of module.levels){
   if(!requirements?.length||requirements.length>4)continue;
   const parts=requirements.map(({itemId:id,quantity})=>({id,name:english(ids.get(id)?.name),quantity}));
   if(parts.every(x=>x.name&&Number.isInteger(x.quantity)&&x.quantity>0&&x.quantity<=999))
    goals.push({key:key+'-'+level,name:english(module.name)+' '+level,parts,station:key,level,max:module.maxLevel,
     image:/^\/images\/hideout\/levels\/[a-z_]+\/\d+\.png$/.test(image)?'https://arctracker.io'+image:null});
  }
 }
 const types=['Nature','Trinket','Outpost Furniture','Topside Material','Basic Material','Refined Material','Recyclable','Key'];
 const items=[...ids.values()].filter(x=>types.includes(x.type)).map(x=>[english(x.name),x.type,Number.isFinite(x.value)?'Value '+x.value.toLocaleString('en-US'):'']);
 const quests=Object.values(q.quests).map(x=>[english(x.name),x.trader||'',(Array.isArray(x.map)?x.map:[]).join(', ').replaceAll('_',' ')]);
 const projects=Object.values(p.projects).filter(x=>!x.disabled).flatMap(x=>(x.phases||[]).map(y=>[english(x.name),'Phase '+y.phase,english(y.name)]));
 if(!goals.length||!items.length||!quests.length||!projects.length)throw Error('Incomplete response');
 const materialsById=Object.fromEntries([...ids.values()].filter(x=>types.includes(x.type)).map(x=>[x.id,english(x.name)]));
 const itemIds=Object.keys(materialsById);
 const iconIds=new Set([...itemIds,...goals.flatMap(g=>g.parts.map(p=>p.id))]);
 const icons={};
 for(const id of iconIds){
  const url=ids.get(id)?.imageFilename;
  if(/^https:\/\/cdn\.arctracker\.io\/items\/[a-zA-Z0-9_./-]+\.(png|webp)$/.test(url))icons[id]=url;
 }
 const sourcesById={};
 for(const id of iconIds){
  const x=ids.get(id);
  if(!x)continue;
  const recipe=Object.entries(x.recipe||{}).map(([k,n])=>n+' × '+english(ids.get(k)?.name));
  const recycle=[...iconIds].filter(k=>ids.get(k)?.recyclesInto?.[id]>0).map(k=>[english(ids.get(k).name),ids.get(k).recyclesInto[id]]);
  sourcesById[id]={area:typeof x.foundIn==='string'?x.foundIn:'',recipe,recycle,rarity:x.rarity,type:x.type};
 }
 const data={at:new Date().toISOString(),goals,items,quests,projects,materialsById,itemIds,icons,sourcesById};
 fs.writeFileSync(file+'.tmp',JSON.stringify(data));fs.renameSync(file+'.tmp',file);
 console.log('Public records:',goals.length,items.length,quests.length,projects.length)
}
if(require.main===module)refresh().catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={refresh,file};
