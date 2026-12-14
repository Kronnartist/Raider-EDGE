const interval=5*60*1000;
function sync({vault,fetchCounts,fetchLevels,initial=null,now=Date.now,schedule=setTimeout,cancel=clearTimeout}){
 let snapshot=initial,enabled=vault.exists(),busy=false,next=0,timer,failures=0,issue='',paused=false;
 const state=()=>({enabled,busy,next,issue,paused,at:snapshot?.at||0});
 function queue(delay){
  cancel(timer);next=0;
  if(enabled&&!paused){
   next=now()+delay;
   timer=schedule(()=>run({action:'refresh'}),delay);
   timer.unref?.()
  }
 }
 async function run({action,app,user,clear}){
  if(busy)return {status:409,message:'A refresh is already running.'};
  if(clear===true)action='clear';
  const automatic=action==='refresh';
  if(automatic&&!enabled)return {status:400,message:'Enable auto-sync first.'};
  if(automatic&&failures&&next>now())return {status:429,message:'Please wait for the scheduled retry.'};
  if(!action)action='once';
  if(!['clear','enable','refresh','once'].includes(action))return {status:400,message:'Unknown action.'};
  busy=true;cancel(timer);next=0;
  let delay=interval;
  try{
   if(action==='clear'){
    vault.remove();enabled=false;paused=false;snapshot=null;issue='';failures=0;
    return {message:'Sync disabled. Saved keys and imported counts removed.'}
   }
   const keys=automatic?await vault.read():{app,user};
   const counts=await fetchCounts(keys.app,keys.user);
   let levels=null,levelIssue='';
   if(fetchLevels){
    try{levels=await fetchLevels(keys.app,keys.user)}
    catch(e){
     if(e.status===403)levelIssue='Requires hideout:read';
     else{
      if(automatic)levels=snapshot?.levels??null;
      levelIssue=levels?'Last known levels':'Levels unavailable';
     }
    }
   }
   if(action==='enable')await vault.write(keys);
   if(action==='once'&&enabled)vault.remove();
   enabled=action!=='once';snapshot={counts,levels,levelIssue,at:now()};failures=0;issue='';paused=false;
   return {message:(enabled?'Auto-sync active. ':'Imported once. ')+Object.keys(counts).length+' matching material types.'}
  }catch(e){
   const safe=/^(Check both|ARC Tracker|Check stash|Rate limited|Unrecognized stash|No stash|No matching|Unexpected item|Stash pagination|Windows key storage)/;
   const message=safe.test(e.message)?e.message:'Refresh failed. Check the local helper and connection.';
   if(automatic){
    issue=message;failures++;
    paused=[401,403].includes(e.status)||/^(Windows key storage|Check both)/.test(message);
    delay=Math.max(e.retryMs||0,Math.min(60*60000,interval*2**Math.min(4,failures-1)))
   }
   return {status:400,message}
  }finally{busy=false;queue(delay)}
 }
 return {run,state,snapshot:()=>snapshot,start(){if(enabled)return run({action:'refresh'})}}
}
module.exports=sync;
