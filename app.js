const $=s=>document.querySelector(s),screenEl=$('#display');
function fit(){screenEl.style.transform='translate(-50%,-50%) scale('+Math.min(innerWidth/1600,innerHeight/450)+')'}
onresize=fit;fit();
const paths={
 map:'M2 5L8 2 16 5 22 2V19L16 22 8 19 2 22Z M8 2V19M16 5V22',
 full:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',
 box:'M2 7L12 2 22 7V17L12 22 2 17Z M2 7L12 12 22 7 M12 12V22M7 4.5L17 9.5',
 arrow:'M3 12H21M14 5L21 12 14 19',
 target:'M12 1V7M12 17V23M1 12H7M17 12H23M21 12A9 9 0 1 0 3 12A9 9 0 1 0 21 12M14 12A2 2 0 1 0 10 12A2 2 0 1 0 14 12',
 home:'M3 20V9L12 2 21 9V20H15V13H9V20Z',
 up:'M5 12L12 5 19 12M5 19L12 12 19 19',
 timer:'M12 4A9 9 0 1 0 12.1 4M12 8V13L16 15M9 1H15',
 chart:'M3 3V21H22M7 16V12M13 16V5M19 16V9',
 layers:'M2 7L12 2 22 7 12 12ZM2 12L12 17 22 12M2 17L12 22 22 17',
 check:'M3 12L9 18 21 5',close:'M5 5L19 19M5 19L19 5',bolt:'M14 1L4 14H11L10 23 21 9H14Z',
 gear:'M9 2H15L16 5 19 4 22 9 20 12 22 15 19 20 16 19 15 22H9L8 19 5 20 2 15 4 12 2 9 5 4 8 5Z M16 12A4 4 0 1 0 8 12A4 4 0 1 0 16 12',
 chip:'M5 5H19V19H5Z M9 9H15V15H9Z M9 1V5M15 1V5M9 19V23M15 19V23M1 9H5M1 15H5M19 9H23M19 15H23',
 coil:'M2 9L7 4H21V15L16 20H2Z M2 9H16V20M16 9L21 4M5 11V18M9 11V18M13 11V18'};
function icon(id){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[id]+'"/></svg>'}
$('[data-do=full]').innerHTML=icon('full');
const themes=['speranza','topside','arc'];
let items=[],catalog=null,goal=null,tab='goals',stock={},snapshot=null;
function quantities(){
 const source=snapshot?.counts??stock;
 return goal.parts.map(x=>Number.isInteger(source[x.id])?source[x.id]:0);
}
let syncInfo={},polling=false;
function syncLabel(){
 const mode=syncInfo.offline?'Offline':syncInfo.paused?'Paused':syncInfo.issue?'Retrying':syncInfo.enabled?'Auto':'Imported';
 return snapshot?mode+' · '+new Date(snapshot.at).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):'Manual';
}
async function pollStash(){
 if(polling)return;
 polling=true;
 try{
  const info=await fetch('/sync-state',{cache:'no-store',signal:AbortSignal.timeout(3000)});
  if(!info.ok)throw Error();
  syncInfo=await info.json();
  if((snapshot?.at||0)===syncInfo.at)return;
  const res=await fetch('/stash',{cache:'no-store',signal:AbortSignal.timeout(3000)});
  if(!res.ok)throw Error();
  const next=await res.json();
  if(next?.at===snapshot?.at)return;
  snapshot=next;
  if(goal){
   const input=$('#results')&&$('#drawer input'),q=input?.value,scroll=$('#results')?.scrollTop;
   const savedDrawer=drawer;
   if(tierState(goal)==='completed'&&availableGoals().length){
    useGoal(preferredGoal());drawer=savedDrawer
   }
   count=quantities();render();
   const field=$('#drawer input');
   if(input&&field){field.value=q;field.oninput();$('#results').scrollTop=scroll}
  }
 }catch{syncInfo.offline=true}
 finally{
  polling=false;
  const link=$('#syncLink');if(link)link.textContent=syncLabel()+' ›';
 }
}
function read(key){try{return localStorage.getItem('re-'+key)}catch{return null}}
function save(key,value){try{localStorage.setItem('re-'+key,value)}catch{$('#source').textContent='NOT SAVED'}}
function useGoal(entry){

 goal=entry;item=0;drawer='';
 if(goal){
   items=goal.parts.map((x,i)=>[x.name,['box','layers','chip','coil'][i],x.quantity]);
   count=quantities();
   const short=goal.parts.findIndex((p,i)=>count[i]<p.quantity);
   if(short>=0)item=short;
   save('goal',goal.key);
 }
 render()
}
async function loadCatalog(){
 try{
  const res=await fetch('/catalog.json',{cache:'no-store'});
  if(!res.ok)throw Error();
  const data=await res.json();
  if(!data.goals?.length)throw Error();
  if(data.goals.some(g=>[g.name,...g.parts.map(p=>p.name)].some(n=>typeof n!=='string'||/[<>&"]/.test(n))))throw Error();
  catalog=data;
  try{stock=JSON.parse(read('stock')||'{}')||{}}catch{}
  useGoal(preferredGoal());
  const requested=new URLSearchParams(location.search).get('item');
  if(requested&&materialNames().has(requested))showFind(requested);

 }catch{$('#source').textContent='RETRY';$('#stage').innerHTML='<button class="retry" data-do="retry">Catalog unavailable · Tap to retry</button>'}
}
const objective=()=>goal.name;
const required=()=>items.reduce((n,r)=>n+r[2],0);
let count=[],item=0,theme='speranza',drawer='',region='all';
try{theme=localStorage.raiderTheme||theme}catch{}
function change(){const value=location.hash.slice(1);if(themes.includes(value))theme=value;if(!themes.includes(theme))theme='speranza';render()}

const total=()=>count.reduce((a,b)=>a+b,0);
const done=()=>items.reduce((a,r,i)=>a+Math.min(r[2],count[i]),0);
const pct=()=>Math.floor(done()*100/required());
const pad=n=>String(n).padStart(2,'0');



function bars(n,max){return '<div class="bars">'+Array.from({length:max},(_,i)=>'<i class="'+(i<n?'lit':'')+'"></i>').join('')+'</div>'}
function rows(){return items.map(([name,p,max],i)=>'<button class="row '+(item===i?'selected':'')+'" data-item="'+i+'">'+icon(p)+'<div>'+name+bars(count[i],max)+'</div><b>'+count[i]+' <small>/ '+max+'</small></b></button>').join('')}





function controls(){
 if(goal&&snapshot)return '<div class="adjust">STASH · '+new Date(snapshot.at).toLocaleTimeString()+'</div>';
 return '<div class="adjust"><button data-do="minus" aria-label="Remove one" '+(!count[item]?'disabled':'')+'>−</button><button data-do="plus" '+(count[item]>=999?'disabled':'')+'>+ ADD ONE</button></div>'
}
function speranza(){
 const [name,p,max]=items[item],need=max-count[item];
 return '<div class="vista"><canvas></canvas></div>'+
 '<article class="loot"><div class="title">'+icon('target')+' LOOT INSPECTOR <b>0'+(item+1)+' / '+pad(items.length)+'</b></div><div class="specimen"><div class="grid">'+icon(p)+'</div><div><small class="badge">'+(need>0?'KEEP':'GOAL MET')+'</small><h2>'+name+'</h2><p>'+(need>0?need+' more for '+objective():'Workshop target reached')+'</p>'+controls()+'</div></div><div class="itemnav">'+items.map(([n,p],i)=>'<button aria-label="'+n+'" class="'+(i===item?'active':'')+'" data-item="'+i+'">'+icon(p)+'</button>').join('')+'</div></article>'+
 '<article class="bench"><div class="title">'+icon('layers')+' '+objective().toUpperCase()+' <b>'+pct()+'%</b></div>'+rows()+'</article>';
}







function arc(){
 const [name,p,max]=items[item];
 return '<canvas></canvas><div class="radar"><div class="spin"></div><div class="dial"></div></div>'+
 '<article class="signals"><div class="title">'+icon('target')+' MATERIAL SCAN <b>0'+(item+1)+'/'+pad(items.length)+'</b></div><h1>'+name.toUpperCase()+'</h1><div class="big">'+pad(count[item])+'<small> / '+pad(max)+'</small>'+icon(p)+'</div>'+bars(count[item],max)+'<p>'+(count[item]>=max?'Target reached':'Keep for '+objective())+'</p>'+controls()+'</article>'+
 '<article class="matrix"><div class="title">'+icon('layers')+' '+objective().toUpperCase()+' <b>'+pct()+'%</b></div>'+rows()+'</article>'
}
let findId='';
const backgrounds=new Map();
function render(){
 screenEl.className=theme+' public';if(!goal)return;
 $('#source').textContent=snapshot?'STEAM · STASH':'STEAM · MANUAL';

 document.querySelectorAll('[data-theme]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.theme===theme));
 $('#stage').innerHTML=({speranza,topside,arc})[theme]();
 const canvas=$('canvas');
 if(backgrounds.has(theme))canvas.replaceWith(backgrounds.get(theme));
 else{
  draw(canvas,theme==='speranza'?'sun':theme==='topside'?'map':'arc');
  backgrounds.set(theme,canvas);
 }
 $('footer').innerHTML=[['map','Locations'],['box','Inventory · '+total()],['layers','Workshop'],['chart','Progress']].map(([id,n])=>'<button data-do="'+id+'">'+icon(id)+n+'</button>').join('')+'<div class="footnote"></div><button data-do="catalog">Browse data ›</button>';
 if(goal){
  const foot=$('footer');
  foot.querySelector('.footnote').textContent='ARC TRACKER  /  '+new Date(catalog.at).toLocaleDateString();

  foot.querySelector('[data-do=layers]').lastChild.textContent='Upgrades · '+availableGoals().length;
  foot.querySelector('[data-do=chart]').lastChild.textContent='Progress';
  const link=document.createElement('a');link.id='syncLink';link.href='/connect';link.target='_blank';link.rel='noopener';link.textContent=syncLabel()+' ›';foot.insertBefore(link,foot.querySelector('.footnote'));
  if(snapshot){
   foot.querySelector('[data-do=box]').lastChild.textContent='Stash · '+Object.keys(snapshot.counts).length+' types';
   const note=$('.footnote');note.textContent='ARC TRACKER';
   const area=$('.bench,.matrix');
   if(area&&items.length<=3){
    const open=document.createElement('button');open.dataset.do='box';open.className='stashStrip';
    const names=materialNames();
    const sample=Object.entries(snapshot.counts).sort((a,b)=>b[1]-a[1]).slice(0,2);
    const preview=document.createElement('span');
    preview.textContent=sample.map(([id,n])=>(names.get(id)||id.replaceAll('_',' '))+' × '+n.toLocaleString()).join('  ·  ');
    open.append('Stash › ',preview);area.append(open);
   }
   for(const title of document.querySelectorAll('.bench .title,.matrix .title'))title.title='Progress for this upgrade only. Open Stash for all tracked materials.';
  }
  if(theme==='speranza'){
   workshopView();
  }else if(theme==='arc'){
   $('.dial').innerHTML='<small>GOAL PROGRESS</small><em>'+pct()+'%</em><span></span>';
   $('.dial span').textContent=objective().toUpperCase();
  }else renderRegions();
  decorateMaterials();
 }
 panel();if(findId)showFind(findId)
}
function catalogPanel(d){
 const groups={...catalog,goals:availableGoals(),completed:catalog.goals.filter(g=>tierState(g)==='completed')};
 d.innerHTML='<div class="title">ARC TRACKER <input type="search" aria-label="Search catalog" placeholder="Search this list"><button data-do="close" aria-label="Close">'+icon('close')+'</button></div><div class="tabs"></div><div id="results"></div>';
 const results=$('#results'),input=d.querySelector('input');
 function list(){
  results.replaceChildren();
  const q=input.value.toLowerCase().trim();
  groups[tab].forEach((entry,index)=>{
   const row=tab==='completed'?[entry.name,'✓ Completed · ARC Tracker level '+snapshot.levels[entry.station]]:
    tab==='goals'?[entry.name,tierState(entry)==='unknown'?'Level unverified':'Level '+snapshot.levels[entry.station],entry.parts.map(x=>x.quantity+' × '+x.name).join(' · ')]:entry;
   if(!row.join(' ').toLowerCase().includes(q))return;
   const b=document.createElement(['goals','items'].includes(tab)?'button':'div');
   if(tab==='goals')b.dataset.goal=entry.key;
   b.textContent=row[0];const info=document.createElement('small');info.textContent=row.slice(1).filter(Boolean).join(' · ');b.append(info);
   if(tab==='items')bindItem(b,catalog.itemIds[index]);
   if(entry.image)artImage(b,entry.image,true);
   results.append(b);
  });
  if(!results.children.length)results.textContent=q?'No matching entries.':tab==='goals'?'All tracked tiers complete.':tab==='completed'?'No confirmed upgrades. Check hideout:read access in ARC Tracker.':'No matching entries.'
 }
 for(const key of ['goals','completed','items','quests','projects']){
  const b=document.createElement('button');b.dataset.tab=key;b.textContent=(key==='goals'?'Upgrades':key)+' · '+groups[key].length;b.setAttribute('aria-pressed',key===tab);$('.tabs').append(b)
 }
 input.oninput=list;list()
}
function materialNames(){
 const names=new Map(Object.entries(catalog.materialsById||{}));
 for(const g of catalog.goals)for(const p of g.parts)names.set(p.id,p.name);
 return names
}
function stashPanel(d){
 const names=materialNames();
 d.innerHTML='<div class="title">STASH · TRACKED MATERIALS <input type="search" aria-label="Search stash" placeholder="Search your stash"><button data-do="close" aria-label="Close">'+icon('close')+'</button></div><p id="stamp"></p><div id="results"></div>';
 $('#stamp').textContent='ARC Tracker · '+new Date(snapshot.at).toLocaleString()+' · Upgrade panels show only the selected goal.';
 const field=d.querySelector('input'),list=$('#results');
 field.oninput=()=>{
  const q=field.value.trim().toLowerCase();list.replaceChildren();list.scrollTop=0;
  for(const [id,n] of Object.entries(snapshot.counts).sort((a,b)=>b[1]-a[1])){
   const name=names.get(id)||id.replaceAll('_',' ');
   if(!name.toLowerCase().includes(q))continue;
   const row=document.createElement('button'),qty=document.createElement('b');
   qty.textContent=n.toLocaleString();row.textContent=name;row.append(qty);bindItem(row,id);list.append(row);
  }
  if(!list.children.length)list.textContent='No matching tracked materials.'
 };
 field.oninput()
}
function panel(){
 const d=$('#drawer');d.hidden=!drawer;if(!drawer){d.replaceChildren();return}
 if(drawer==='catalog'){catalogPanel(d);return}
 if(drawer==='box'&&goal&&snapshot){stashPanel(d);return}
 let inner=drawer==='chart'?'<div class="summary">'+[['Target',objective()],['Collected',done()+' / '+required()],['Remaining',required()-done()],['Progress',pct()+'%']].map(([n,v])=>'<div><small>'+n+'</small><h2>'+v+'</h2></div>').join('')+'</div>': '<div class="pack">'+rows()+'<div class="manage"><small>SELECTED ITEM</small><h2>'+items[item][0]+'</h2><p>'+Math.max(0,items[item][2]-count[item])+' more needed for '+objective()+'</p>'+controls()+'</div></div>';
 d.innerHTML='<div class="title">'+icon(drawer)+(drawer==='chart'?'GOAL PROGRESS':'INVENTORY · '+total()+' ITEMS')+'<button data-do="close" aria-label="Close">'+icon('close')+'</button></div>'+inner
}
document.onclick=e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.do==='retry'||!goal)return loadCatalog();
 if(d.do==='sync'){window.open('/connect','_blank','noopener');return}
 if(d.do==='back'){findId='';$('#finder').hidden=true;return}
 if(d.region!=null){region=d.region;renderRegions();return}
 if(d.find){if(d.item!=null&&drawer!=='box'){item=+d.item;render()}showFind(d.find);return}
 findId='';$('#finder').hidden=true;
 if(d.do==='finished'){tab='completed';drawer='catalog';panel();return}
 if(d.goal)return useGoal(catalog.goals.find(x=>x.key===d.goal));
 if(d.tab){tab=d.tab;panel();return}
 if(d.do==='catalog'||goal&&d.do==='layers'){tab=d.do==='layers'?'goals':'items';drawer='catalog';panel();return}
 if(d.theme||d.do==='map'){theme=d.theme||'topside';drawer='';try{localStorage.raiderTheme=theme}catch{};history.replaceState(null,'','#'+theme)}
 if(d.item!=null)item=+d.item;
 if(d.do==='plus'&&count[item]<999)count[item]++;
 if(d.do==='minus')count[item]=Math.max(0,count[item]-1);
 if(goal&&['plus','minus'].includes(d.do)){stock[goal.parts[item].id]=count[item];save('stock',JSON.stringify(stock))}
 if(d.do==='close')drawer='';
 if(['chart','layers','box'].includes(d.do))drawer=drawer===d.do?'':d.do;

 if(d.do==='full'){if(document.fullscreenElement)document.exitFullscreen();else screenEl.requestFullscreen().catch(()=>window.open('/widget','_blank'));return}
 render()
};
onkeydown=e=>{if(e.key==='Escape'){if(findId){findId='';$('#finder').hidden=true}else{drawer='';panel()}}};
onhashchange=change;change();
if(location.protocol==='http:'){loadCatalog();pollStash();setInterval(pollStash,10000)}
