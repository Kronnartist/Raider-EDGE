// Read one complete snapshot. Only retain totals for public planner materials.
async function getCounts(app,user,goals,request=fetch){
 if(!/^arc_k1_[!-~]{4,512}$/.test(app)||!/^arc_u1_[!-~]{4,512}$/.test(user))throw Error('Check both key formats.');
 const names=new Map(goals.flatMap(g=>g.parts.map(x=>[x.name.toLowerCase(),x.id])));
 const ids=new Set(names.values()),stock={};let seen=0;
 for(let page=1;page<=20;page++){
  const r=await request('https://arctracker.io/api/v2/user/stash?locale=en&page='+page+'&per_page=500',{
   headers:{'X-App-Key':app,Authorization:'Bearer '+user},redirect:'error',signal:AbortSignal.timeout(15000)});
  if(!r.ok){
   const err=Error(({401:'ARC Tracker rejected the keys.',403:'Check stash:read access.',429:'Rate limited. Try again later.'})[r.status]||'ARC Tracker unavailable.');
   err.status=r.status;
   const retry=r.headers?.get('retry-after');
   if(retry)err.retryMs=Math.min(86400000,Math.max(0,isNaN(+retry)?Date.parse(retry)-Date.now():Number(retry)*1000));
   throw err
  }
  const {data,meta}=await r.json(),rows=data?.items;
  if(!Array.isArray(rows))throw Error('Unrecognized stash response.');
  for(const row of rows){
   const id=[row.itemId,row.item_id,row.item?.id,row.id].find(v=>ids.has(v));
   const n=row.item?.name??row.name;
   const key=id||names.get(String(n?.en??n??'').toLowerCase());
   if(!key)continue;
   const amount=Number(row.quantity??row.count);
   if(!Number.isSafeInteger(amount)||amount<0)throw Error('Unexpected item count.');
   stock[key]=(stock[key]||0)+amount;
  }
  seen+=rows.length;
  const pages=data.pagination?.totalPages??meta?.pagination?.totalPages??meta?.totalPages;
  if(pages!=null?page>=pages:rows.length<500){
   if(!seen)throw Error('No stash items. Sync your stash in ARC Tracker first.');
   if(!Object.keys(stock).length)throw Error('No matching upgrade materials found. Previous counts retained.');
   return stock;
  }
 }
 throw Error('Stash pagination incomplete.');
}
module.exports=getCounts;
module.exports.levels=async function levels(app,user,request=fetch){
 const r=await request('https://arctracker.io/api/v2/user/hideout',{
  headers:{'X-App-Key':app,Authorization:'Bearer '+user},redirect:'error',signal:AbortSignal.timeout(12000)});
 if(!r.ok)throw Object.assign(Error('Hideout unavailable'),{status:r.status});
 const {data}=await r.json();
 const result={};
 for(const m of data.modules){
  if(/^[a-z0-9_]+$/.test(m.id)&&Number.isInteger(m.currentLevel)&&m.currentLevel>=0&&m.currentLevel<=m.maxLevel)
   result[m.id]=m.currentLevel;
 }
 if(!Object.keys(result).length)throw Error('No levels');
 return result;
};
