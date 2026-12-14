// Workshop progress is independent of the contents of the stash.
function tierState(g){
 const level=snapshot?.levels?.[g.station];
 return !Number.isInteger(level)?'unknown':level>=g.level?'completed':'unfinished'
}
function availableGoals(){
 return catalog.goals.filter(g=>tierState(g)!=='completed')
}
function preferredGoal(){
 const choices=availableGoals();
 return choices.find(g=>g.key===read('goal'))||choices.find(g=>tierState(g)==='unfinished')||choices.find(g=>g.key==='scrappy-4')||choices[0]||catalog.goals[0]
}
function workshopView(){
 const choices=availableGoals();
 const complete=catalog.goals.length-choices.length;
 const unknown=choices.filter(g=>tierState(g)==='unknown').length;
 const banner=document.createElement('article');banner.className='workshop';
 banner.innerHTML='<div class="hatch"></div><small>SPERANZA　 /　 HIDEOUT</small><h1>WORKSHOP</h1><div class="stations"></div><button class="finished" data-do="finished"></button>';
 const vista=$('.vista');banner.prepend(vista.querySelector('canvas'));vista.replaceWith(banner);
 const stations=$('.stations');
 for(const g of choices){
  const b=document.createElement('button'),level=snapshot?.levels?.[g.station];
  b.dataset.goal=g.key;b.setAttribute('aria-pressed',g.key===goal.key);
  const title=document.createElement('span');title.textContent=g.name.replace(/ [0-9]+$/,'');
  const detail=document.createElement('small');detail.textContent=(level??'?')+'  →  '+g.level;
  const readiness=document.createElement('b');
  const missing=g.parts.reduce((sum,p)=>sum+Math.max(0,p.quantity-((snapshot?.counts??stock)[p.id]||0)),0);
  readiness.textContent=tierState(g)==='unknown'?'UNVERIFIED':level+1<g.level?'LATER':missing?missing+' NEEDED':'READY';
  b.innerHTML=icon(g.station==='refiner'?'gear':g.station==='research_station'?'chip':'layers');
  if(g.image)artImage(b,g.image);b.append(title,detail,readiness);stations.append(b);
 }
 if(!choices.length)stations.textContent='All tracked upgrades complete';
 const active=stations.querySelector('[aria-pressed=true]');
 if(active)stations.scrollTop=Math.max(0,active.offsetTop-stations.offsetTop-52);
 $('.finished').textContent='✓  Completed  ·  '+complete+'   ›';
 const note=document.createElement('small');note.className='remaining';
 note.textContent=snapshot?.levelIssue||(unknown?unknown+' unverified':choices.length+' remaining');banner.append(note);
}
function decorateMaterials(){
 const id=goal.parts[item].id;
 const box=$('.loot .grid,.signals .big');
 if(box){
  artImage(box,catalog.icons[id]);
  const button=document.createElement('button');button.className='where';button.dataset.find=id;button.textContent='Where to find  ›';
  $('.loot .specimen h2,.signals h1').after(button);
  if(theme==='speranza'){
   const hit=document.createElement('button');hit.className='artHit';hit.dataset.find=id;hit.setAttribute('aria-label','Find '+items[item][0]);box.append(hit)
  }
 }
 document.querySelectorAll('.itemnav button,.bench .row,.matrix .row').forEach(b=>{
  const i=Number(b.dataset.item);bindItem(b,goal.parts[i].id);
  if(b.classList.contains('row'))b.classList.toggle('enough',count[i]>=items[i][2])
 });
 if(tierState(goal)==='completed'){
  const clear=document.createElement('article');clear.className='allDone';
  clear.innerHTML=icon('check')+'<h2>All tracked upgrades complete</h2><p>Your stash stays available below.</p><button data-do="finished">View completed tiers ›</button>';
  if(theme==='speranza'){$('.loot').replaceWith(clear);$('.bench').remove()}
  if(theme==='arc'){$('.signals').replaceWith(clear);$('.matrix').remove();$('.radar').hidden=true}
 }
}

function artImage(container,url,lazy=false){
 if(!url||!/^https:\/\/(cdn\.arctracker\.io\/items\/|arctracker\.io\/images\/hideout\/levels\/)/.test(url))return;
 const im=new Image();im.className='trackerArt';im.alt='';im.referrerPolicy='no-referrer';
 if(lazy)im.loading='lazy';
 const fallback=container.querySelector('svg');
 im.onerror=()=>{im.remove();if(fallback)fallback.style.display=''};
 if(fallback)fallback.style.display='none';
 im.src=url;container.prepend(im);
}
function bindItem(b,id){
 if(!id)return;
 b.dataset.find=id;b.title='Where to find';
 artImage(b,catalog.icons[id],b.closest('#results')!=null||!b.isConnected)
}
const tips={
 motor:['Blue Gate • Maintenance Wing','Try mechanical loot areas or the Checkpoint on Riven Tides.'],
 thermal_shaker:['Pendola Pass','Search Cielo Sereno Observatory and the Railyard. Check the ground and drawers.'],
 frigate_inductor:['ARC Frigate','Look for loot compartments on the Frigate. Some require breaching.'],
 arc_data_module:['ARC Couriers and Probes','Also listed in Harvester loot.'],
 bombardier_cell:['Bombardier remains','ARC Couriers and Harvester loot are other possible sources.']
};
function showFind(id){
 const data=catalog.sourcesById?.[id]||{},name=materialNames().get(id);
 if(!name)return;
 findId=id;
 const d=$('#finder');d.hidden=false;
 d.innerHTML='<div class="title"><button data-do="back">‹ Back</button> WHERE TO FIND <a rel="noopener noreferrer" target="_blank">ARC Tracker ↗</a></div><div class="findBody"><div class="findArt"></div><div class="findInfo"><small></small><h2></h2><p></p><strong></strong></div><div class="places"></div><div class="reclaim"></div></div>';
 const link=d.querySelector('a');link.href='https://arctracker.io/items/'+encodeURIComponent(id);
 artImage($('.findArt'),catalog.icons[id]);
 $('.findInfo small').textContent=[data.rarity,data.type].filter(Boolean).join(' · ');
 $('.findInfo h2').textContent=name;
 const owned=(snapshot?.counts??stock)[id]||0;
 $('.findInfo p').textContent=(snapshot?'In stash':'Manual count')+'  ·  '+owned;
 const needed=availableGoals().filter(g=>g.parts.some(x=>x.id===id));
 $('.findInfo strong').textContent=needed.map(g=>g.name+'  ·  '+Math.max(0,g.parts.find(x=>x.id===id).quantity-owned)+' needed').join(' / ')||'No pending workshop requirement';
 function textLine(parent,tag,label){const el=document.createElement(tag);el.textContent=label;parent.append(el)}
 const where=$('.places'),other=$('.reclaim');
 textLine(where,'small','LOOT SOURCES');
 const tip=tips[id];
 textLine(where,'h2',tip?.[0]||data.area||'No location listed');
 textLine(where,'p',tip?.[1]||(data.area?'Check areas in these loot categories.':'Open ARC Tracker above for additional item details.'));
 if(data.area&&tip)textLine(where,'strong','Category · '+data.area);
 textLine(other,'small','OTHER WAYS TO GET IT');
 if(data.recipe?.length)textLine(other,'p','Craft with '+data.recipe.join(' + '));
 if(data.recycle?.length){
  textLine(other,'strong','Recycle one for the listed yield');
  for(const [source,n] of data.recycle)textLine(other,'p',source+'  →  '+n+' × '+name)
 }else if(!data.recipe?.length)textLine(other,'p','No crafting or recycling source listed in this catalog.');
}
function topside(){return '<canvas></canvas><article class="dossier"><small>TOPSIDE　 /　 LOCATIONS</small><div id="regions"></div></article><article class="questSheet"><div class="title">QUEST DIRECTORY <b></b></div><div id="questsHere"></div></article>'}
function renderRegions(){
 const left=$('#regions'),right=$('#questsHere');
 const maps=[...new Set(catalog.quests.flatMap(r=>r[2].split(', ')).filter(Boolean))].sort();
 left.replaceChildren();right.replaceChildren();
 for(const m of ['all',...maps]){
  const b=document.createElement('button');b.dataset.region=m;b.textContent=m==='all'?'All locations':m;b.setAttribute('aria-pressed',m===region);left.append(b)
 }
 for(const [name,trader,maps] of catalog.quests){
  if(region!=='all'&&!maps.split(', ').includes(region))continue;
  const row=document.createElement('div'),detail=document.createElement('small');
  row.textContent=name;detail.textContent=[trader,maps].filter(Boolean).join(' · ');row.append(detail);right.append(row)
 }
 right.scrollTop=0;$('.questSheet b').textContent=right.children.length+' QUESTS';
}
