const counts=require('./tracker.cjs'),{goals}=require('./catalog.json'),assert=require('node:assert/strict');
(async()=>{
 const fake=async(url,{headers})=>{
  assert.equal(headers.Authorization,'Bearer arc_u1_test');
  const page=Number(new URL(url).searchParams.get('page'));
  return {ok:true,json:async()=>({data:{items:page===1?[{itemId:'olives',quantity:3},{itemId:'other',quantity:99}]:[{item:{name:{en:'Olives'}},quantity:2},{item_id:'dog_collar',quantity:1}],pagination:{totalPages:2}}})}
 };
 const read=fn=>counts('arc_k1_test','arc_u1_test',goals,fn);
 assert.deepEqual(await read(fake),{olives:5,dog_collar:1});
 await assert.rejects(read(async()=>({ok:false,status:403})),/stash:read/);
 await assert.rejects(read(async()=>({ok:true,json:async()=>({data:{items:[]}})})),/No stash/);
 console.log('Mock stash aggregation, pagination and error tests passed');
})();
