const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const vaultPath=path.join(os.tmpdir(),'raider-vault-test-'+require('node:crypto').randomUUID());
const vault=require('./vault.cjs')(vaultPath),create=require('./sync.cjs');
(async()=>{
 const app='arc_k1_dummy',user='arc_u1_dummy';
 let calls=0,tick,error,at=1000;
 const opts={vault,now:()=>at,schedule:(f,delay)=>{tick=()=>{at+=delay;return f()};return {}},cancel:()=>{tick=null},
  fetchCounts:async(a,u)=>{assert.equal(a,app);assert.equal(u,user);if(error)throw error;return {fabric:++calls}}};
 let s=create(opts);assert.equal(s.state().enabled,false);
 await s.run({action:'enable',app,user});
 assert(s.state().enabled);assert.equal(s.state().next,301000);assert(!fs.readFileSync(vaultPath,'utf8').includes(user));
 assert(!JSON.stringify(s.state()).includes(app));assert.deepEqual(await vault.read(),{app,user});
 await tick();assert.equal(s.snapshot().counts.fabric,2);
 s=create(opts);await s.start();assert.equal(s.snapshot().counts.fabric,3);
 error=Error('network');await tick();assert.equal(s.snapshot().counts.fabric,3);assert(s.state().issue);
 error=null;await tick();assert.equal(s.snapshot().counts.fabric,4);
 error=Object.assign(Error('ARC Tracker rejected the keys.'),{status:401});
 await tick();assert(s.state().paused);assert(!tick);assert.equal(s.snapshot().counts.fabric,4);
 await s.run({action:'clear'});assert(!vault.exists());assert(!s.state().enabled);assert.equal(s.snapshot(),null);
 console.log('Windows encrypted test keys, scheduled sync, restart, retry, pause and disconnect passed')
})().finally(()=>vault.remove());
