const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
function test(){
 const errors=[];
 function check(cond,msg){if(!cond)errors.push(msg)}
 try{
 const click=s=>document.querySelector(s).click();
 catalog=window.fixture;useGoal(catalog.goals[0]);
 click('[data-theme=topside]');click('[data-region="dam battlegrounds"]');
 check($('#questsHere').children.length>0&&$('#questsHere').children.length<catalog.quests.length,'location filter');
 click('[data-theme=speranza]');
 click('[data-do=catalog]');click('#results [data-find=motor]');
 check($('.findInfo h2').textContent==='Motor'&&$('.places').textContent.includes('Maintenance Wing'),'item info');
 click('[data-do=back]');click('[data-do=close]');
 for(const t of ['arc','speranza','topside']){
  theme=t;
  for(const g of catalog.goals){
   useGoal(g);
   for(let j=0;j<items.length;j++){
    item=j;render();
    for(const el of document.querySelectorAll('article,.row,.specimen,.title,footer,header')){
     if(el.scrollWidth>el.clientWidth+2||el.scrollHeight>el.clientHeight+2)errors.push(t+' '+g.key+' '+j+' overflow '+el.className)
    }
   }
  }
 }
 click('[data-do=catalog]');click('[data-tab=quests]');check($('#results').children.length===catalog.quests.length,'quests');
 click('[data-tab=goals]');click('[data-goal=scrappy-4]');click('[data-do=box]');click('#drawer [data-do=plus]');
 check(count[0]===1,'manual inventory');
 snapshot={counts:{olives:6},at:Date.now()};useGoal(goal);check(count[1]===6&&!document.querySelector('[data-do=plus]'),'snapshot');
 snapshot.counts.fabric=1100;render();
 click('[data-do=box]');
 check($('#results').textContent.includes('Fabric')&&$('#results').textContent.includes('Olives'),'stash beyond active goal');
 const search=$('#drawer input');search.value='fabric';search.oninput();
 check($('#results').children.length===1&&$('#results').textContent.includes('Fabric'),'search stash');
 click('#results [data-find=fabric]');check($('.findInfo h2').textContent==='Fabric','stash item lookup');
 click('[data-do=back]');check($('#drawer input').value==='fabric'&&$('#results').children.length===1,'return to search');
 click('[data-do=close]');
 snapshot=null;useGoal(goal);check(count[0]===1,'restore manual');
 theme='speranza';
 const levels=Object.fromEntries(catalog.goals.map(g=>[g.station,g.max]));
 levels.refiner=2;levels.research_station=3;
 snapshot={at:Date.now(),levels,counts:{motor:3,arc_circuitry:10,bombardier_cell:6}};
 useGoal(preferredGoal());
 check(goal.key==='refiner-3'&&availableGoals().length===2,'upgrade selection');
 check($('.stations').textContent.includes('READY'),'sufficient materials should not complete a tier');
 click('[data-do=finished]');check($('#results').children.length===catalog.goals.length-2,'completed count');
 click('[data-tab=goals]');check($('#results').children.length===2,'unfinished filter');
 click('[data-goal=research_station-4]');
 check(goal.key==='research_station-4'&&$('.grid .trackerArt'),'workshop artwork');
 click('.bench [data-find=thermal_shaker]');check($('.places').textContent.includes('Pendola Pass'),'workshop location');
 click('[data-do=back]');click('.itemnav [data-find=frigate_inductor]');check($('.places').textContent.includes('Frigate'),'thumbnail location');
 click('[data-do=back]');
 levels.refiner=3;levels.research_station=4;
 for(const t of ['arc','speranza','topside']){
  theme=t;useGoal(preferredGoal());check(!availableGoals().length&&!$('.bench'),'all completed '+t);
 }
 snapshot.levels=null;useGoal(preferredGoal());check(availableGoals().length===catalog.goals.length,'unknown levels');
 }catch(e){errors.push(String(e))}
 document.body.innerHTML='<pre>'+JSON.stringify(errors)+'</pre>'
}
const file='test-'+process.pid+'.html';
fs.writeFileSync(file,fs.readFileSync('index.html','utf8').replace('</body>',()=>'<script>window.fixture='+JSON.stringify(require('./catalog.json')).replaceAll('<','\\u003c')+';('+test+')()</script></body>'));
try{
 for(const size of ['2560,720','1707,480']){
 const r=require('node:child_process').spawnSync(process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless','--no-first-run','--disable-gpu','--disable-background-networking','--user-data-dir='+require('os').tmpdir()+'/raider-'+Date.now(),'--window-size='+size,'--virtual-time-budget=500','--dump-dom',require('url').pathToFileURL(path.resolve(file)).href],{encoding:'utf8',windowsHide:true,timeout:20000});
 const result=JSON.parse(r.stdout.match(/<pre>(.*?)<\/pre>/)[1]);console.log(size,result);assert.deepEqual(result,[]);
 }
}finally{fs.unlinkSync(file)}
